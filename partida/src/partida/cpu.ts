import type { Casilla, Ficha } from './partida.types.js';
import { buscarGanador, dondeCae, otra } from './reglas.js';

const PREFERENCIA = [3, 2, 4, 1, 5, 0, 6];

function ganaAhi(tablero: Casilla[], columna: number, ficha: Ficha): boolean {
  const pos = dondeCae(tablero, columna);
  if (pos === -1) return false;
  const prueba = [...tablero];
  prueba[pos] = ficha;
  return buscarGanador(prueba)?.ganador === ficha;
}

function regalaElTiro(
  tablero: Casilla[],
  columna: number,
  cpu: Ficha,
): boolean {
  const prueba = [...tablero];
  prueba[dondeCae(tablero, columna)] = cpu;
  return ganaAhi(prueba, columna, otra(cpu));
}

export function columnaCpu(tablero: Casilla[], cpu: Ficha): number {
  const rival = otra(cpu);
  const libres = PREFERENCIA.filter((c) => dondeCae(tablero, c) !== -1);

  // 1. Ganar si puede
  const paraGanar = libres.find((c) => ganaAhi(tablero, c, cpu));
  if (paraGanar !== undefined) return paraGanar;

  // 2. Bloquear al rival
  const paraBloquear = libres.find((c) => ganaAhi(tablero, c, rival));
  if (paraBloquear !== undefined) return paraBloquear;

  // 3. Evitar columnas que le dejen ganar al rival encima; 4. preferir el centro
  const seguras = libres.filter((c) => !regalaElTiro(tablero, c, cpu));

  return seguras.length > 0 ? seguras[0] : libres[0];
}
