import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // En desarrollo, /api se reenvía a la API FastAPI (C:\BACK_NOVASYSTEMS\api)
    proxy: { '/api': 'http://localhost:8001' },
  },
})
