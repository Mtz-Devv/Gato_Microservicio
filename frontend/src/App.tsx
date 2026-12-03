import { useState } from 'react'
import Inicio from './components/Inicio'
import Partida from './components/Partida'
import { guardarSesion, leerSesion } from './sesion'
import type { Sesion } from './types'

export default function App() {
  const [sesion, setSesion] = useState<Sesion | null>(leerSesion)

  function cambiarSesion(nueva: Sesion | null) {
    guardarSesion(nueva)
    setSesion(nueva)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4 text-gray-800">
      {sesion ? (
        <Partida key={sesion.codigo} sesion={sesion} onSesion={cambiarSesion} />
      ) : (
        <Inicio onEntrar={(codigo) => cambiarSesion({ codigo })} />
      )}
    </main>
  )
}
