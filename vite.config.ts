import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Relative asset paths so the build works under GitHub Pages' /Cyberpunk-Set-Browser/ path.
  base: './',
  // host: dev-container port forwarding connects over IPv4. usePolling: the repo
  // sits on a Windows drive mounted into the container, which doesn't deliver
  // file-change events, so HMR has to poll.
  server: { host: true, watch: { usePolling: true, interval: 300 } },
})
