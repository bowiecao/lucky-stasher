import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // listen on IPv4 + IPv6 so http://127.0.0.1:5173 works
    port: 5173,
    strictPort: true,
    // Allow public tunnel hostnames (e.g. *.trycloudflare.com) for mobile/team demos.
    allowedHosts: ['.trycloudflare.com', '.loca.lt'],
    // Don't full-reload the page when docs or build artefacts change.
    watch: { ignored: ['**/README.md', '**/docs/**', '**/*.tsbuildinfo', '**/dist/**'] },
  },
})
