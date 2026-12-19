/**
 * 浏览器端实时读取 RSS
 * ------------------------------------------------------------------
 * 首页挂载后会请求同源地址 rss.liveUrl（默认 /rss-feed）。
 * 生产环境由 Nginx 把 /rss-feed 反向代理到 https://blog.fivk.cn/feed/，
 * 从而绕开跨域限制；开发与预览环境由 vite.config.ts 的 proxy 完成同样的事情。
 * 解析失败、超时或网络异常时由调用方保留预渲染快照，不输出报错。
 */

export interface FeedPost {
  title: string;
  url: string;
  date: string;
  publishedAt: string;
}

const MAX_POSTS = 3;

/** 按北京时间格式化为 YYYY-MM-DD，与构建脚本保持一致 */
function formatBeijingDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const pick = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return `${pick('year')}-${pick('month')}-${pick('day')}`;
}

/**
 * 解析 RSS XML，返回按发布时间倒序排列的最新三篇文章。
 * 注意：RSS 原始条目不一定按时间排序（例如置顶的归档文章），所以必须排序后再截取。
 */
export function parseRssPosts(xml: string, limit = MAX_POSTS): FeedPost[] {
  if (typeof DOMParser === 'undefined' || !xml.trim()) return [];

  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  // 代理未配置或返回 HTML 时会解析失败，这里安静地返回空数组，交由预渲染快照兜底
  if (doc.getElementsByTagName('parsererror').length > 0) return [];

  const nodes = Array.from(doc.getElementsByTagName('item'));
  const seen = new Set<string>();
  const parsedItems: Array<FeedPost & { timestamp: number }> = [];

  for (const node of nodes) {
    const text = (tag: string) =>
      (node.getElementsByTagName(tag)[0]?.textContent ?? '').replace(/\s+/g, ' ').trim();

    const title = text('title');
    const link = text('link') || text('guid');
    const pubDate = text('pubDate');
    if (!title || !link) continue;

    let url: URL;
    try {
      url = new URL(link);
    } catch {
      continue;
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') continue;
    if (seen.has(url.href)) continue;

    const parsedDate = new Date(pubDate);
    if (Number.isNaN(parsedDate.getTime())) continue;

    seen.add(url.href);
    parsedItems.push({
      title,
      url: url.href,
      date: formatBeijingDate(parsedDate),
      publishedAt: parsedDate.toISOString(),
      timestamp: parsedDate.getTime(),
    });
  }

  parsedItems.sort((a, b) => b.timestamp - a.timestamp);

  return parsedItems.slice(0, limit).map((item) => ({
    title: item.title,
    url: item.url,
    date: item.date,
    publishedAt: item.publishedAt,
  }));
}

/** 拉取同源代理 RSS 并解析；失败时抛出错误，由组件忽略并保留预渲染快照 */
export async function fetchLivePosts(url: string, timeoutMs = 6000): Promise<FeedPost[]> {
  if (!url) throw new Error('未配置实时 RSS 地址');

  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      },
      cache: 'no-store',
      credentials: 'omit',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`RSS 代理返回 HTTP ${response.status}`);
    }

    const xml = await response.text();
    const items = parseRssPosts(xml);
    if (items.length === 0) {
      throw new Error('RSS 代理未返回可解析的文章');
    }
    return items;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

/** 比较两份文章列表是否一致，避免每页加载时做无意义的重渲染 */
export function sameFeedPosts(a: FeedPost[], b: FeedPost[]): boolean {
  return (
    a.length === b.length &&
    a.every(
      (post, index) =>
        post.url === b[index].url &&
        post.title === b[index].title &&
        post.date === b[index].date,
    )
  );
}
