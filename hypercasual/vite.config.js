// Few Moves 하이퍼캐주얼판 빌드 설정(토스 묶음은 dist/web을 그대로 담는다).
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: { outDir: 'dist/web', emptyOutDir: true, assetsInlineLimit: 0 },
});
