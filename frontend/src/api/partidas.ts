import type { Eleccion, Ficha, Partida } from '../types'
import { api } from './cliente'

export async function crearPartida(cpu = false) {
  const { data } = await api.post<Partida>('/partidas', { cpu })
  return data
}

export async function verPartida(codigo: string) {
  const { data } = await api.get<Partida>(`/partidas/${codigo}`)
  return data
}

export async function esperarCambio(codigo: string, version: number, signal: AbortSignal) {
  const { data } = await api.get<Partida>(`/partidas/${codigo}/esperar`, {
    params: { version },
    timeout: 35_000,
    signal,
  })
  return data
}

export async function elegirFicha(codigo: string, ficha: Ficha) {
  const { data } = await api.post<Eleccion>(`/partidas/${codigo}/elegir`, { ficha })
  return data
}

export async function jugarColumna(codigo: string, jugadorId: string, columna: number) {
  const { data } = await api.post<Partida>(`/partidas/${codigo}/jugar`, { jugadorId, columna })
  return data
}

export async function pedirRevancha(codigo: string, jugadorId: string) {
  const { data } = await api.post<Partida>(`/partidas/${codigo}/revancha`, { jugadorId })
  return data
}

export async function salirDePartida(codigo: string, jugadorId: string) {
  await api.post(`/partidas/${codigo}/salir`, { jugadorId })
}
