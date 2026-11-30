import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    // Forward /api calls to the FastAPI backend (see backend/README section in README.md)
    proxy: {
      '/api': 'http://127.0.0.1:8001',
    },
  },
})
