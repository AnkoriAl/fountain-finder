import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vite settings: the React plugin and nothing else (https://vite.dev/config/).
export default defineConfig({
  plugins: [react()],
})
