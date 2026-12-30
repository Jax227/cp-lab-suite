import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  // 允许通过内网穿透 / 公网隧道（loca.lt、trycloudflare.com 等）访问
  server: { allowedHosts: true },
  preview: { allowedHosts: true },
})
