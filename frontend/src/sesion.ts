import type { Sesion } from './types'

const CLAVE = 'gato.sesion'

// sessionStorage: cada pestaña es un jugador distinto
export function leerSesion(): Sesion | null {
  try {
    const texto = sessionStorage.getItem(CLAVE)
    return texto ? (JSON.parse(texto) as Sesion) : null
  } catch {
    return null
  }
}

export function guardarSesion(sesion: Sesion | null) {
  if (sesion) sessionStorage.setItem(CLAVE, JSON.stringify(sesion))
  else sessionStorage.removeItem(CLAVE)
}
