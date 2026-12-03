import type { Casilla, Ficha } from './partida.types.js';

// Medidas del tablero
export const FILAS = 6;
export const COLUMNAS = 7;
// Cuántas fichas seguidas hacen falta para ganar
const EN_LINEA = 4;

// Convierte (fila, columna) en la posición dentro del arreglo de 42 huecos.
// Ejemplo: fila 5, columna 3 → 5 * 7 + 3 = 38
export function posicion(fila: number, columna: number): number {
  return fila * COLUMNAS + columna;
}

// Un tablero nuevo: 42 huecos vacíos
export function tableroVacio(): Casilla[] {
  return Array(FILAS * COLUMNAS).fill(null);
}

// Las 4 direcciones en que se puede hacer 4 en línea,
// como [cuántas filas avanza, cuántas columnas avanza] en cada paso
const DIRECCIONES = [
  [0, 1], // → horizontal
  [1, 0], // ↓ vertical
  [1, 1], // ↘ diagonal
  [1, -1], // ↙ diagonal
];

// En el gato las 8 líneas se escribían a mano. Aquí son 69, así que
// se calculan: desde cada hueco se avanza 4 pasos en cada dirección
// y, si los 4 caben dentro del tablero, eso es una línea ganadora.
export const LINEAS: number[][] = [];
for (let fila = 0; fila < FILAS; fila++) {
  for (let columna = 0; columna < COLUMNAS; columna++) {
    for (const [df, dc] of DIRECCIONES) {
      // Dónde quedaría la 4.ª ficha de esta línea
      const filaFinal = fila + df * (EN_LINEA - 1);
      const columnaFinal = columna + dc * (EN_LINEA - 1);
      const cabe =
        filaFinal < FILAS && columnaFinal >= 0 && columnaFinal < COLUMNAS;
      if (cabe) {
        LINEAS.push(
          Array.from({ length: EN_LINEA }, (_, i) =>
            posicion(fila + df * i, columna + dc * i),
          ),
        );
      }
    }
  }
}

// Revisa las 69 líneas; si alguna tiene el mismo color en sus 4 huecos,
// regresa quién ganó y cuál línea fue. Si nadie ha ganado, regresa null.
export function buscarGanador(
  tablero: Casilla[],
): { ganador: Ficha; linea: number[] } | null {
  for (const linea of LINEAS) {
    const ficha = tablero[linea[0]];
    if (ficha && linea.every((pos) => tablero[pos] === ficha)) {
      return { ganador: ficha, linea: [...linea] };
    }
  }
  return null;
}

// GRAVEDAD: la ficha cae hasta el hueco vacío más bajo de la columna.
// Se revisa de abajo (fila 5) hacia arriba (fila 0).
// Regresa la posición donde cae, o -1 si la columna ya está llena.
export function dondeCae(tablero: Casilla[], columna: number): number {
  for (let fila = FILAS - 1; fila >= 0; fila--) {
    const pos = posicion(fila, columna);
    if (tablero[pos] === null) return pos;
  }
  return -1;
}

// true si ya no queda ningún hueco vacío
export function tableroLleno(tablero: Casilla[]): boolean {
  return tablero.every((casilla) => casilla !== null);
}

// El color contrario: rojo → amarillo y amarillo → rojo
export function otra(ficha: Ficha): Ficha {
  return ficha === 'rojo' ? 'amarillo' : 'rojo';
}

// Volado: Math.random() da un número entre 0 y 1,
// la mitad de las veces es menor que 0.5 → 50 % rojo y 50 % amarillo
export function sortearInicio(): Ficha {
  return Math.random() < 0.5 ? 'rojo' : 'amarillo';
}
