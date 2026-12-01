import { useCallback, useEffect, useRef, useState } from 'react'
import { esNoEncontrado } from '../api/cliente'
import { esperarCambio } from '../api/partidas'
import type { Partida } from '../types'

// Si se cae la conexión, cuánto esperar antes de volver a intentar
const PAUSA_TRAS_ERROR_MS = 2000

function pausa(ms: number) {
  return new Promise((resolver) => setTimeout(resolver, ms))
}

// Hook del LONG POLLING: mantiene "partida" siempre al día.
export function usePartida(codigo: string) {
  const [partida, setPartida] = useState<Partida | null>(null)
  const [sinConexion, setSinConexion] = useState(false)
  const [noExiste, setNoExiste] = useState(false)
  // La última versión que tenemos. Es useRef y no useState porque
  // cambiarla no tiene que volver a dibujar la pantalla.
  const version = useRef(0)

  // Pone una partida en pantalla, pero nunca una más vieja que la que
  // ya tenemos (las respuestas pueden llegar en desorden).
  // La usan el ciclo de abajo y también los botones (elegir, jugar...)
  const aplicar = useCallback((nueva: Partida) => {
    if (nueva.version < version.current) return
    version.current = nueva.version
    setPartida(nueva)
  }, [])

  useEffect(() => {
    // Con el AbortController cancelamos la petición pendiente
    // cuando el componente se quita de la pantalla
    const control = new AbortController()
    // La versión 0 nunca existe (las partidas empiezan en 1), así que
    // la primera petición contesta al instante con la partida completa
    version.current = 0

    async function escuchar() {
      // El ciclo: preguntar → recibir → volver a preguntar, para siempre
      while (!control.signal.aborted) {
        try {
          // Se queda "colgada" hasta que haya un cambio (o 25 s)
          const nueva = await esperarCambio(codigo, version.current, control.signal)
          aplicar(nueva)
          setSinConexion(false)
        } catch (error) {
          if (control.signal.aborted) return // nos fuimos de la pantalla
          if (esNoEncontrado(error)) {
            setNoExiste(true) // 404: la partida ya no existe, dejamos de preguntar
            return
          }
          // Otro error (back apagado, sin red...): avisamos y reintentamos
          setSinConexion(true)
          await pausa(PAUSA_TRAS_ERROR_MS)
        }
      }
    }

    void escuchar()
    // Limpieza: se ejecuta al salir de la partida o al cambiar de código
    return () => control.abort()
  }, [codigo, aplicar])

  return { partida, aplicar, sinConexion, noExiste }
}
