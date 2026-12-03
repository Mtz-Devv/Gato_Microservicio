import type { Ficha } from './types'

// Clases de Tailwind que se repiten o que son muy largas.
// Van escritas completas (no armadas con pedazos de palabras)
// para que Tailwind las encuentre al revisar el código.

// Relleno de cada ficha: rojo y amarillo (en el gato era el color de la letra)
export const FONDO: Record<Ficha, string> = {
  rojo: 'bg-red-500',
  amarillo: 'bg-yellow-400',
}

// Color del texto cuando se escribe el nombre del color
export const TEXTO: Record<Ficha, string> = {
  rojo: 'text-red-600',
  amarillo: 'text-yellow-600',
}

// Cómo se muestra el nombre de cada color en pantalla
export const NOMBRE: Record<Ficha, string> = {
  rojo: 'Rojo',
  amarillo: 'Amarillo',
}

// Botón azul principal
export const BOTON = [
  'w-full rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700',
  'disabled:cursor-not-allowed disabled:opacity-50',
].join(' ')

// NUEVO: botón blanco con borde azul (Jugar contra la CPU)
export const BOTON_CONTORNO = [
  'w-full rounded border-2 border-blue-600 bg-white px-4 py-2 font-semibold text-blue-700',
  'hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50',
].join(' ')

// Botón chico con borde (Salir)
export const BOTON_SECUNDARIO =
  'rounded border border-gray-400 bg-white px-3 py-1 text-sm hover:bg-gray-100'

// Los botones de Rojo y Amarillo (se ven apagados cuando están disabled)
export const BOTON_FICHA = [
  'flex flex-col items-center gap-2 rounded-lg border-2 border-gray-300 bg-white py-4',
  'hover:border-blue-500',
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-300',
].join(' ')

// El tablero azul de 7 columnas
export const TABLERO = 'grid grid-cols-7 gap-2 rounded-lg bg-blue-600 p-2'

// Cada columna es un botón con 6 huecos, uno debajo del otro
export const COLUMNA = 'flex flex-col gap-2 rounded p-0.5'

// Un hueco del tablero (un círculo blanco)
export const HUECO = 'block aspect-square rounded-full bg-white'

// La ficha que llena un hueco
export const FICHA = 'block h-full w-full rounded-full'

// La caja donde se escribe el código de 4 letras
export const CAJA_CODIGO = [
  'w-full rounded border border-gray-400 px-3 py-2 text-center font-mono text-xl',
  'tracking-widest uppercase',
].join(' ')

// Avisos: rojo para errores y amarillo para "sin conexión"
export const AVISO_ERROR = 'rounded border border-red-300 bg-red-100 px-3 py-2 text-sm text-red-700'
export const AVISO_CONEXION =
  'rounded border border-yellow-300 bg-yellow-100 px-3 py-2 text-sm text-yellow-800'
