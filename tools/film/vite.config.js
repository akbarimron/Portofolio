// The dev server of tools/film/render.sh: like the one of the site, but it does not reload pages while a render runs.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({ plugins: [react(), tailwindcss()], cacheDir: 'node_modules/.vite-film', server: { host: '127.0.0.1', strictPort: true, watch: null, hmr: false } })
