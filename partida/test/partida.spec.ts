import { RpcException } from '@nestjs/microservices';
import { PartidaService } from '../src/partida/partida.service.js';
import type { Casilla } from '../src/partida/partida.types.js';
import { LINEAS, buscarGanador } from '../src/partida/reglas.js';

// Saca el { status, message } que trae una RpcException
function estado(e: unknown) {
  return (e as RpcException).getError() as { status: number; message: string };
}

describe('reglas', () => {
  it('encuentra las 8 líneas ganadoras', () => {
    for (const linea of LINEAS) {
      const tablero: Casilla[] = Array(9).fill(null);
      for (const pos of linea) tablero[pos] = 'X';
      expect(buscarGanador(tablero)).toEqual({ ganador: 'X', linea });
    }
    expect(
      buscarGanador(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X']),
    ).toBeNull();
  });
});

describe('PartidaService', () => {
  let service: PartidaService;

  // Cada prueba empieza con un servicio nuevo (sin partidas)
  beforeEach(() => {
    service = new PartidaService();
  });

  // Se apaga el setInterval de limpieza y se quitan los mocks
  afterEach(() => {
    service.onModuleDestroy();
    vi.restoreAllMocks();
  });

  it('crea una partida con código de 4 letras esperando a que elijan', () => {
    const p = service.crear();
    expect(p.codigo).toMatch(/^[A-Z]{4}$/);
    expect(p.estado).toBe('eligiendo');
    expect(p.ocupados).toEqual({ X: false, O: false });
  });

  it('no deja elegir un símbolo que ya está ocupado', () => {
    const { codigo } = service.crear();
    service.elegir(codigo, 'X');
    try {
      service.elegir(codigo, 'X');
      expect.unreachable();
    } catch (e) {
      expect(estado(e)).toEqual({
        status: 409,
        message: 'La X ya la eligió el otro jugador.',
      });
    }
  });

  it('empieza al elegir los dos y el primer turno es al azar', () => {
    // Se "arregla" el volado: con 0.9 (≥ 0.5) siempre sale O
    vi.spyOn(Math, 'random').mockReturnValue(0.9);
    const { codigo } = service.crear();
    service.elegir(codigo, 'X');
    const { partida } = service.elegir(codigo, 'O');
    expect(partida.estado).toBe('jugando');
    expect(partida.inicia).toBe('O');
    expect(partida.turno).toBe('O');
  });

  it('respeta los turnos y detecta al ganador', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const { codigo } = service.crear();
    const x = service.elegir(codigo, 'X').jugadorId;
    const o = service.elegir(codigo, 'O').jugadorId;
    // Con 0.1 empieza X, así que si O tira primero es un error
    expect(() => service.jugar(codigo, o, 4)).toThrow(RpcException);
    // X hace el renglón de arriba: 0, 1, 2
    service.jugar(codigo, x, 0);
    service.jugar(codigo, o, 3);
    service.jugar(codigo, x, 1);
    service.jugar(codigo, o, 4);
    const fin = service.jugar(codigo, x, 2);
    expect(fin.estado).toBe('terminada');
    expect(fin.ganador).toBe('X');
    expect(fin.linea).toEqual([0, 1, 2]);
    expect(fin.marcador).toEqual({ X: 1, O: 0, empates: 0 });
  });

  it('detecta el empate y la revancha vuelve a sortear', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.1);
    const { codigo } = service.crear();
    const x = service.elegir(codigo, 'X').jugadorId;
    const o = service.elegir(codigo, 'O').jugadorId;
    for (const [id, casilla] of [
      [x, 0],
      [o, 1],
      [x, 2],
      [o, 4],
      [x, 3],
      [o, 5],
      [x, 7],
      [o, 6],
      [x, 8],
    ] as const) {
      service.jugar(codigo, id, casilla);
    }
    const fin = service.ver(codigo);
    expect(fin.ganador).toBe('empate');
    expect(fin.marcador.empates).toBe(1);
    const nueva = service.revancha(codigo, o);
    expect(nueva.estado).toBe('jugando');
    expect(nueva.tablero.every((c) => c === null)).toBe(true);
  });

  it('esperar contesta en cuanto hay un cambio', async () => {
    const { codigo, version } = service.crear();
    // Se queda esperando (sin await todavía)...
    const espera = service.esperar(codigo, version, 5000);
    // ...y este cambio la despierta
    service.elegir(codigo, 'X');
    const p = await espera;
    expect(p.version).toBe(version + 1);
    expect(p.ocupados.X).toBe(true);
  });

  it('esperar contesta al terminar el tiempo si no pasa nada', async () => {
    const { codigo, version } = service.crear();
    // Espera de 50 ms en vez de 25 s para que la prueba sea rápida
    const p = await service.esperar(codigo, version, 50);
    expect(p.version).toBe(version);
  });

  it('esperar despierta aunque el código venga en minúsculas', async () => {
    const { codigo, version } = service.crear();
    const espera = service.esperar(codigo.toLowerCase(), version, 5000);
    service.elegir(codigo, 'O');
    const p = await espera;
    expect(p.version).toBe(version + 1);
    expect(p.ocupados.O).toBe(true);
  });

  it('salir libera ficha en eligiendo y abandona sin duplicar versión en jugando', () => {
    const { codigo } = service.crear();
    const x1 = service.elegir(codigo, 'X').jugadorId;
    const trasLiberar = service.salir(codigo, x1);
    expect(trasLiberar.estado).toBe('eligiendo');
    expect(trasLiberar.ocupados.X).toBe(false);

    const x2 = service.elegir(codigo, 'X').jugadorId;
    const o = service.elegir(codigo, 'O').jugadorId;
    const abandonada = service.salir(codigo, x2);
    expect(abandonada.estado).toBe('abandonada');
    expect(abandonada.turno).toBeNull();

    const repetida = service.salir(codigo, o);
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

    const { codigo } = service.crear();
    const x = service.elegir(codigo, 'X').jugadorId;
    service.elegir(codigo, 'O');

    try {
      service.jugar(codigo, 'jugador-falso', 0);
      expect.unreachable();
    } catch (e) {
      expect(estado(e).status).toBe(403);
    }

    try {
      service.jugar(codigo, x, 99);
      expect.unreachable();
    } catch (e) {
      expect(estado(e).status).toBe(422);
    }
  });
});
