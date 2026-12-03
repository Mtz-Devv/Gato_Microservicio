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
  onSesion: (sesion: Sesion | null) => void // null = volver al inicio
}

// Decide qué se ve según el estado de la partida y hace las peticiones
export default function Partida({ sesion, onSesion }: Props) {
  const { codigo, jugadorId, ficha } = sesion
  // Aquí arranca el long polling: "partida" se actualiza sola
  const { partida, aplicar, sinConexion, noExiste } = usePartida(codigo)
  const [aviso, setAviso] = useState<string | null>(null)
  // Evita mandar dos acciones a la vez (por ejemplo, doble clic)
  const enviando = useRef(false)

  // Ejecuta una acción y, si el back contesta error, lo muestra
  async function intentar(accion: () => Promise<void>) {
    if (enviando.current) return
    enviando.current = true
    setAviso(null)
    try {
      await accion()
    } catch (e) {
      setAviso(mensajeDeError(e)) // ej. "El rojo ya lo eligió el otro jugador."
    } finally {
      enviando.current = false
    }
  }

  function elegir(nueva: Ficha) {
    void intentar(async () => {
      const eleccion = await elegirFicha(codigo, nueva)
      // Guardamos el jugadorId secreto: lo necesitamos para jugar
      onSesion({ codigo, jugadorId: eleccion.jugadorId, ficha: eleccion.ficha })
      // Mostramos la respuesta de una vez, sin esperar al long polling
      aplicar(eleccion.partida)
    })
  }

  // Ahora se manda la columna; el back decide en qué hueco cae
  function jugar(columna: number) {
    if (!jugadorId) return
    void intentar(async () => aplicar(await jugarColumna(codigo, jugadorId, columna)))
  }

  function revancha() {
    if (!jugadorId) return
    void intentar(async () => aplicar(await pedirRevancha(codigo, jugadorId)))
  }

  async function salir() {
    // Si falla (ej. el back está apagado) igual nos salimos
    if (jugadorId) await salirDePartida(codigo, jugadorId).catch(() => undefined)
    onSesion(null)
  }

  // Lo que va debajo del encabezado, según el caso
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
      // Aún no elijo: botones Rojo / Amarillo
      if (!ficha) return <ElegirFicha ocupados={partida.ocupados} onElegir={elegir} />
      // Ya elegí: a esperar al otro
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
    // Ya empezó y yo no elegí: soy un tercero que llegó tarde
    if (!ficha) {
      return <Mensaje texto="Esta partida ya tiene a sus dos jugadores." onVolver={volver} />
    }
    return <Juego partida={partida} miFicha={ficha} onJugar={jugar} onRevancha={revancha} />
  }

  return (
    // max-w-md (antes max-w-sm): el tablero de 7 columnas necesita más ancho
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

// Tarjeta con un texto y el botón "Volver al inicio"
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
