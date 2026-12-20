import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Ruta relativa: la app funciona en cualquier URL (subcarpeta de GitHub Pages,
  // raíz o dominio propio). Válido mientras sea una sola página sin router.
  base: './',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'node',
  },
})
