import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 仅当 site.ts 里 rss.liveMode 设为 'same-origin' 时才会用到下面的本地代理，
// 用于在开发/预览时模拟线上 Nginx 的同源反向代理；默认 'public-proxy' 不经过本地代理。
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
