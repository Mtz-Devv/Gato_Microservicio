// Mismos tipos que usa el microservicio, para que TypeScript nos avise
// si leemos un campo que no existe.

export type Simbolo = 'X' | 'O'
export type Casilla = Simbolo | null
export type Estado = 'eligiendo' | 'jugando' | 'terminada' | 'abandonada'

// Lo que contesta el back (PartidaVista en el microservicio)
export interface Partida {
  codigo: string
  version: number // la usamos para el long polling
  estado: Estado
  ocupados: Record<Simbolo, boolean> // qué fichas ya se tomaron
  tablero: Casilla[] // 9 casillas: 0 1 2 / 3 4 5 / 6 7 8
  turno: Simbolo | null
  inicia: Simbolo | null // quién empezó esta ronda (sorteado)
  ganador: Simbolo | 'empate' | null
  linea: number[] | null // casillas ganadoras para pintarlas de verde
  marcador: { X: number; O: number; empates: number }
}

// Respuesta de POST .../elegir
export interface Eleccion {
  jugadorId: string
  simbolo: Simbolo
  partida: Partida
}

// Lo que este navegador recuerda de "su" partida
export interface Sesion {
  codigo: string
  jugadorId?: string // solo existe después de elegir X u O
  simbolo?: Simbolo
}
