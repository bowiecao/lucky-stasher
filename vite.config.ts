import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // listen on IPv4 + IPv6 so http://127.0.0.1:5173 works
    port: 5173,
    strictPort: true,
    // Don't full-reload the page when docs or build artefacts change.
    watch: { ignored: ['**/README.md', '**/docs/**', '**/*.tsbuildinfo', '**/dist/**'] },
  },
})
