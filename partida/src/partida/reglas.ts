import type { Casilla, Simbolo } from './partida.types.js';

// Las 8 formas de ganar: 3 renglones, 3 columnas y 2 diagonales.
// Los números son las posiciones del tablero:
//   0 | 1 | 2
//   3 | 4 | 5
//   6 | 7 | 8
export const LINEAS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

// Revisa las 8 líneas; si alguna tiene la misma ficha en sus 3 casillas,
// regresa quién ganó y cuál línea fue. Si nadie ha ganado, regresa null.
export function buscarGanador(
  tablero: Casilla[],
): { ganador: Simbolo; linea: number[] } | null {
  for (const [a, b, c] of LINEAS) {
    const ficha = tablero[a];
    if (ficha && ficha === tablero[b] && ficha === tablero[c]) {
      return { ganador: ficha, linea: [a, b, c] };
    }
  }
  return null;
}

// true si ya no queda ninguna casilla vacía
export function tableroLleno(tablero: Casilla[]): boolean {
  return tablero.every((casilla) => casilla !== null);
}

// La ficha contraria: X → O y O → X
export function otro(simbolo: Simbolo): Simbolo {
  return simbolo === 'X' ? 'O' : 'X';
}

// Volado: Math.random() da un número entre 0 y 1,
// la mitad de las veces es menor que 0.5 → 50 % X y 50 % O
export function sortearInicio(): Simbolo {
  return Math.random() < 0.5 ? 'X' : 'O';
}
