import type { Simbolo } from './types'

// Clases de Tailwind que se repiten o que son muy largas.
// Van escritas completas (no armadas con pedazos de palabras)
// para que Tailwind las encuentre al revisar el código.

// Color de cada ficha: X azul, O rosa
export const COLOR: Record<Simbolo, string> = {
  X: 'text-sky-400',
  O: 'text-rose-400',
}

// Botón morado principal
export const BOTON = [
  'w-full rounded-xl bg-indigo-500 px-4 py-3 font-semibold text-white transition',
  'hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-50',
].join(' ')

// Botón chico con borde (Salir)
export const BOTON_SECUNDARIO = [
  'rounded-lg border border-slate-700 px-3 py-1.5 text-sm text-slate-300 transition',
  'hover:bg-slate-800',
].join(' ')

// Los botones grandes de X y O (se ven apagados cuando están disabled)
export const BOTON_FICHA = [
  'flex flex-col items-center gap-2 rounded-2xl border-2 border-slate-700 bg-slate-950 py-6',
  'transition hover:border-indigo-400',
  'disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-slate-700',
].join(' ')

// Cada casilla del tablero (cuadrada, con la ficha al centro)
export const CASILLA =
  'flex aspect-square items-center justify-center rounded-xl text-6xl font-black transition'

// La caja donde se escribe el código de 4 letras
export const CAJA_CODIGO = [
  'w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center font-mono',
  'text-2xl tracking-[0.4em] uppercase outline-none focus:border-indigo-400',
].join(' ')

// Avisos: rojo para errores y ámbar para "sin conexión"
export const AVISO_ERROR = 'rounded-lg bg-rose-500/15 px-3 py-2 text-sm text-rose-300'
export const AVISO_CONEXION = 'rounded-lg bg-amber-500/15 px-3 py-2 text-sm text-amber-300'
