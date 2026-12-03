export type Ficha = 'rojo' | 'amarillo'
export type Casilla = Ficha | null
export type Estado = 'eligiendo' | 'jugando' | 'terminada' | 'abandonada'

export interface Partida {
  codigo: string
  version: number
  estado: Estado
  ocupados: Record<Ficha, boolean>
  tablero: Casilla[]
  turno: Ficha | null
  inicia: Ficha | null
  ganador: Ficha | 'empate' | null
  linea: number[] | null
  ultima: number | null
  marcador: { rojo: number; amarillo: number; empates: number }
  cpu: Ficha | null
}

export interface Eleccion {
  jugadorId: string
  ficha: Ficha
  partida: Partida
}

export interface Sesion {
  codigo: string
  jugadorId?: string
  ficha?: Ficha
}
