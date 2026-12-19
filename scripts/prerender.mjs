#!/usr/bin/env node
/**
 * 构建时预渲染首页
 * ------------------------------------------------------------------
 * `vite build` 生成的 dist/index.html 里只有一个空的 <div id="root"></div>。
 * 本脚本通过 Vite 的 SSR 能力把 <App /> 渲染成静态 HTML 并写入该占位符，
 * 让搜索引擎和禁用 JavaScript 的环境也能直接读取完整页面内容。
 * 浏览器加载后由 src/main.tsx 接手 hydrate，交互不受影响。
 *
 * 同时写入 dist/.fivk-homepage 构建标记（文章签名、构建时间与三篇文章），
 * 供 scripts/auto-sync.mjs 判断本地构建与线上部署是否为最新。
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import {
  BUILD_MARKER_FILENAME,
  PROJECT_NAME,
  itemsSignature,
  readPostsData,
} from './lib/rss.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = path.join(rootDir, 'dist', 'index.html');
const markerPath = path.join(rootDir, 'dist', BUILD_MARKER_FILENAME);
const postsPath = path.join(rootDir, 'src', 'data', 'posts.json');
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

  const posts = await readPostsData(postsPath);
  const items = posts?.items ?? [];
  const marker = {
    project: PROJECT_NAME,
    signature: itemsSignature(items),
    builtAt: new Date().toISOString(),
    items: items.map(({ title, url, date, publishedAt }) => ({ title, url, date, publishedAt })),
  };
  await writeFile(markerPath, `${JSON.stringify(marker, null, 2)}\n`, 'utf8');

  console.log(`[prerender] 首页已预渲染并写入 dist/index.html（HTML 内容 ${appHtml.length} 字符）`);
  console.log(`[prerender] 已写入构建标记（文章签名 ${marker.signature}）`);
} finally {
  await vite.close();
}
