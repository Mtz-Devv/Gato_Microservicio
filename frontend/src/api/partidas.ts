import type { Eleccion, Partida, Simbolo } from '../types'
import { api } from './cliente'

// Una función por cada ruta del back. Todas regresan solo "data",
// que es el JSON de la respuesta.

// POST /api/partidas
export async function crearPartida() {
  const { data } = await api.post<Partida>('/partidas')
  return data
}

// GET /api/partidas/ABCD (la usamos para revisar que el código exista)
export async function verPartida(codigo: string) {
  const { data } = await api.get<Partida>(`/partidas/${codigo}`)
  return data
}

// GET /api/partidas/ABCD/esperar?version=7 ← LONG POLLING
// timeout de 35 s: el back puede tardar hasta 25 s en contestar a
// propósito, así que aquí hay que esperar más que eso.
// signal: permite cancelar la petición cuando salimos de la pantalla.
export async function esperarCambio(codigo: string, version: number, signal: AbortSignal) {
  const { data } = await api.get<Partida>(`/partidas/${codigo}/esperar`, {
    params: { version },
    timeout: 35_000,
    signal,
  })
  return data
}

// POST /api/partidas/ABCD/elegir → regresa nuestro jugadorId secreto
export async function elegirSimbolo(codigo: string, simbolo: Simbolo) {
  const { data } = await api.post<Eleccion>(`/partidas/${codigo}/elegir`, { simbolo })
  return data
}

// POST /api/partidas/ABCD/jugar
export async function jugarCasilla(codigo: string, jugadorId: string, casilla: number) {
  const { data } = await api.post<Partida>(`/partidas/${codigo}/jugar`, { jugadorId, casilla })
  return data
}

// POST /api/partidas/ABCD/revancha
export async function pedirRevancha(codigo: string, jugadorId: string) {
  const { data } = await api.post<Partida>(`/partidas/${codigo}/revancha`, { jugadorId })
  return data
}

// POST /api/partidas/ABCD/salir
export async function salirDePartida(codigo: string, jugadorId: string) {
  await api.post(`/partidas/${codigo}/salir`, { jugadorId })
}
