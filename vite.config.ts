import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;

          if (id.includes('@nivo')) return 'nivo';
          if (id.includes('@tabler/icons-react')) return 'tabler-icons';
          if (id.includes('carbon-react')) return 'carbon';
          if (
            id.includes('react-router') ||
            id.includes('react-dom') ||
            id.includes('/react/')
          ) {
            return 'react-vendor';
          }
        },
      },
    },
  },
  server: {
    // Avoid silent port hopping (5174, 5175, etc.) which can make people
    // view stale instances in another tab and think their changes aren't live.
    // Bind IPv4 explicitly — default localhost can be IPv6-only on macOS,
    // which causes ERR_CONNECTION_REFUSED for http://127.0.0.1:5173.
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    // Keep HMR on IPv4 — embedded previews (Cursor Simple Browser) often open 127.0.0.1
    hmr: { host: "127.0.0.1" },
    open: "/",
  },
  resolve: {
    alias: {
      '~': path.resolve(__dirname, 'node_modules'),
    },
  },
})
