import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import seo from './seo-plugin'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), seo()],
  define: {
    'process.env.REACT_APP_API_URL': JSON.stringify(process.env.REACT_APP_API_URL || '')
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: 'build',
  },
})