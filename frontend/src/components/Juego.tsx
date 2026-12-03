import { BOTON, FONDO, NOMBRE, TEXTO } from '../estilos'
import type { Ficha, Partida } from '../types'
import Tablero from './Tablero'

interface Props {
  partida: Partida
  miFicha: Ficha // el color de ESTE navegador
  onJugar: (columna: number) => void
  onRevancha: () => void
}

// Circulito de color para el marcador
function Punto({ ficha }: { ficha: Ficha }) {
  return <span className={`inline-block h-3 w-3 rounded-full ${FONDO[ficha]}`} />
}

// El juego visto desde un jugador: marcador, mensaje, tablero y revancha
export default function Juego({ partida, miFicha, onJugar, onRevancha }: Props) {
  const rival: Ficha = miFicha === 'rojo' ? 'amarillo' : 'rojo'
  // NUEVO: ¿el rival es la CPU? (el back dice qué color tiene la CPU)
  const contraCpu = partida.cpu === rival
  // Solo puedo tirar si se está jugando y el turno es mío
  const miTurno = partida.estado === 'jugando' && partida.turno === miFicha
  const sinJugadas = partida.tablero.every((casilla) => casilla === null)

  // El texto de arriba del tablero
  let mensaje = 'Es tu turno: elige una columna'
  if (!miTurno && contraCpu) mensaje = 'La CPU está pensando…'
  else if (!miTurno) mensaje = `Espera, le toca a ${partida.turno ? NOMBRE[partida.turno] : ''}`
  if (partida.ganador === 'empate') mensaje = '¡Empate! Se llenó el tablero'
  else if (partida.ganador === miFicha) mensaje = '¡Ganaste! Hiciste 4 en línea'
  else if (partida.ganador === rival) {
    mensaje = contraCpu ? 'Perdiste, ganó la CPU' : 'Perdiste, ganó el otro jugador'
  }

  return (
    <div className="space-y-4">
      {/* Marcador: tú, empates y rival */}
      <div className="grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded border border-gray-300 bg-white py-2">
          <p className="flex items-center justify-center gap-1.5 text-gray-500">
            <Punto ficha={miFicha} /> Tú
          </p>
          <p className="text-2xl font-bold">{partida.marcador[miFicha]}</p>
        </div>
        <div className="rounded border border-gray-300 bg-white py-2">
          <p className="text-gray-500">Empates</p>
          <p className="text-2xl font-bold">{partida.marcador.empates}</p>
        </div>
        <div className="rounded border border-gray-300 bg-white py-2">
          <p className="flex items-center justify-center gap-1.5 text-gray-500">
            <Punto ficha={rival} /> {contraCpu ? 'CPU' : 'Rival'}
          </p>
          <p className="text-2xl font-bold">{partida.marcador[rival]}</p>
        </div>
      </div>

      <div className="text-center">
        <p className="text-lg font-semibold">{mensaje}</p>
        {/* Mientras nadie ha tirado, se avisa quién ganó el sorteo */}
        {partida.estado === 'jugando' && sinJugadas && partida.inicia && (
          <p className="mt-1 text-sm text-gray-500">
            Se sorteó al azar quién empieza: le tocó a{' '}
            <span className={TEXTO[partida.inicia]}>{NOMBRE[partida.inicia]}</span>
          </p>
        )}
      </div>

      <Tablero
        tablero={partida.tablero}
        linea={partida.linea}
        ultima={partida.ultima}
        puedeJugar={miTurno}
        onJugar={onJugar}
      />

      {/* Cualquiera de los dos puede pedir revancha al terminar */}
      {partida.estado === 'terminada' && (
        <button type="button" className={BOTON} onClick={onRevancha}>
          Revancha
        </button>
      )}
    </div>
  )
}
