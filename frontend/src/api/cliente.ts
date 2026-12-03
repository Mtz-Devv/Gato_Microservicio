import axios from 'axios'

// Por defecto, el back está en el mismo host que el front, puerto 3000
const URL_API = import.meta.env.VITE_API_URL ?? `http://${window.location.hostname}:3000/api`

export const api = axios.create({ baseURL: URL_API, timeout: 10_000 })

export function mensajeDeError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) return 'No hay conexión con el servidor.'
    const message = (error.response.data as { message?: string | string[] } | undefined)?.message
    if (Array.isArray(message)) return message[0]
    if (message) return message
  }
  return 'Algo salió mal, intenta otra vez.'
}

export function esNoEncontrado(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404
}
