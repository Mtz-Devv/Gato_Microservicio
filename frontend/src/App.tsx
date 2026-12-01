import { useState } from 'react'
import Inicio from './components/Inicio'
import Partida from './components/Partida'
import { guardarSesion, leerSesion } from './sesion'
import type { Sesion } from './types'

export default function App() {
  // Al abrir (o recargar) la página se lee la sesión guardada
  const [sesion, setSesion] = useState<Sesion | null>(leerSesion)

  // Cambia la sesión en pantalla y en sessionStorage al mismo tiempo
  function cambiarSesion(nueva: Sesion | null) {
    guardarSesion(nueva)
    setSesion(nueva)
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-4 text-slate-100">
      {/* Sin sesión → Inicio. Con sesión → la partida de ese código.
          key: si cambia el código, React arma una Partida nueva */}
      {sesion ? (
        <Partida key={sesion.codigo} sesion={sesion} onSesion={cambiarSesion} />
      ) : (
        <Inicio onEntrar={(codigo) => cambiarSesion({ codigo })} />
      )}
    </main>
  )
}
