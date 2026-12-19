#!/usr/bin/env node
/**
 * 从 Fivk Blog 的 RSS 源抓取最新三篇文章，写入 src/data/posts.json。
 *
 * - `npm run build` 会自动执行本脚本，也可以单独执行 `npm run rss` 手动更新。
 * - 抓取失败时会保留上一次成功的数据，不阻断构建；没有旧数据时写入空列表，页面会显示兜底文案。
 * - 设置环境变量 SKIP_RSS_FETCH=1 可以跳过网络请求，直接使用现有 posts.json。
 * - 设置环境变量 RSS_FEED_URL 可以临时更换订阅源地址（默认使用 Fivk Blog 的 RSS）。
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputPath = path.join(rootDir, 'src', 'data', 'posts.json');

const FEED_URL = process.env.RSS_FEED_URL || 'https://blog.fivk.cn/feed/';
const MAX_POSTS = 3;

/** 解码 RSS 中常见的 XML / HTML 实体 */
function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}

/** 读取 <item> 中某个标签的文本内容，兼容 CDATA 与实体转义 */
function readTag(block, tag) {
  const match = block.match(
    new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i'),
  );
  if (!match) return '';

  let value = match[1].trim();
  const cdata = value.match(/^<!\[CDATA\[([\s\S]*?)\]\]>$/);
  if (cdata) {
    value = cdata[1];
  } else {
    value = decodeEntities(value);
  }

  return value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

/** 按北京时间格式化日期为 YYYY-MM-DD，避免凌晨发布的文章跨日显示 */
function formatDate(date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const pick = (type) => parts.find((part) => part.type === type)?.value ?? '';
  return `${pick('year')}-${pick('month')}-${pick('day')}`;
}

/**
 * 解析 RSS 并返回按发布时间倒序排列的最新三篇文章。
 * 注意：订阅源里的条目不一定按时间排序（例如置顶的归档文章），所以必须按 pubDate 排序后再取前三篇。
 */
function parseFeed(xml) {
  const blocks = [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(
    (match) => match[1],
  );
  const seen = new Set();
  const items = [];

  for (const block of blocks) {
    const title = readTag(block, 'title');
    const link = readTag(block, 'link') || readTag(block, 'guid');
    const pubDate = readTag(block, 'pubDate');
    if (!title || !link) continue;

    let url;
    try {
      url = new URL(link);
    } catch {
      continue;
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') continue;
    if (seen.has(url.href)) continue;

    const parsedDate = pubDate ? new Date(pubDate) : null;
    const hasValidDate = parsedDate !== null && !Number.isNaN(parsedDate.getTime());
    if (!hasValidDate) continue;

    seen.add(url.href);
    items.push({
      title,
      url: url.href,
      date: formatDate(parsedDate),
      publishedAt: parsedDate.toISOString(),
      timestamp: parsedDate.getTime(),
    });
  }

  items.sort((a, b) => b.timestamp - a.timestamp);

  return items.slice(0, MAX_POSTS).map(({ timestamp: _timestamp, ...post }) => post);
}

async function readPreviousData() {
  try {
    const parsed = JSON.parse(await readFile(outputPath, 'utf8'));
    return parsed && Array.isArray(parsed.items) ? parsed : null;
  } catch {
    return null;
  }
}

async function writeData(data) {
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

const now = new Date().toISOString();
const previous = await readPreviousData();

if (process.env.SKIP_RSS_FETCH === '1') {
  console.log('[rss] 已跳过抓取（SKIP_RSS_FETCH=1），继续使用现有 posts.json');
  if (!previous) {
    await writeData({ source: FEED_URL, updatedAt: now, items: [] });
  }
  process.exit(0);
}

try {
  const response = await fetch(FEED_URL, {
    headers: {
      accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      'user-agent': 'FivkHomepageBot/1.0 (+https://fivk.cn/)',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`订阅源返回 HTTP ${response.status}`);
  }

  const xml = await response.text();
  const items = parseFeed(xml);
  if (items.length === 0) {
    throw new Error('订阅源中没有可解析的文章条目');
  }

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
    await writeData(nextData);
    console.log('[rss] 已写入 src/data/posts.json');
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`[rss] 抓取失败：${message}`);

  if (previous?.items?.length) {
    console.warn(`[rss] 继续使用上一次成功获取的数据（更新于 ${previous.updatedAt}）`);
  } else {
    console.warn('[rss] 没有可用的历史数据，文章列表将使用兜底文案');
    await writeData({ source: FEED_URL, updatedAt: now, items: [] });
  }
}
