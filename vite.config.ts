import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command, isPreview }) => ({
  // 개발 서버는 루트에서, 빌드와 미리보기는 Pages 프로젝트 경로에서 실행한다.
  base: command === 'build' || isPreview ? '/arcana-lab/' : '/',
  plugins: [react()],
}))
