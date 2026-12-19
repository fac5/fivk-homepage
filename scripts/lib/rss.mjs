/**
 * RSS 抓取、解析与文章数据读写的公共模块
 * ------------------------------------------------------------------
 * 供 scripts/fetch-rss.mjs、scripts/prerender.mjs 与 scripts/auto-sync.mjs 共用，
 * 保证手动构建、构建标记与自动同步对“最新三篇文章”的理解完全一致。
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const DEFAULT_FEED_URL = 'https://blog.fivk.cn/feed/';
export const MAX_POSTS = 3;
export const PROJECT_NAME = 'fivk-homepage';
/** 构建产物与部署目录中的站点标记文件名 */
export const BUILD_MARKER_FILENAME = '.fivk-homepage';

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
 * 解析 RSS 并返回按发布时间倒序排列的最新文章。
 * 订阅源里的条目不一定按时间排序（例如置顶的归档文章），所以必须按 pubDate 排序后再截取。
 */
export function parseFeed(xml, limit = MAX_POSTS) {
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

  return items.slice(0, limit).map(({ timestamp: _timestamp, ...post }) => post);
}

/** 联网抓取 RSS 并返回最新文章列表；HTTP 异常、超时、无有效条目时抛出错误 */
export async function fetchLatestPosts({
  feedUrl = process.env.RSS_FEED_URL || DEFAULT_FEED_URL,
  limit = MAX_POSTS,
  timeoutMs = 15000,
} = {}) {
  const response = await fetch(feedUrl, {
    headers: {
      accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      'user-agent': 'FivkHomepageBot/1.0 (+https://fivk.cn/)',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) {
    throw new Error(`订阅源返回 HTTP ${response.status}`);
  }

  const xml = await response.text();
  const items = parseFeed(xml, limit);
  if (items.length === 0) {
    throw new Error('订阅源中没有可解析的文章条目');
  }

  return items;
}

/**
 * 文章列表签名：只要标题、链接、日期或发布时间有任意变化，签名就会改变。
 * 自动同步脚本用它在构建产物、部署目录与最新 RSS 之间做快速比对。
 */
export function itemsSignature(items = []) {
  const normalized = items.map((item) => ({
    title: item?.title ?? '',
    url: item?.url ?? '',
    date: item?.date ?? '',
    publishedAt: item?.publishedAt ?? null,
  }));
  return createHash('sha256').update(JSON.stringify(normalized)).digest('hex').slice(0, 16);
}

/** 读取 src/data/posts.json；文件不存在或格式无效时返回 null */
export async function readPostsData(filePath) {
  try {
    const parsed = JSON.parse(await readFile(filePath, 'utf8'));
    return parsed && Array.isArray(parsed.items) ? parsed : null;
  } catch {
    return null;
  }
}

export async function writePostsData(filePath, data) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}
