import { BOTON_FICHA, COLOR } from '../estilos'
import type { Simbolo } from '../types'

interface Props {
  ocupados: Record<Simbolo, boolean> // viene del back, al día gracias al long polling
  onElegir: (simbolo: Simbolo) => void
}

const SIMBOLOS: Simbolo[] = ['X', 'O']

// Los dos botones grandes: X y O.
// Si el otro jugador ya tomó una ficha, ese botón sale apagado (disabled).
// No hay que recargar: en cuanto el otro elige, el long polling trae
// ocupados = { X: true, ... } y React vuelve a dibujar este componente.
export default function ElegirSimbolo({ ocupados, onElegir }: Props) {
  return (
    <div className="space-y-6 rounded-2xl bg-slate-900 p-6 text-center">
      <h2 className="text-xl font-semibold">¿Qué quieres ser?</h2>
      <div className="grid grid-cols-2 gap-4">
        {SIMBOLOS.map((simbolo) => (
          <button
            key={simbolo}
            type="button"
            disabled={ocupados[simbolo]}
            onClick={() => onElegir(simbolo)}
            className={BOTON_FICHA}
          >
            <span className={`text-7xl font-black ${COLOR[simbolo]}`}>{simbolo}</span>
            <span className="text-xs text-slate-400">
              {ocupados[simbolo] ? 'Ya la eligió el otro jugador' : 'Disponible'}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
