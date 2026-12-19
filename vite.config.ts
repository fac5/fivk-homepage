import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base 使用相对路径：构建产物放在域名根目录或任意子目录都能正常访问。
export default defineConfig({
  base: './',
  plugins: [react()],
});
