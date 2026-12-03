// Los dos colores del juego (en el gato eran 'X' | 'O')
export type Ficha = 'rojo' | 'amarillo';

// Un hueco del tablero: tiene una ficha o está vacío (null)
export type Casilla = Ficha | null;

// eligiendo  → los jugadores están escogiendo su color
// jugando    → ya están los dos y se está jugando
// terminada  → alguien ganó o fue empate (se puede pedir revancha)
// abandonada → uno de los dos salió a media partida
export type Estado = 'eligiendo' | 'jugando' | 'terminada' | 'abandonada';

// Así se guarda una partida DENTRO del microservicio
export interface Partida {
  codigo: string; // 4 letras, por ejemplo "KQMT"
  version: number; // sube +1 con cada cambio (la usa el long polling)
  estado: Estado;
  jugadores: Record<Ficha, string | null>; // jugadorId secreto de cada color
  // 42 huecos = 6 filas × 7 columnas, guardados renglón por renglón.
  // La fila 0 es la de ARRIBA y la fila 5 es el fondo:
  //    0  1  2  3  4  5  6   ← fila 0
  //    7  8  9 10 11 12 13   ← fila 1
  //   ...
  //   35 36 37 38 39 40 41   ← fila 5
  tablero: Casilla[];
  turno: Ficha | null; // a quién le toca (null si no se está jugando)
  inicia: Ficha | null; // quién empezó esta ronda (sorteado)
  ganador: Ficha | 'empate' | null;
  linea: number[] | null; // los 4 huecos ganadores, para pintarlos
  ultima: number | null; // NUEVO: hueco donde cayó la última ficha
  marcador: { rojo: number; amarillo: number; empates: number };
  contraCpu: boolean; // NUEVO: true si se juega contra la CPU
  cpu: Ficha | null; // NUEVO: el color de la CPU (cuando el jugador ya eligió)
  actualizada: number; // última vez que cambió (para borrar partidas viejas)
}

// Lo que SÍ se le manda al front: igual que Partida, pero sin los
// jugadorId (son secretos) y con "ocupados" para saber qué color ya se tomó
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
  cpu: Ficha | null; // el front lo usa para escribir "CPU" en vez de "Rival"
}

// Respuesta al elegir color: el jugadorId solo se lo damos a quien eligió
export interface Eleccion {
  jugadorId: string;
  ficha: Ficha;
  partida: PartidaVista;
}
