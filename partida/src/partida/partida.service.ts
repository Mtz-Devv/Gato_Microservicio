import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { randomUUID } from 'node:crypto';
import type {
  Eleccion,
  Ficha,
  Partida,
  PartidaVista,
} from './partida.types.js';
import { columnaCpu } from './cpu.js';
import {
  COLUMNAS,
  buscarGanador,
  dondeCae,
  otra,
  sortearInicio,
  tableroLleno,
  tableroVacio,
} from './reglas.js';

// Máximo tiempo que una petición de long polling se queda esperando
export const ESPERA_MS = 25_000;
// Letras para los códigos (sin I ni O para no confundirlas con 1 y 0)
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
// Una partida sin cambios en 2 horas se borra de la memoria
const INACTIVA_MS = 2 * 60 * 60 * 1000;
// Cuánto "piensa" la CPU antes de tirar
export const PAUSA_CPU_MS = 600;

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
  // Los tiros de la CPU que están esperando su pausa
  private readonly tirosCpu = new Set<ReturnType<typeof setTimeout>>();
  // Pausa de la CPU (las pruebas la ponen en 0 para no esperar)
  pausaCpu = PAUSA_CPU_MS;

  // Al apagar el microservicio se detienen los relojes
  onModuleDestroy() {
    clearInterval(this.limpieza);
    for (const tiro of this.tirosCpu) clearTimeout(tiro);
  }

  // contraCpu = true → el segundo jugador es la CPU
  crear(contraCpu = false): PartidaVista {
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
      jugadores: { rojo: null, amarillo: null }, // nadie ha elegido todavía
      tablero: tableroVacio(), // 42 huecos vacíos
      turno: null,
      inicia: null,
      ganador: null,
      linea: null,
      ultima: null,
      marcador: { rojo: 0, amarillo: 0, empates: 0 },
      contraCpu,
      cpu: null, // se sabe hasta que el jugador elija su color
      actualizada: Date.now(),
    };
    this.partidas.set(codigo, partida);
    return this.vista(partida);
  }

  ver(codigo: string): PartidaVista {
    return this.vista(this.buscar(codigo));
  }

  elegir(codigo: string, ficha: Ficha): Eleccion {
    const partida = this.buscar(codigo);
    if (ficha !== 'rojo' && ficha !== 'amarillo') {
      throw error(422, 'La ficha debe ser rojo o amarillo.');
    }
    if (partida.estado !== 'eligiendo') {
      throw error(409, 'La partida ya empezó.');
    }
    // Aquí está la regla de "si uno ya lo tomó, el otro no puede":
    // el primero que llega se lo queda y al segundo le sale este error
    if (partida.jugadores[ficha]) {
      throw error(409, `El ${ficha} ya lo eligió el otro jugador.`);
    }

    // jugadorId: un identificador secreto e imposible de adivinar.
    // Con él el jugador demuestra quién es cuando juega.
    const jugadorId = randomUUID();
    partida.jugadores[ficha] = jugadorId;

    // Contra la CPU: la CPU se queda con el otro color en ese momento
    // (su jugadorId también es secreto, así nadie puede tirar por ella)
    if (partida.contraCpu) {
      partida.cpu = otra(ficha);
      partida.jugadores[partida.cpu] = randomUUID();
    }

    // Si ya están los dos, arranca el juego (y se sortea quién empieza)
    if (partida.jugadores.rojo && partida.jugadores.amarillo) {
      this.empezar(partida);
    }
    this.cambio(partida); // avisa al otro jugador que este color ya se ocupó
    this.programarCpu(partida); // por si la CPU ganó el sorteo
    return { jugadorId, ficha, partida: this.vista(partida) };
  }

  // En el gato se elegía una casilla. En Conecta 4 se elige la COLUMNA
  // y la ficha cae sola hasta el hueco libre más bajo (gravedad).
  jugar(codigo: string, jugadorId: string, columna: number): PartidaVista {
    const partida = this.buscar(codigo);
    const ficha = this.fichaDe(partida, jugadorId); // ¿quién es?
    if (!Number.isInteger(columna) || columna < 0 || columna >= COLUMNAS) {
      throw error(422, 'La columna debe ir de 0 a 6.');
    }
    this.tirar(partida, ficha, columna);
    this.cambio(partida);
    this.programarCpu(partida); // si ahora le toca a la CPU, tira sola
    return this.vista(partida);
  }

  // El tiro en sí. Lo usan el jugador (desde jugar) y la CPU.
  private tirar(partida: Partida, ficha: Ficha, columna: number) {
    if (partida.estado !== 'jugando') {
      throw error(409, 'La partida no está en juego.');
    }
    if (partida.turno !== ficha) throw error(409, 'No es tu turno.');

    const pos = dondeCae(partida.tablero, columna);
    if (pos === -1) throw error(409, 'Esa columna ya está llena.');

    partida.tablero[pos] = ficha;
    partida.ultima = pos; // el front la usa para marcar la última ficha

    const resultado = buscarGanador(partida.tablero);
    if (resultado) {
      // Ganó quien acaba de tirar
      partida.estado = 'terminada';
      partida.ganador = resultado.ganador;
      partida.linea = resultado.linea;
      partida.turno = null;
      partida.marcador[resultado.ganador]++;
    } else if (tableroLleno(partida.tablero)) {
      // Nadie ganó y ya no hay huecos: empate
      partida.estado = 'terminada';
      partida.ganador = 'empate';
      partida.turno = null;
      partida.marcador.empates++;
    } else {
      // Sigue el juego: le toca al otro color
      partida.turno = otra(ficha);
    }
  }

  // ─── LA CPU ───
  // Si es partida contra la CPU y le toca a ella, tira sola después de
  // una pausa (así se ve que "piensa" y alcanzas a ver tu ficha primero).
  private programarCpu(partida: Partida) {
    if (partida.estado !== 'jugando' || partida.turno !== partida.cpu) return;
    const tiro = setTimeout(() => {
      this.tirosCpu.delete(tiro);
      this.tiroCpu(partida.codigo);
    }, this.pausaCpu);
    this.tirosCpu.add(tiro);
  }

  private tiroCpu(codigo: string) {
    const partida = this.partidas.get(codigo);
    // Mientras "pensaba", la partida pudo terminar, abandonarse o borrarse
    if (!partida?.cpu || partida.estado !== 'jugando') return;
    if (partida.turno !== partida.cpu) return;
    const columna = columnaCpu(partida.tablero, partida.cpu);
    this.tirar(partida, partida.cpu, columna);
    this.cambio(partida); // el long polling le avisa al jugador
  }

  revancha(codigo: string, jugadorId: string): PartidaVista {
    const partida = this.buscar(codigo);
    this.fichaDe(partida, jugadorId); // solo los jugadores pueden pedirla
    if (partida.estado !== 'terminada') {
      throw error(409, 'La revancha solo se puede pedir al terminar.');
    }
    this.empezar(partida); // tablero limpio y nuevo sorteo; el marcador sigue
    this.cambio(partida);
    this.programarCpu(partida); // por si a la CPU le toca empezar
    return this.vista(partida);
  }

  salir(codigo: string, jugadorId: string): PartidaVista {
    const partida = this.buscar(codigo);
    const ficha = this.fichaDe(partida, jugadorId);
    if (partida.estado === 'abandonada') {
      return this.vista(partida);
    }
    if (partida.estado === 'eligiendo') {
      // Todavía no empezaban: se libera su color para que alguien más lo tome
      partida.jugadores[ficha] = null;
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
    partida.tablero = tableroVacio();
    partida.inicia = sortearInicio(); // ← quién empieza es al azar
    partida.turno = partida.inicia;
    partida.ganador = null;
    partida.linea = null;
    partida.ultima = null;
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

  // Con el jugadorId secreto sabemos si es rojo, amarillo o alguien ajeno (403)
  private fichaDe(partida: Partida, jugadorId: string): Ficha {
    if (jugadorId && partida.jugadores.rojo === jugadorId) return 'rojo';
    if (jugadorId && partida.jugadores.amarillo === jugadorId) {
      return 'amarillo';
    }
    throw error(403, 'No eres jugador de esta partida.');
  }

  // Copia pública de la partida: sin los jugadorId
  private vista(partida: Partida): PartidaVista {
    return {
      codigo: partida.codigo,
      version: partida.version,
      estado: partida.estado,
      ocupados: {
        rojo: partida.jugadores.rojo !== null,
        amarillo: partida.jugadores.amarillo !== null,
      },
      tablero: [...partida.tablero],
      turno: partida.turno,
      inicia: partida.inicia,
      ganador: partida.ganador,
      linea: partida.linea,
      ultima: partida.ultima,
      marcador: { ...partida.marcador },
      cpu: partida.cpu,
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
