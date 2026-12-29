import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import seo from './seo-plugin'

// Opens the connection to the API while the page's own code is still downloading.
const apiHint = () => ({
  name: 'lhag-api-hint',
  configResolved(c) { this.api = c.env.VITE_API_URL || process.env.REACT_APP_API_URL },
  transformIndexHtml() {
    if (!/^https?:/.test(this.api || '')) return []
    return [{ tag: 'link', attrs: { rel: 'preconnect', href: new URL(this.api).origin, crossorigin: '' }, injectTo: 'head-prepend' }]
  },
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), apiHint(), seo()],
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
    rollupOptions: {
      output: {
        // Libraries change rarely: kept apart, returning visitors do not download them again after an update.
        manualChunks: (id) => {
          if (/node_modules[\\/](react|react-dom|react-router|react-router-dom|@remix-run|scheduler)[\\/]/.test(id)) return 'react'
          if (/node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/.test(id)) return 'motion'
          return undefined
        },
      },
    },
  },
})