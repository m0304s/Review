import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    proxy: {
      // '/api'로 시작하는 모든 요청을 target으로 전달합니다.
      '/api': {
        target: 'https://i13e206.p.ssafy.io:8445',
        // 다른 도메인으로 요청을 보낼 때 필요한 옵션입니다.
        changeOrigin: true,
      }
    }
  }
})