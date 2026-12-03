import type { Casilla, Ficha } from './partida.types.js';
import { buscarGanador, dondeCae, otra } from './reglas.js';

// La CPU en nivel Normal. No es inteligencia artificial: son 4 reglas
// que se revisan en orden, usando las mismas funciones del juego.

// Orden en que la CPU prefiere las columnas: del centro hacia las orillas.
// El centro sirve para más líneas de 4 que las orillas.
const PREFERENCIA = [3, 2, 4, 1, 5, 0, 6];

// ¿Si "ficha" tira en "columna", hace 4 en línea?
// Prueba el tiro en una COPIA del tablero, así el de verdad no cambia.
function ganaAhi(tablero: Casilla[], columna: number, ficha: Ficha): boolean {
  const pos = dondeCae(tablero, columna);
  if (pos === -1) return false; // columna llena
  const prueba = [...tablero];
  prueba[pos] = ficha;
  return buscarGanador(prueba)?.ganador === ficha;
}

// ¿Si la CPU tira en "columna", le deja al rival ganar justo encima?
function regalaElTiro(
  tablero: Casilla[],
  columna: number,
  cpu: Ficha,
): boolean {
  const prueba = [...tablero];
  prueba[dondeCae(tablero, columna)] = cpu;
  return ganaAhi(prueba, columna, otra(cpu));
}

// Regresa la columna (0 a 6) donde tira la CPU
export function columnaCpu(tablero: Casilla[], cpu: Ficha): number {
  const rival = otra(cpu);
  // Las columnas que no están llenas, ya ordenadas del centro a las orillas
  const libres = PREFERENCIA.filter((c) => dondeCae(tablero, c) !== -1);

  // 1. Si puede hacer 4 en línea en este tiro, gana
  const paraGanar = libres.find((c) => ganaAhi(tablero, c, cpu));
  if (paraGanar !== undefined) return paraGanar;

  // 2. Si el rival haría 4 en línea en su siguiente tiro, le tapa esa columna
  const paraBloquear = libres.find((c) => ganaAhi(tablero, c, rival));
  if (paraBloquear !== undefined) return paraBloquear;

  // 3. Descarta las columnas donde le dejaría al rival ganar justo encima
  const seguras = libres.filter((c) => !regalaElTiro(tablero, c, cpu));

  // 4. De las que quedan, la más cercana al centro
  //    (si todas regalan el tiro, ni modo: la más cercana al centro)
  return seguras.length > 0 ? seguras[0] : libres[0];
}
