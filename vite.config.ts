import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// Solo nella build: in sviluppo Vite ha bisogno di script inline per la ricarica automatica.
const contentSecurityPolicy = (): Plugin => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: () => [
    {
      tag: 'meta',
      attrs: {
        'http-equiv': 'Content-Security-Policy',
        content: "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:",
      },
      injectTo: 'head-prepend',
    },
  ],
})

// https://vite.dev/config/
export default defineConfig({
  // percorsi relativi: l'app desktop carica i file da disco
  base: './',
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [react(), contentSecurityPolicy()],
})
