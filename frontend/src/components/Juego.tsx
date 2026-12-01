import { BOTON, COLOR } from '../estilos'
import type { Partida, Simbolo } from '../types'
import Tablero from './Tablero'

interface Props {
  partida: Partida
  miSimbolo: Simbolo // la ficha de ESTE navegador
  onJugar: (casilla: number) => void
  onRevancha: () => void
}

// El juego visto desde un jugador: marcador, mensaje, tablero y revancha
export default function Juego({ partida, miSimbolo, onJugar, onRevancha }: Props) {
  const rival: Simbolo = miSimbolo === 'X' ? 'O' : 'X'
  // Solo puedo tirar si se está jugando y el turno es mío
  const miTurno = partida.estado === 'jugando' && partida.turno === miSimbolo
  const sinJugadas = partida.tablero.every((casilla) => casilla === null)

  // El texto de arriba del tablero
  let mensaje = miTurno ? 'Es tu turno' : `Espera, le toca a ${partida.turno}`
  if (partida.ganador === 'empate') mensaje = '¡Empate!'
  else if (partida.ganador === miSimbolo) mensaje = '¡Ganaste!'
  else if (partida.ganador === rival) mensaje = 'Perdiste, ganó el otro jugador'

  return (
    <div className="space-y-4">
      {/* Marcador: tú, empates y rival */}
      <div className="grid grid-cols-3 gap-2 text-center text-sm">
        <div className="rounded-xl bg-slate-900 py-2">
          <p className="text-slate-400">
            Tú (<span className={COLOR[miSimbolo]}>{miSimbolo}</span>)
          </p>
          <p className="text-2xl font-bold">{partida.marcador[miSimbolo]}</p>
        </div>
        <div className="rounded-xl bg-slate-900 py-2">
          <p className="text-slate-400">Empates</p>
          <p className="text-2xl font-bold">{partida.marcador.empates}</p>
        </div>
        <div className="rounded-xl bg-slate-900 py-2">
          <p className="text-slate-400">
            Rival (<span className={COLOR[rival]}>{rival}</span>)
          </p>
          <p className="text-2xl font-bold">{partida.marcador[rival]}</p>
        </div>
      </div>

      <div className="text-center">
        <p className="text-xl font-semibold">{mensaje}</p>
        {/* Mientras nadie ha tirado, se avisa quién ganó el sorteo */}
        {partida.estado === 'jugando' && sinJugadas && (
          <p className="mt-1 text-sm text-slate-400">
            Se sorteó al azar quién empieza: le tocó a{' '}
            <span className={COLOR[partida.inicia ?? 'X']}>{partida.inicia}</span>
          </p>
        )}
      </div>

      <Tablero
        tablero={partida.tablero}
        linea={partida.linea}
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
