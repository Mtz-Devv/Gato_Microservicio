import type { Ficha } from './types'

export const FONDO: Record<Ficha, string> = {
  rojo: 'bg-red-500',
  amarillo: 'bg-yellow-400',
}

export const TEXTO: Record<Ficha, string> = {
  rojo: 'text-red-600',
  amarillo: 'text-yellow-600',
}

export const NOMBRE: Record<Ficha, string> = {
  rojo: 'Rojo',
  amarillo: 'Amarillo',
}

export const BOTON = [
  'w-full rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700',
  'disabled:cursor-not-allowed disabled:opacity-50',
].join(' ')

export const BOTON_CONTORNO = [
  'w-full rounded border-2 border-blue-600 bg-white px-4 py-2 font-semibold text-blue-700',
  'hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50',
].join(' ')

export const BOTON_SECUNDARIO =
  'rounded border border-gray-400 bg-white px-3 py-1 text-sm hover:bg-gray-100'

export const BOTON_FICHA = [
  'flex flex-col items-center gap-2 rounded-lg border-2 border-gray-300 bg-white py-4',
  'hover:border-blue-500',
  'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-gray-300',
].join(' ')

export const TABLERO = 'grid grid-cols-7 gap-2 rounded-lg bg-blue-600 p-2'

export const COLUMNA = 'flex flex-col gap-2 rounded p-0.5'

export const HUECO = 'block aspect-square rounded-full bg-white'

export const FICHA = 'block h-full w-full rounded-full'

export const CAJA_CODIGO = [
  'w-full rounded border border-gray-400 px-3 py-2 text-center font-mono text-xl',
  'tracking-widest uppercase',
].join(' ')

export const AVISO_ERROR = 'rounded border border-red-300 bg-red-100 px-3 py-2 text-sm text-red-700'
export const AVISO_CONEXION =
  'rounded border border-yellow-300 bg-yellow-100 px-3 py-2 text-sm text-yellow-800'
