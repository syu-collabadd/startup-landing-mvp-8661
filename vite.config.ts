import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/startup-landing-mvp-8661/',
  plugins: [
    react(),
    tailwindcss(),
  ],
})
