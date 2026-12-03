// Mismos tipos que usa el microservicio, para que TypeScript nos avise
// si leemos un campo que no existe.

export type Ficha = 'rojo' | 'amarillo' // en el gato: 'X' | 'O'
export type Casilla = Ficha | null
export type Estado = 'eligiendo' | 'jugando' | 'terminada' | 'abandonada'

// Lo que contesta el back (PartidaVista en el microservicio)
export interface Partida {
  codigo: string
  version: number // la usamos para el long polling
  estado: Estado
  ocupados: Record<Ficha, boolean> // qué colores ya se tomaron
  tablero: Casilla[] // 42 huecos (6 filas × 7 columnas), la fila 0 es la de arriba
  turno: Ficha | null
  inicia: Ficha | null // quién empezó esta ronda (sorteado)
  ganador: Ficha | 'empate' | null
  linea: number[] | null // los 4 huecos ganadores para resaltarlos
  ultima: number | null // NUEVO: hueco donde cayó la última ficha (para marcarla)
  marcador: { rojo: number; amarillo: number; empates: number }
  cpu: Ficha | null // NUEVO: el color de la CPU (null si juegan 2 personas)
}

// Respuesta de POST .../elegir
export interface Eleccion {
  jugadorId: string
  ficha: Ficha
  partida: Partida
}

// Lo que este navegador recuerda de "su" partida
export interface Sesion {
  codigo: string
  jugadorId?: string // solo existe después de elegir color
  ficha?: Ficha
}
