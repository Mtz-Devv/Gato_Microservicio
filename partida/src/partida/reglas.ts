import type { Casilla, Ficha } from './partida.types.js';

export const FILAS = 6;
export const COLUMNAS = 7;
const EN_LINEA = 4;

export function posicion(fila: number, columna: number): number {
  return fila * COLUMNAS + columna;
}

export function tableroVacio(): Casilla[] {
  return Array(FILAS * COLUMNAS).fill(null);
}

const DIRECCIONES = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1],
];

// Todas las líneas posibles de 4 (69 en total)
export const LINEAS: number[][] = [];
for (let fila = 0; fila < FILAS; fila++) {
  for (let columna = 0; columna < COLUMNAS; columna++) {
    for (const [df, dc] of DIRECCIONES) {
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

// Hueco más bajo libre de la columna, o -1 si está llena
export function dondeCae(tablero: Casilla[], columna: number): number {
  for (let fila = FILAS - 1; fila >= 0; fila--) {
    const pos = posicion(fila, columna);
    if (tablero[pos] === null) return pos;
  }
  return -1;
}

export function tableroLleno(tablero: Casilla[]): boolean {
  return tablero.every((casilla) => casilla !== null);
}

export function otra(ficha: Ficha): Ficha {
  return ficha === 'rojo' ? 'amarillo' : 'rojo';
}

export function sortearInicio(): Ficha {
  return Math.random() < 0.5 ? 'rojo' : 'amarillo';
}
