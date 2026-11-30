import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { randomUUID } from 'node:crypto';
import type {
  Eleccion,
  Partida,
  PartidaVista,
  Simbolo,
} from './partida.types.js';
import { buscarGanador, otro, sortearInicio, tableroLleno } from './reglas.js';

// Máximo tiempo que una petición de long polling se queda esperando
export const ESPERA_MS = 25_000;
// Letras para los códigos (sin I ni O para no confundirlas con 1 y 0)
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
// Una partida sin cambios en 2 horas se borra de la memoria
const INACTIVA_MS = 2 * 60 * 60 * 1000;

// En un microservicio los errores se lanzan con RpcException.
// Le mandamos { status, message } para que el back lo convierta en
// un error HTTP con ese mismo código (404, 409, 403...).
function error(status: number, message: string): RpcException {
  return new RpcException({ status, message });
}

@Injectable()
export class PartidaService implements OnModuleDestroy {
  // Todas las partidas viven en memoria: código → partida
  private readonly partidas = new Map<string, Partida>();
  // Long polling: por cada código, las funciones que despiertan
  // a las peticiones que están esperando un cambio
  private readonly esperando = new Map<string, Set<() => void>>();
  // Cada 10 minutos se borran las partidas abandonadas
  private readonly limpieza = setInterval(() => this.limpiar(), 10 * 60 * 1000);

  // Al apagar el microservicio se detiene el setInterval
  onModuleDestroy() {
    clearInterval(this.limpieza);
  }

  crear(): PartidaVista {
    // Se arma un código de 4 letras al azar hasta encontrar uno libre
    let codigo = '';
    do {
      codigo = Array.from(
        { length: 4 },
        () => LETRAS[Math.floor(Math.random() * LETRAS.length)],
      ).join('');
    } while (this.partidas.has(codigo));

    const partida: Partida = {
      codigo,
      version: 1,
      estado: 'eligiendo',
      jugadores: { X: null, O: null }, // nadie ha elegido todavía
      tablero: Array(9).fill(null),
      turno: null,
      inicia: null,
      ganador: null,
      linea: null,
      marcador: { X: 0, O: 0, empates: 0 },
      actualizada: Date.now(),
    };
    this.partidas.set(codigo, partida);
    return this.vista(partida);
  }

  ver(codigo: string): PartidaVista {
    return this.vista(this.buscar(codigo));
  }

  elegir(codigo: string, simbolo: Simbolo): Eleccion {
    const partida = this.buscar(codigo);
    if (simbolo !== 'X' && simbolo !== 'O') {
      throw error(422, 'El símbolo debe ser X u O.');
    }
    if (partida.estado !== 'eligiendo') {
      throw error(409, 'La partida ya empezó.');
    }
    // Aquí está la regla de "si uno ya la tomó, el otro no puede":
    // el primero que llega se la queda y al segundo le sale este error
    if (partida.jugadores[simbolo]) {
      throw error(409, `La ${simbolo} ya la eligió el otro jugador.`);
    }

    // jugadorId: un identificador secreto e imposible de adivinar.
    // Con él el jugador demuestra quién es cuando juega.
    const jugadorId = randomUUID();
    partida.jugadores[simbolo] = jugadorId;

    // Si ya están los dos, arranca el juego (y se sortea quién empieza)
    if (partida.jugadores.X && partida.jugadores.O) {
      this.empezar(partida);
    }
    this.cambio(partida); // avisa al otro jugador que esta ficha ya se ocupó
    return { jugadorId, simbolo, partida: this.vista(partida) };
  }

  jugar(codigo: string, jugadorId: string, casilla: number): PartidaVista {
    const partida = this.buscar(codigo);
    const simbolo = this.simboloDe(partida, jugadorId); // ¿quién es?
    if (!Number.isInteger(casilla) || casilla < 0 || casilla > 8) {
      throw error(422, 'La casilla debe ir de 0 a 8.');
    }
    if (partida.estado !== 'jugando') {
      throw error(409, 'La partida no está en juego.');
    }
    if (partida.turno !== simbolo) throw error(409, 'No es tu turno.');
    if (partida.tablero[casilla] !== null) {
      throw error(409, 'Esa casilla ya está ocupada.');
    }

    partida.tablero[casilla] = simbolo;

    const resultado = buscarGanador(partida.tablero);
    if (resultado) {
      // Ganó quien acaba de tirar
      partida.estado = 'terminada';
      partida.ganador = resultado.ganador;
      partida.linea = resultado.linea;
      partida.turno = null;
      partida.marcador[resultado.ganador]++;
    } else if (tableroLleno(partida.tablero)) {
      // Nadie ganó y ya no hay casillas: empate
      partida.estado = 'terminada';
      partida.ganador = 'empate';
      partida.turno = null;
      partida.marcador.empates++;
    } else {
      // Sigue el juego: le toca al otro
      partida.turno = otro(simbolo);
    }
    this.cambio(partida);
    return this.vista(partida);
  }

  revancha(codigo: string, jugadorId: string): PartidaVista {
    const partida = this.buscar(codigo);
    this.simboloDe(partida, jugadorId); // solo los jugadores pueden pedirla
    if (partida.estado !== 'terminada') {
      throw error(409, 'La revancha solo se puede pedir al terminar.');
    }
    this.empezar(partida); // tablero limpio y nuevo sorteo; el marcador sigue
    this.cambio(partida);
    return this.vista(partida);
  }

  salir(codigo: string, jugadorId: string): PartidaVista {
    const partida = this.buscar(codigo);
    const simbolo = this.simboloDe(partida, jugadorId);
    if (partida.estado === 'abandonada') {
      return this.vista(partida);
    }
    if (partida.estado === 'eligiendo') {
      // Todavía no empezaban: se libera su ficha para que alguien más la tome
      partida.jugadores[simbolo] = null;
    } else {
      // Ya estaban jugando o recién terminaron: la partida se cierra
      partida.estado = 'abandonada';
      partida.turno = null;
    }
    this.cambio(partida);
    return this.vista(partida);
  }

  // ─── LONG POLLING ───
  // El front manda la versión que ya tiene.
  // • Si es distinta a la actual → contesta de inmediato (algo cambió).
  // • Si es la misma → se queda esperando hasta que haya un cambio
  //   o hasta que pasen 25 s, lo que pase primero.
  async esperar(
    codigo: string,
    version: number,
    ms = ESPERA_MS,
  ): Promise<PartidaVista> {
    const partida = this.buscar(codigo);
    if (version !== partida.version) return this.vista(partida);

    const clave = partida.codigo;
    await new Promise<void>((resolve) => {
      // La lista de "despertadores" de esta partida (se crea si no existe)
      const lista = this.esperando.get(clave) ?? new Set<() => void>();
      this.esperando.set(clave, lista);

      // despertar: apaga el reloj, se quita de la lista y suelta la espera
      const despertar = () => {
        clearTimeout(reloj);
        lista.delete(despertar);
        if (lista.size === 0) {
          this.esperando.delete(clave);
        }
        resolve();
      };
      // Si en 25 s nadie la despierta, se despierta sola
      const reloj = setTimeout(despertar, ms);
      lista.add(despertar);
    });

    // Se lee la partida otra vez para mandar lo más nuevo
    return this.ver(clave);
  }

  // Deja la partida lista para una ronda nueva
  private empezar(partida: Partida) {
    partida.estado = 'jugando';
    partida.tablero = Array(9).fill(null);
    partida.inicia = sortearInicio(); // ← quién empieza es al azar
    partida.turno = partida.inicia;
    partida.ganador = null;
    partida.linea = null;
  }

  // Se llama después de CUALQUIER cambio: sube la versión y despierta
  // a todas las peticiones que estaban esperando en esta partida
  private cambio(partida: Partida) {
    partida.version++;
    partida.actualizada = Date.now();
    for (const despertar of this.esperando.get(partida.codigo) ?? []) {
      despertar();
    }
  }

  // Busca la partida por código o lanza 404
  private buscar(codigo: string): Partida {
    const partida = this.partidas.get(String(codigo).toUpperCase());
    if (!partida) throw error(404, `No existe la partida ${codigo}.`);
    return partida;
  }

  // Con el jugadorId secreto sabemos si es X, O o alguien ajeno (403)
  private simboloDe(partida: Partida, jugadorId: string): Simbolo {
    if (jugadorId && partida.jugadores.X === jugadorId) return 'X';
    if (jugadorId && partida.jugadores.O === jugadorId) return 'O';
    throw error(403, 'No eres jugador de esta partida.');
  }

  // Copia pública de la partida: sin los jugadorId
  private vista(partida: Partida): PartidaVista {
    return {
      codigo: partida.codigo,
      version: partida.version,
      estado: partida.estado,
      ocupados: {
        X: partida.jugadores.X !== null,
        O: partida.jugadores.O !== null,
      },
      tablero: [...partida.tablero],
      turno: partida.turno,
      inicia: partida.inicia,
      ganador: partida.ganador,
      linea: partida.linea,
      marcador: { ...partida.marcador },
    };
  }

  // Borra las partidas que llevan más de 2 horas sin cambios
  // (y que nadie está esperando)
  private limpiar() {
    const limite = Date.now() - INACTIVA_MS;
    for (const [codigo, partida] of this.partidas) {
      if (partida.actualizada < limite && !this.esperando.get(codigo)?.size) {
        this.partidas.delete(codigo);
        this.esperando.delete(codigo);
      }
    }
  }
}
