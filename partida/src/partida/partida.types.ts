export type Ficha = 'rojo' | 'amarillo';

export type Casilla = Ficha | null;

export type Estado = 'eligiendo' | 'jugando' | 'terminada' | 'abandonada';

export interface Partida {
  codigo: string;
  version: number;
  estado: Estado;
  jugadores: Record<Ficha, string | null>;
  // 6 filas × 7 columnas, renglón por renglón; la fila 0 es la de arriba
  tablero: Casilla[];
  turno: Ficha | null;
  inicia: Ficha | null;
  ganador: Ficha | 'empate' | null;
  linea: number[] | null;
  ultima: number | null;
  marcador: { rojo: number; amarillo: number; empates: number };
  contraCpu: boolean;
  cpu: Ficha | null;
  actualizada: number;
}

export interface PartidaVista {
  codigo: string;
  version: number;
  estado: Estado;
  ocupados: Record<Ficha, boolean>;
  tablero: Casilla[];
  turno: Ficha | null;
  inicia: Ficha | null;
  ganador: Ficha | 'empate' | null;
  linea: number[] | null;
  ultima: number | null;
  marcador: { rojo: number; amarillo: number; empates: number };
  cpu: Ficha | null;
}

export interface Eleccion {
  jugadorId: string;
  ficha: Ficha;
  partida: PartidaVista;
}
