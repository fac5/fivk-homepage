#!/usr/bin/env node
/**
 * 构建时预渲染首页
 * ------------------------------------------------------------------
 * `vite build` 生成的 dist/index.html 里只有空的 <div id="root"></div>。
 * 本脚本通过 Vite 的 SSR 能力把 <App /> 渲染成静态 HTML 并写入该占位符，
 * 让搜索引擎和禁用 JavaScript 的环境也能直接读取完整页面内容。
 * 浏览器加载后由 src/main.tsx 使用 hydrateRoot 接管，交互不受影响。
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = path.join(rootDir, 'dist', 'index.html');
const PLACEHOLDER = '<div id="root"></div>';

const vite = await createServer({
  root: rootDir,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const { render } = await vite.ssrLoadModule('/src/entry-server.tsx');
  const buildYear = new Date().getFullYear();
  const appHtml = render(buildYear);

  const template = await readFile(indexPath, 'utf8');
  if (!template.includes(PLACEHOLDER)) {
    throw new Error(`dist/index.html 中找不到 ${PLACEHOLDER} 占位，无法预渲染首页`);
  }

  const html = template.replace(
    PLACEHOLDER,
    `<div id="root" data-build-year="${buildYear}">${appHtml}</div>`,
  );
  await writeFile(indexPath, html, 'utf8');

  console.log(`[prerender] 首页已预渲染并写入 dist/index.html（HTML 内容 ${appHtml.length} 字符）`);
} finally {
  await vite.close();
}
