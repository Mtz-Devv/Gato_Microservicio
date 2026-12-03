import { useCallback, useEffect, useRef, useState } from 'react'
import { esNoEncontrado } from '../api/cliente'
import { esperarCambio } from '../api/partidas'
import type { Partida } from '../types'

const PAUSA_TRAS_ERROR_MS = 2000

function pausa(ms: number) {
  return new Promise((resolver) => setTimeout(resolver, ms))
}

// Long polling: mantiene la partida al día
export function usePartida(codigo: string) {
  const [partida, setPartida] = useState<Partida | null>(null)
  const [sinConexion, setSinConexion] = useState(false)
  const [noExiste, setNoExiste] = useState(false)
  const version = useRef(0)

  // Ignora respuestas más viejas que la que ya tenemos
  const aplicar = useCallback((nueva: Partida) => {
    if (nueva.version < version.current) return
    version.current = nueva.version
    setPartida(nueva)
  }, [])

  useEffect(() => {
    const control = new AbortController()
    version.current = 0

    async function escuchar() {
      while (!control.signal.aborted) {
        try {
          const nueva = await esperarCambio(codigo, version.current, control.signal)
          aplicar(nueva)
          setSinConexion(false)
        } catch (error) {
          if (control.signal.aborted) return
          if (esNoEncontrado(error)) {
            setNoExiste(true)
            return
          }
          setSinConexion(true)
          await pausa(PAUSA_TRAS_ERROR_MS)
        }
      }
    }

    void escuchar()
    return () => control.abort()
  }, [codigo, aplicar])

  return { partida, aplicar, sinConexion, noExiste }
}
