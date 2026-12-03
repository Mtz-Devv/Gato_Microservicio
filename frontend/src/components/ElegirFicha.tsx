import { BOTON_FICHA, FONDO, NOMBRE } from '../estilos'
import type { Ficha } from '../types'

interface Props {
  ocupados: Record<Ficha, boolean> // viene del back, al día gracias al long polling
  onElegir: (ficha: Ficha) => void
}

const FICHAS: Ficha[] = ['rojo', 'amarillo']

// Los dos botones: Rojo y Amarillo (en el gato eran X y O).
// Si el otro jugador ya tomó un color, ese botón sale apagado (disabled).
// No hay que recargar: en cuanto el otro elige, el long polling trae
// ocupados = { rojo: true, ... } y React vuelve a dibujar este componente.
export default function ElegirFicha({ ocupados, onElegir }: Props) {
  return (
    <div className="space-y-4 rounded-lg border border-gray-300 bg-white p-4 text-center">
      <h2 className="text-lg font-semibold">¿Con qué color quieres jugar?</h2>
      <div className="grid grid-cols-2 gap-3">
        {FICHAS.map((ficha) => (
          <button
            key={ficha}
            type="button"
            disabled={ocupados[ficha]}
            onClick={() => onElegir(ficha)}
            className={BOTON_FICHA}
          >
            <span className={`h-12 w-12 rounded-full ${FONDO[ficha]}`} />
            <span className="font-semibold">{NOMBRE[ficha]}</span>
            <span className="text-xs text-gray-500">
              {ocupados[ficha] ? 'Ya lo eligió el otro jugador' : 'Disponible'}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
