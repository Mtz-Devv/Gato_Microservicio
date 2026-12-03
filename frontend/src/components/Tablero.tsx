import { COLUMNA, FICHA, FONDO, HUECO, TABLERO } from '../estilos'
import type { Casilla } from '../types'

const FILAS = 6
const COLUMNAS = 7

interface Props {
  tablero: Casilla[]
  linea: number[] | null
  ultima: number | null
  puedeJugar: boolean
  onJugar: (columna: number) => void
}

export default function Tablero({ tablero, linea, ultima, puedeJugar, onJugar }: Props) {
  return (
    <div className={TABLERO}>
      {Array.from({ length: COLUMNAS }, (_, columna) => {
        const llena = tablero[columna] !== null
        const activa = puedeJugar && !llena
        const cursor = activa ? 'cursor-pointer hover:bg-blue-500' : 'cursor-default'
        return (
          <button
            key={columna}
            type="button"
            aria-label={`Columna ${columna + 1}`}
            disabled={!activa}
            onClick={() => onJugar(columna)}
            className={`${COLUMNA} ${cursor}`}
          >
            {Array.from({ length: FILAS }, (_, fila) => {
              const pos = fila * COLUMNAS + columna
              const casilla = tablero[pos]
              const ganadora = linea?.includes(pos) ?? false
              let borde = ''
              if (ganadora) borde = 'ring-4 ring-green-500'
              else if (pos === ultima) borde = 'ring-2 ring-gray-800'
              return (
                <span key={fila} className={HUECO}>
                  {casilla && <span className={`${FICHA} ${FONDO[casilla]} ${borde}`} />}
                </span>
              )
            })}
          </button>
        )
      })}
    </div>
  )
}
