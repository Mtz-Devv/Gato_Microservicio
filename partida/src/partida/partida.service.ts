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

export const ESPERA_MS = 25_000;
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const INACTIVA_MS = 2 * 60 * 60 * 1000;
export const PAUSA_CPU_MS = 600;

function error(status: number, message: string): RpcException {
  return new RpcException({ status, message });
}

@Injectable()
export class PartidaService implements OnModuleDestroy {
  private readonly partidas = new Map<string, Partida>();
  private readonly esperando = new Map<string, Set<() => void>>();
  private readonly limpieza = setInterval(() => this.limpiar(), 10 * 60 * 1000);
  private readonly tirosCpu = new Set<ReturnType<typeof setTimeout>>();
  pausaCpu = PAUSA_CPU_MS;

  onModuleDestroy() {
    clearInterval(this.limpieza);
    for (const tiro of this.tirosCpu) clearTimeout(tiro);
  }

  crear(contraCpu = false): PartidaVista {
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
      jugadores: { rojo: null, amarillo: null },
      tablero: tableroVacio(),
      turno: null,
      inicia: null,
      ganador: null,
      linea: null,
      ultima: null,
      marcador: { rojo: 0, amarillo: 0, empates: 0 },
      contraCpu,
      cpu: null,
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
    // El primero que elige un color se lo queda
    if (partida.jugadores[ficha]) {
      throw error(409, `El ${ficha} ya lo eligió el otro jugador.`);
    }

    const jugadorId = randomUUID();
    partida.jugadores[ficha] = jugadorId;

    if (partida.contraCpu) {
      partida.cpu = otra(ficha);
      partida.jugadores[partida.cpu] = randomUUID();
    }

    if (partida.jugadores.rojo && partida.jugadores.amarillo) {
      this.empezar(partida);
    }
    this.cambio(partida);
    this.programarCpu(partida);
    return { jugadorId, ficha, partida: this.vista(partida) };
  }

  jugar(codigo: string, jugadorId: string, columna: number): PartidaVista {
    const partida = this.buscar(codigo);
    const ficha = this.fichaDe(partida, jugadorId);
    if (!Number.isInteger(columna) || columna < 0 || columna >= COLUMNAS) {
      throw error(422, 'La columna debe ir de 0 a 6.');
    }
    this.tirar(partida, ficha, columna);
    this.cambio(partida);
    this.programarCpu(partida);
    return this.vista(partida);
  }

  private tirar(partida: Partida, ficha: Ficha, columna: number) {
    if (partida.estado !== 'jugando') {
      throw error(409, 'La partida no está en juego.');
    }
    if (partida.turno !== ficha) throw error(409, 'No es tu turno.');

    const pos = dondeCae(partida.tablero, columna);
    if (pos === -1) throw error(409, 'Esa columna ya está llena.');

    partida.tablero[pos] = ficha;
    partida.ultima = pos;

    const resultado = buscarGanador(partida.tablero);
    if (resultado) {
      partida.estado = 'terminada';
      partida.ganador = resultado.ganador;
      partida.linea = resultado.linea;
      partida.turno = null;
      partida.marcador[resultado.ganador]++;
    } else if (tableroLleno(partida.tablero)) {
      partida.estado = 'terminada';
      partida.ganador = 'empate';
      partida.turno = null;
      partida.marcador.empates++;
    } else {
      partida.turno = otra(ficha);
    }
  }

  // Si le toca a la CPU, tira sola tras una pausa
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
    if (!partida?.cpu || partida.estado !== 'jugando') return;
    if (partida.turno !== partida.cpu) return;
    const columna = columnaCpu(partida.tablero, partida.cpu);
    this.tirar(partida, partida.cpu, columna);
    this.cambio(partida);
  }

  revancha(codigo: string, jugadorId: string): PartidaVista {
    const partida = this.buscar(codigo);
    this.fichaDe(partida, jugadorId);
    if (partida.estado !== 'terminada') {
      throw error(409, 'La revancha solo se puede pedir al terminar.');
    }
    this.empezar(partida);
    this.cambio(partida);
    this.programarCpu(partida);
    return this.vista(partida);
  }

  salir(codigo: string, jugadorId: string): PartidaVista {
    const partida = this.buscar(codigo);
    const ficha = this.fichaDe(partida, jugadorId);
    if (partida.estado === 'abandonada') {
      return this.vista(partida);
    }
    if (partida.estado === 'eligiendo') {
      partida.jugadores[ficha] = null;
    } else {
      partida.estado = 'abandonada';
      partida.turno = null;
    }
    this.cambio(partida);
    return this.vista(partida);
  }

  // Long polling: responde de inmediato si la versión cambió;
  // si no, espera hasta el siguiente cambio o hasta que pasen 25 s
  async esperar(
    codigo: string,
    version: number,
    ms = ESPERA_MS,
  ): Promise<PartidaVista> {
    const partida = this.buscar(codigo);
    if (version !== partida.version) return this.vista(partida);

    const clave = partida.codigo;
    await new Promise<void>((resolve) => {
      const lista = this.esperando.get(clave) ?? new Set<() => void>();
      this.esperando.set(clave, lista);

      const despertar = () => {
        clearTimeout(reloj);
        lista.delete(despertar);
        if (lista.size === 0) {
          this.esperando.delete(clave);
        }
        resolve();
      };
      const reloj = setTimeout(despertar, ms);
      lista.add(despertar);
    });

    return this.ver(clave);
  }

  private empezar(partida: Partida) {
    partida.estado = 'jugando';
    partida.tablero = tableroVacio();
    partida.inicia = sortearInicio();
    partida.turno = partida.inicia;
    partida.ganador = null;
    partida.linea = null;
    partida.ultima = null;
  }

  // Sube la versión y despierta a quienes esperan esta partida
  private cambio(partida: Partida) {
    partida.version++;
    partida.actualizada = Date.now();
    for (const despertar of this.esperando.get(partida.codigo) ?? []) {
      despertar();
    }
  }

  private buscar(codigo: string): Partida {
    const partida = this.partidas.get(String(codigo).toUpperCase());
    if (!partida) throw error(404, `No existe la partida ${codigo}.`);
    return partida;
  }

  private fichaDe(partida: Partida, jugadorId: string): Ficha {
    if (jugadorId && partida.jugadores.rojo === jugadorId) return 'rojo';
    if (jugadorId && partida.jugadores.amarillo === jugadorId) {
      return 'amarillo';
    }
    throw error(403, 'No eres jugador de esta partida.');
  }

  // Lo que se manda al front: sin los jugadorId secretos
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
