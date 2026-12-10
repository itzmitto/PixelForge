import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          const category = id.match(/\/src\/effects\/authored\/([a-z-]+)\//)?.[1]
          if (category) return 'effects-' + category
          if (id.endsWith('/characters/knights.ts')) return
          if (/\/src\/(?:characters|weapons)\//.test(id) || /\/src\/effects\/(?:combat-actor|combat-knight-rig|training-dummy)\.ts$/.test(id)) return 'combat-models'
        },
      },
    },
  },
})
