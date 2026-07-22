import path from 'path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Avoid silent port hopping (5174, 5175, etc.) which can make people
    // view stale instances in another tab and think their changes aren't live.
    // Bind IPv4 explicitly — default localhost can be IPv6-only on macOS,
    // which causes ERR_CONNECTION_REFUSED for http://127.0.0.1:5173.
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    open: "/",
  },
  resolve: {
    alias: {
      '~': path.resolve(__dirname, 'node_modules'),
    },
  },
})
