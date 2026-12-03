import { useRef, useState } from 'react'
import { mensajeDeError } from '../api/cliente'
import { elegirFicha, jugarColumna, pedirRevancha, salirDePartida } from '../api/partidas'
import { AVISO_CONEXION, AVISO_ERROR, BOTON, BOTON_SECUNDARIO, NOMBRE, TEXTO } from '../estilos'
import { usePartida } from '../hooks/usePartida'
import type { Ficha, Sesion } from '../types'
import ElegirFicha from './ElegirFicha'
import Juego from './Juego'

interface Props {
  sesion: Sesion
  onSesion: (sesion: Sesion | null) => void
}

export default function Partida({ sesion, onSesion }: Props) {
  const { codigo, jugadorId, ficha } = sesion
  const { partida, aplicar, sinConexion, noExiste } = usePartida(codigo)
  const [aviso, setAviso] = useState<string | null>(null)
  const enviando = useRef(false)

  async function intentar(accion: () => Promise<void>) {
    if (enviando.current) return
    enviando.current = true
    setAviso(null)
    try {
      await accion()
    } catch (e) {
      setAviso(mensajeDeError(e))
    } finally {
      enviando.current = false
    }
  }

  function elegir(nueva: Ficha) {
    void intentar(async () => {
      const eleccion = await elegirFicha(codigo, nueva)
      onSesion({ codigo, jugadorId: eleccion.jugadorId, ficha: eleccion.ficha })
      aplicar(eleccion.partida)
    })
  }

  function jugar(columna: number) {
    if (!jugadorId) return
    void intentar(async () => aplicar(await jugarColumna(codigo, jugadorId, columna)))
  }

  function revancha() {
    if (!jugadorId) return
    void intentar(async () => aplicar(await pedirRevancha(codigo, jugadorId)))
  }

  async function salir() {
    if (jugadorId) await salirDePartida(codigo, jugadorId).catch(() => undefined)
    onSesion(null)
  }

  function contenido() {
    const volver = () => onSesion(null)
    if (noExiste) {
      return <Mensaje texto="Esta partida ya no existe." onVolver={volver} />
    }
    if (!partida) return <p className="text-center text-gray-500">Cargando partida…</p>
    if (partida.estado === 'abandonada') {
      return <Mensaje texto="El otro jugador salió de la partida." onVolver={volver} />
    }
    if (partida.estado === 'eligiendo') {
      if (!ficha) return <ElegirFicha ocupados={partida.ocupados} onElegir={elegir} />
      return (
        <div className="space-y-2 rounded-lg border border-gray-300 bg-white p-4 text-center">
          <p className="text-lg">
            Elegiste <span className={`font-bold ${TEXTO[ficha]}`}>{NOMBRE[ficha]}</span>
          </p>
          <p className="text-gray-600">
            Esperando al otro jugador… pásale el código <b className="font-mono">{codigo}</b>.
          </p>
        </div>
      )
    }
    if (!ficha) {
      return <Mensaje texto="Esta partida ya tiene a sus dos jugadores." onVolver={volver} />
    }
    return <Juego partida={partida} miFicha={ficha} onJugar={jugar} onRevancha={revancha} />
  }

  return (
    <div className="w-full max-w-md space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500 uppercase">Código de la partida</p>
          <p className="font-mono text-2xl font-bold tracking-widest">{codigo}</p>
        </div>
        <button type="button" className={BOTON_SECUNDARIO} onClick={() => void salir()}>
          Salir
        </button>
      </header>

      {sinConexion && (
        <p className={AVISO_CONEXION}>Se perdió la conexión con el servidor, reintentando…</p>
      )}
      {aviso && <p className={AVISO_ERROR}>{aviso}</p>}

      {contenido()}
    </div>
  )
}

function Mensaje({ texto, onVolver }: { texto: string; onVolver: () => void }) {
  return (
    <div className="space-y-4 rounded-lg border border-gray-300 bg-white p-4 text-center">
      <p className="text-lg">{texto}</p>
      <button type="button" className={BOTON} onClick={onVolver}>
        Volver al inicio
      </button>
    </div>
  )
}
