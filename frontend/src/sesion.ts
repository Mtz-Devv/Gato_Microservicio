import type { Sesion } from './types'

const CLAVE = 'gato.sesion'

// Se guarda en sessionStorage (y no en localStorage) porque cada
// PESTAÑA tiene el suyo. Así:
// • si recargas la página (F5) sigues en tu partida, y
// • puedes probar con dos pestañas en la misma computadora
//   como si fueran dos jugadores distintos.

export function leerSesion(): Sesion | null {
  try {
    const texto = sessionStorage.getItem(CLAVE)
    return texto ? (JSON.parse(texto) as Sesion) : null
  } catch {
    return null // si el texto guardado está roto, como si no hubiera nada
  }
}

// Guarda la sesión, o la borra si le pasamos null
export function guardarSesion(sesion: Sesion | null) {
  if (sesion) sessionStorage.setItem(CLAVE, JSON.stringify(sesion))
  else sessionStorage.removeItem(CLAVE)
}
