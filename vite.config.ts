import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 本地开发与预览时把 /rss-feed 代理到博客 RSS，模拟线上 Nginx 的同源反向代理。
const rssProxy = {
  '/rss-feed': {
    target: 'https://blog.fivk.cn',
    changeOrigin: true,
    secure: true,
    rewrite: (requestPath: string) => requestPath.replace(/^\/rss-feed/, '/feed/'),
  },
};

// base 使用相对路径：构建产物放在域名根目录或任意子目录都能正常访问。
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    proxy: rssProxy,
  },
  preview: {
    proxy: rssProxy,
  },
});
