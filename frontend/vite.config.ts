import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // tailwindcss(): activa Tailwind 4 (no hace falta tailwind.config)
  plugins: [react(), tailwindcss()],
  // host: true → el servidor de Vite también se abre en la red local,
  // para que la otra computadora pueda entrar con tu IP
  server: { host: true },
})
