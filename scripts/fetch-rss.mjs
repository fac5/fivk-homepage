#!/usr/bin/env node
/**
 * 从 Fivk Blog 的 RSS 源抓取最新三篇文章，写入 src/data/posts.json。
 *
 * - `npm run build` 会自动执行本脚本，也可以单独执行 `npm run rss` 手动更新。
 * - 抓取失败时会保留上一次成功的数据，不阻断构建；没有旧数据时写入空列表，页面会显示兜底文案。
 * - 设置环境变量 SKIP_RSS_FETCH=1 可以跳过网络请求，直接使用现有 posts.json。
 * - 设置环境变量 RSS_FEED_URL 可以临时更换订阅源地址（默认使用 Fivk Blog 的 RSS）。
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_FEED_URL,
  fetchLatestPosts,
  readPostsData,
  writePostsData,
} from './lib/rss.mjs';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = path.join(rootDir, 'src', 'data', 'posts.json');

const FEED_URL = process.env.RSS_FEED_URL || DEFAULT_FEED_URL;
const now = new Date().toISOString();
const previous = await readPostsData(outputPath);

if (process.env.SKIP_RSS_FETCH === '1') {
  console.log('[rss] 已跳过抓取（SKIP_RSS_FETCH=1），继续使用现有 posts.json');
  if (!previous) {
    await writePostsData(outputPath, { source: FEED_URL, updatedAt: now, items: [] });
  }
  process.exit(0);
}

try {
  const items = await fetchLatestPosts({ feedUrl: FEED_URL });
  const nextData = { source: FEED_URL, updatedAt: now, items };
  const unchanged =
    previous !== null &&
    previous.source === FEED_URL &&
    JSON.stringify(previous.items) === JSON.stringify(items);

  console.log(`[rss] 当前最新 ${items.length} 篇文章：`);
  for (const item of items) {
    console.log(`  - ${item.date}  ${item.title}`);
  }

  if (unchanged) {
    console.log('[rss] 文章列表没有变化，保持现有 src/data/posts.json 不变');
  } else {
    await writePostsData(outputPath, nextData);
    console.log('[rss] 已写入 src/data/posts.json');
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`[rss] 抓取失败：${message}`);

  if (previous?.items?.length) {
    console.warn(`[rss] 继续使用上一次成功获取的数据（更新于 ${previous.updatedAt}）`);
  } else {
    console.warn('[rss] 没有可用的历史数据，文章列表将使用兜底文案');
    await writePostsData(outputPath, { source: FEED_URL, updatedAt: now, items: [] });
  }
}
