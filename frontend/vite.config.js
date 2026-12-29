import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    // cererile /api merg la backend; browserul vede o singura adresa, deci fara CORS
    proxy: { '/api': 'http://localhost:8080' },
  },
})
