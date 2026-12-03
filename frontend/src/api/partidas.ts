import type { Eleccion, Ficha, Partida } from '../types'
import { api } from './cliente'

// Una función por cada ruta del back. Todas regresan solo "data",
// que es el JSON de la respuesta.

// POST /api/partidas
// Cambió: con cpu = true se manda { cpu: true } y la partida es contra la CPU
export async function crearPartida(cpu = false) {
  const { data } = await api.post<Partida>('/partidas', { cpu })
  return data
}

// GET /api/partidas/ABCD (la usamos para revisar que el código exista)
export async function verPartida(codigo: string) {
  const { data } = await api.get<Partida>(`/partidas/${codigo}`)
  return data
}

// GET /api/partidas/ABCD/esperar?version=7  ← LONG POLLING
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
// Cambió: se manda { ficha: 'rojo' } en vez de { simbolo: 'X' }
export async function elegirFicha(codigo: string, ficha: Ficha) {
  const { data } = await api.post<Eleccion>(`/partidas/${codigo}/elegir`, { ficha })
  return data
}

// POST /api/partidas/ABCD/jugar
// Cambió: se manda la COLUMNA (0 a 6); el back decide en qué fila cae
export async function jugarColumna(codigo: string, jugadorId: string, columna: number) {
  const { data } = await api.post<Partida>(`/partidas/${codigo}/jugar`, { jugadorId, columna })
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
