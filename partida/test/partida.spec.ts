import { RpcException } from '@nestjs/microservices';
import { columnaCpu } from '../src/partida/cpu.js';
import { PartidaService } from '../src/partida/partida.service.js';
import type { Casilla } from '../src/partida/partida.types.js';
import {
  LINEAS,
  buscarGanador,
  dondeCae,
  tableroVacio,
} from '../src/partida/reglas.js';

function estado(e: unknown) {
  return (e as RpcException).getError() as { status: number; message: string };
}

const EMPATE = [
  6, 6, 2, 4, 2, 5, 1, 0, 2, 2, 4, 4, 5, 3, 2, 1, 0, 0, 4, 6, 5, 0, 5, 3, 4, 5,
  4, 5, 0, 3, 1, 6, 6, 0, 6, 1, 1, 1, 3, 3, 3, 2,
];

describe('reglas', () => {
  it('hay 69 líneas y encuentra cada una', () => {
    expect(LINEAS).toHaveLength(69);
    for (const linea of LINEAS) {
      const tablero: Casilla[] = tableroVacio();
      for (const pos of linea) tablero[pos] = 'rojo';
      expect(buscarGanador(tablero)).toEqual({ ganador: 'rojo', linea });
    }
    const tres = tableroVacio();
    tres[35] = tres[36] = tres[37] = 'amarillo';
    expect(buscarGanador(tres)).toBeNull();
  });

  it('la ficha cae al hueco libre más bajo de la columna', () => {
    const tablero = tableroVacio();
    expect(dondeCae(tablero, 3)).toBe(38);
    tablero[38] = 'rojo';
    expect(dondeCae(tablero, 3)).toBe(31);
    for (const pos of [31, 24, 17, 10, 3]) tablero[pos] = 'amarillo';
    expect(dondeCae(tablero, 3)).toBe(-1);
  });
});

describe('cpu', () => {
  function tableroCon(rojo: number[], amarillo: number[]): Casilla[] {
    const tablero = tableroVacio();
    for (const pos of rojo) tablero[pos] = 'rojo';
    for (const pos of amarillo) tablero[pos] = 'amarillo';
    return tablero;
  }

  it('en un tablero vacío prefiere el centro', () => {
    expect(columnaCpu(tableroVacio(), 'amarillo')).toBe(3);
  });

  it('gana si puede y, si no, bloquea al rival', () => {
    const paraGanar = tableroCon([28, 29], [35, 36, 37]);
    expect(columnaCpu(paraGanar, 'amarillo')).toBe(3);
    const paraBloquear = tableroCon([35, 28, 21], [36, 29]);
    expect(columnaCpu(paraBloquear, 'amarillo')).toBe(0);
    const lasDos = tableroCon([35, 28, 21], [36, 37, 38]);
    expect(columnaCpu(lasDos, 'amarillo')).toBe(4);
  });

  it('no tira donde le deja al rival ganar justo encima', () => {
    const trampa = tableroCon([28, 29, 30, 36], [35, 37]);
    expect(columnaCpu(trampa, 'amarillo')).toBe(2);
  });
});

describe('PartidaService', () => {
  let service: PartidaService;

  beforeEach(() => {
    service = new PartidaService();
  });

  afterEach(() => {
    service.onModuleDestroy();
    vi.restoreAllMocks();
  });

  function partidaLista() {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const { codigo } = service.crear();
    const rojo = service.elegir(codigo, 'rojo').jugadorId;
    const amarillo = service.elegir(codigo, 'amarillo').jugadorId;
    return { codigo, rojo, amarillo };
  }

  it('crea una partida con código de 4 letras y 42 huecos', () => {
    const p = service.crear();
    expect(p.codigo).toMatch(/^[A-Z]{4}$/);
    expect(p.estado).toBe('eligiendo');
    expect(p.ocupados).toEqual({ rojo: false, amarillo: false });
    expect(p.tablero).toHaveLength(42);
  });

  it('no deja elegir un color que ya está ocupado', () => {
    const { codigo } = service.crear();
    service.elegir(codigo, 'rojo');
    try {
      service.elegir(codigo, 'rojo');
      expect.unreachable();
    } catch (e) {
      expect(estado(e)).toEqual({
        status: 409,
        message: 'El rojo ya lo eligió el otro jugador.',
      });
    }
  });

  it('empieza al elegir los dos y el primer turno es al azar', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const { codigo } = service.crear();
    service.elegir(codigo, 'rojo');
    const { partida } = service.elegir(codigo, 'amarillo');
    expect(partida.estado).toBe('jugando');
    expect(partida.inicia).toBe('amarillo');
    expect(partida.turno).toBe('amarillo');
  });

  it('respeta los turnos, aplica la gravedad y detecta 4 en línea', () => {
    const { codigo, rojo, amarillo } = partidaLista();
    expect(() => service.jugar(codigo, amarillo, 3)).toThrow(RpcException);

    const primera = service.jugar(codigo, rojo, 0);
    expect(primera.tablero[35]).toBe('rojo');
    expect(primera.ultima).toBe(35);
    service.jugar(codigo, amarillo, 1);
    service.jugar(codigo, rojo, 0);
    service.jugar(codigo, amarillo, 1);
    service.jugar(codigo, rojo, 0);
    service.jugar(codigo, amarillo, 1);
    const fin = service.jugar(codigo, rojo, 0);

    expect(fin.estado).toBe('terminada');
    expect(fin.ganador).toBe('rojo');
    expect(fin.linea).toEqual([14, 21, 28, 35]);
    expect(fin.ultima).toBe(14);
    expect(fin.marcador).toEqual({ rojo: 1, amarillo: 0, empates: 0 });
  });

  it('no deja tirar en una columna llena', () => {
    const { codigo, rojo, amarillo } = partidaLista();
    for (let i = 0; i < 6; i++) {
      service.jugar(codigo, i % 2 === 0 ? rojo : amarillo, 3);
    }
    try {
      service.jugar(codigo, rojo, 3);
      expect.unreachable();
    } catch (e) {
      expect(estado(e)).toEqual({
        status: 409,
        message: 'Esa columna ya está llena.',
      });
    }
  });

  it('detecta el empate y la revancha vuelve a sortear', () => {
    const { codigo, rojo, amarillo } = partidaLista();
    EMPATE.forEach((columna, i) => {
      service.jugar(codigo, i % 2 === 0 ? rojo : amarillo, columna);
    });
    const fin = service.ver(codigo);
    expect(fin.ganador).toBe('empate');
    expect(fin.marcador.empates).toBe(1);

    const nueva = service.revancha(codigo, amarillo);
    expect(nueva.estado).toBe('jugando');
    expect(nueva.tablero.every((c) => c === null)).toBe(true);
    expect(nueva.ultima).toBeNull();
  });

  it('contra la CPU: toma el otro color y tira sola', async () => {
    service.pausaCpu = 0;
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const { codigo } = service.crear(true);
    const { jugadorId, partida } = service.elegir(codigo, 'rojo');
    expect(partida.estado).toBe('jugando');
    expect(partida.cpu).toBe('amarillo');
    expect(partida.turno).toBe('rojo');

    const tras = service.jugar(codigo, jugadorId, 0);
    expect(tras.turno).toBe('amarillo');
    const p = await service.esperar(codigo, tras.version, 5000);
    expect(p.turno).toBe('rojo');
    expect(p.tablero[38]).toBe('amarillo');
    expect(p.ultima).toBe(38);
  });

  it('contra la CPU: si gana el sorteo, empieza ella', async () => {
    service.pausaCpu = 0;
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const { codigo } = service.crear(true);
    const { partida } = service.elegir(codigo, 'rojo');
    expect(partida.turno).toBe('amarillo');
    const p = await service.esperar(codigo, partida.version, 5000);
    expect(p.tablero[38]).toBe('amarillo');
    expect(p.turno).toBe('rojo');
  });

  it('esperar contesta en cuanto hay un cambio', async () => {
    const { codigo, version } = service.crear();
    const espera = service.esperar(codigo, version, 5000);
    service.elegir(codigo, 'rojo');
    const p = await espera;
    expect(p.version).toBe(version + 1);
    expect(p.ocupados.rojo).toBe(true);
  });

  it('esperar contesta al terminar el tiempo si no pasa nada', async () => {
    const { codigo, version } = service.crear();
    const p = await service.esperar(codigo, version, 50);
    expect(p.version).toBe(version);
  });

  it('esperar despierta aunque el código venga en minúsculas', async () => {
    const { codigo, version } = service.crear();
    const espera = service.esperar(codigo.toLowerCase(), version, 5000);
    service.elegir(codigo, 'amarillo');
    const p = await espera;
    expect(p.version).toBe(version + 1);
    expect(p.ocupados.amarillo).toBe(true);
  });

  it('salir libera el color en eligiendo y abandona sin duplicar versión en jugando', () => {
    const { codigo } = service.crear();
    const r1 = service.elegir(codigo, 'rojo').jugadorId;
    const trasLiberar = service.salir(codigo, r1);
    expect(trasLiberar.estado).toBe('eligiendo');
    expect(trasLiberar.ocupados.rojo).toBe(false);

    const r2 = service.elegir(codigo, 'rojo').jugadorId;
    const a = service.elegir(codigo, 'amarillo').jugadorId;
    const abandonada = service.salir(codigo, r2);
    expect(abandonada.estado).toBe('abandonada');
    expect(abandonada.turno).toBeNull();

    const repetida = service.salir(codigo, a);
    expect(repetida.estado).toBe('abandonada');
    expect(repetida.version).toBe(abandonada.version);
  });

  it('devuelve errores 404, 403 y 422 según corresponda', () => {
    try {
      service.ver('ZZZZ');
      expect.unreachable();
    } catch (e) {
      expect(estado(e).status).toBe(404);
    }

    const { codigo, rojo } = partidaLista();

    try {
      service.jugar(codigo, 'jugador-falso', 0);
      expect.unreachable();
    } catch (e) {
      expect(estado(e).status).toBe(403);
    }

    try {
      service.jugar(codigo, rojo, 7);
      expect.unreachable();
    } catch (e) {
      expect(estado(e)).toEqual({
        status: 422,
        message: 'La columna debe ir de 0 a 6.',
      });
    }
  });
});
