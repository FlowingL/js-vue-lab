import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
// base 设置为仓库名，保证部署到 GitHub Pages 的二级路径下资源路径正确
export default defineConfig({
  base: '/js-vue-lab/',
  plugins: [vue()],
  // @vue/repl 内部有动态 import 和 CDN 编译器加载，必须排除预构建
  optimizeDeps: {
    exclude: ['@vue/repl'],
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
