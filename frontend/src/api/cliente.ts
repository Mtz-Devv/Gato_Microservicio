import axios from 'axios'

// ¿A dónde están las peticiones?
// Si existe VITE_API_URL en el .env se usa esa. Si no, se arma con el
// mismo host con el que abriste la página, pero en el puerto 3000:
//   abriste http://localhost:5173     → back en http://localhost:3000/api
//   abriste http://192.168.1.70:5173 → back en http://192.168.1.70:3000/api
// Así la otra computadora encuentra el back sin configurar nada.
const URL_API = import.meta.env.VITE_API_URL ?? `http://${window.location.hostname}:3000/api`

// Si una petición normal tarda más de 10 s, se da por perdida
export const api = axios.create({ baseURL: URL_API, timeout: 10_000 })

// Convierte cualquier error de axios en un texto para mostrar
export function mensajeDeError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    // Sin response = ni siquiera llegó al back (apagado, otra IP, firewall)
    if (!error.response) return 'No hay conexión con el servidor.'
    // Nest manda { message: "..." } o, si falló un DTO, { message: ["...", ...] }
    const message = (error.response.data as { message?: string | string[] } | undefined)?.message
    if (Array.isArray(message)) return message[0]
    if (message) return message
  }
  return 'Algo salió mal, intenta otra vez.'
}

// true si el back contestó 404 (la partida no existe)
export function esNoEncontrado(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404
}
