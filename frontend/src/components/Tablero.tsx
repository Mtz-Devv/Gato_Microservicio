import { COLUMNA, FICHA, FONDO, HUECO, TABLERO } from '../estilos'
import type { Casilla } from '../types'

// Medidas del tablero (las mismas que en reglas.ts del microservicio)
const FILAS = 6
const COLUMNAS = 7

interface Props {
  tablero: Casilla[] // los 42 huecos, renglón por renglón (fila 0 = arriba)
  linea: number[] | null // huecos ganadores (o null)
  ultima: number | null // hueco donde cayó la última ficha
  puedeJugar: boolean // false = todas las columnas bloqueadas
  onJugar: (columna: number) => void // se llama con la COLUMNA (0 a 6)
}

// Solo dibuja: no sabe de turnos ni de reglas. Eso lo decide quien lo usa.
// En el gato cada casilla era un botón; aquí cada COLUMNA es un botón,
// porque en Conecta 4 solo eliges la columna y la ficha cae sola.
export default function Tablero({ tablero, linea, ultima, puedeJugar, onJugar }: Props) {
  return (
    <div className={TABLERO}>
      {Array.from({ length: COLUMNAS }, (_, columna) => {
        // Una columna está llena si su hueco de hasta arriba (fila 0) ya tiene ficha
        const llena = tablero[columna] !== null
        const activa = puedeJugar && !llena
        // Se ilumina al pasar el mouse solo si se puede tirar ahí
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
              // De (fila, columna) a la posición en el arreglo de 42
              const pos = fila * COLUMNAS + columna
              const casilla = tablero[pos]
              const ganadora = linea?.includes(pos) ?? false
              // Borde verde en las 4 ganadoras y negro en la última que cayó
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
