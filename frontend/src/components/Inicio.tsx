import { useState } from 'react'
import { mensajeDeError } from '../api/cliente'
import { crearPartida, verPartida } from '../api/partidas'
import { AVISO_ERROR, BOTON, CAJA_CODIGO } from '../estilos'

interface Props {
  onEntrar: (codigo: string) => void // App guarda el código y cambia de pantalla
}

// Pantalla de inicio: crear una partida o unirse con un código
export default function Inicio({ onEntrar }: Props) {
  const [codigo, setCodigo] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  // Lo comparten los dos botones: pide un código al back y entra
  async function entrar(obtenerCodigo: () => Promise<string>) {
    setCargando(true)
    setError(null)
    try {
      onEntrar(await obtenerCodigo())
    } catch (e) {
      setError(mensajeDeError(e)) // ej. "No existe la partida ZZZZ."
      setCargando(false)
    }
  }

  return (
    <div className="w-full max-w-sm space-y-8 text-center">
      <div>
        <h1 className="text-5xl font-black tracking-tight">
          <span className="text-sky-400">X</span> Gato <span className="text-rose-400">O</span>
        </h1>
        <p className="mt-2 text-slate-400">Para 2 jugadores, cada quien en su computadora.</p>
      </div>

      {/* Crear: el back inventa el código */}
      <button
        type="button"
        className={BOTON}
        disabled={cargando}
        onClick={() => void entrar(async () => (await crearPartida()).codigo)}
      >
        Crear partida nueva
      </button>

      {/* Unirse: primero se revisa que el código exista (GET /partidas/ABCD) */}
      <form
        className="space-y-3 rounded-2xl bg-slate-900 p-5"
        onSubmit={(e) => {
          e.preventDefault() // que el formulario no recargue la página
          void entrar(async () => (await verPartida(codigo.trim().toUpperCase())).codigo)
        }}
      >
        <label htmlFor="codigo" className="block text-sm text-slate-400">
          ¿Te pasaron un código? Únete a la partida
        </label>
        <input
          id="codigo"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value.toUpperCase())}
          maxLength={4}
          placeholder="ABCD"
          autoComplete="off"
          className={CAJA_CODIGO}
        />
        <button type="submit" className={BOTON} disabled={cargando || codigo.trim().length !== 4}>
          Unirme
        </button>
      </form>

      {error && <p className={AVISO_ERROR}>{error}</p>}
    </div>
  )
}
