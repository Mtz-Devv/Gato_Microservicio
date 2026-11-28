// Las dos fichas del juego
export type Simbolo = 'X' | 'O';

// Una casilla del tablero: tiene una ficha o está vacía (null)
export type Casilla = Simbolo | null;

// eligiendo → los jugadores están escogiendo X u O
// jugando → ya están los dos y se está jugando
// terminada → alguien ganó o fue empate (se puede pedir revancha)
// abandonada → uno de los dos salió a media partida
export type Estado = 'eligiendo' | 'jugando' | 'terminada' | 'abandonada';

// Así se guarda una partida DENTRO del microservicio
export interface Partida {
  codigo: string; // 4 letras, por ejemplo "KQMT"
  version: number; // sube +1 con cada cambio (la usa el long polling)
  estado: Estado;
  jugadores: Record<Simbolo, string | null>; // jugadorId secreto de cada ficha
  tablero: Casilla[]; // 9 casillas: 0 1 2 / 3 4 5 / 6 7 8
  turno: Simbolo | null; // a quién le toca (null si no se está jugando)
  inicia: Simbolo | null; // quién empezó esta ronda (sorteado)
  ganador: Simbolo | 'empate' | null;
  linea: number[] | null; // las 3 casillas ganadoras, para pintarlas
  marcador: { X: number; O: number; empates: number };
  actualizada: number; // última vez que cambió (para borrar partidas viejas)
}

// Lo que SÍ se le manda al front: igual que Partida, pero sin los
// jugadorId (son secretos) y con "ocupados" para saber qué ficha ya se tomó
export interface PartidaVista {
  codigo: string;
  version: number;
  estado: Estado;
  ocupados: Record<Simbolo, boolean>;
  tablero: Casilla[];
  turno: Simbolo | null;
  inicia: Simbolo | null;
  ganador: Simbolo | 'empate' | null;
  linea: number[] | null;
  marcador: { X: number; O: number; empates: number };
}

// Respuesta al elegir ficha: el jugadorId solo se lo damos a quien eligió
export interface Eleccion {
  jugadorId: string;
  simbolo: Simbolo;
  partida: PartidaVista;
}
