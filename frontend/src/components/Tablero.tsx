import { CASILLA, COLOR } from '../estilos'
import type { Casilla } from '../types'

interface Props {
  tablero: Casilla[] // las 9 casillas
  linea: number[] | null // casillas ganadoras (o null)
  puedeJugar: boolean // false = todas las casillas bloqueadas
  onJugar: (casilla: number) => void // se llama con el número de casilla (0 a 8)
}

// Solo dibuja: no sabe de turnos ni de reglas. Eso lo decide quien lo usa.
export default function Tablero({ tablero, linea, puedeJugar, onJugar }: Props) {
  return (
    // grid-cols-3 → 3 columnas; las 9 casillas se acomodan en 3 renglones
    <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-800 p-2">
      {tablero.map((casilla, i) => {
        const libre = casilla === null
        const ganadora = linea?.includes(i) ?? false
        // Verde si es parte de la línea ganadora
        const fondo = ganadora ? 'bg-emerald-500/25 ring-2 ring-emerald-400' : 'bg-slate-900'
        // La manita y el hover solo si se puede tirar ahí
        const cursor = puedeJugar && libre ? 'cursor-pointer hover:bg-slate-700' : 'cursor-default'
        return (
          <button
            key={i}
            type="button"
            aria-label={`Casilla ${i + 1}`}
            // Bloqueada si no te toca o si ya tiene ficha
            disabled={!puedeJugar || !libre}
            onClick={() => onJugar(i)}
            className={`${CASILLA} ${fondo} ${cursor}`}
          >
            {casilla && <span className={COLOR[casilla]}>{casilla}</span>}
          </button>
        )
      })}
    </div>
  )
}
