import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Production builds are served from GitHub Pages at https://<owner>.github.io/lucky-stasher/,
// so assets need that base path. Local dev keeps '/' (http://127.0.0.1:5173/).
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/lucky-stasher/' : '/',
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
}))
