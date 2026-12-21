import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base 使用相对路径：构建产物放在域名根目录或任意子目录都能正常访问。
// 构建时间戳：客户端只采纳比它更新的实时文章，避免公共代理的过期缓存把已删除文章加回来。
export default defineConfig({
  base: './',
  plugins: [react()],
  define: {
    __BUILD_TIME__: JSON.stringify(Date.now()),
  },
});
