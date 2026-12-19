/**
 * 浏览器端实时读取 RSS
 * ------------------------------------------------------------------
 * 纯静态站点无法直接跨域读取博客 RSS（博客未返回 CORS 头），因此按
 * site.ts 的 rss.liveMode 决定读取方式：
 * - 'public-proxy'（默认）：依次请求公共跨域代理 rss2json、allorigins，
 *   只上传 dist/ 也能在访客打开页面时刷新最新三篇；
 * - 'same-origin'：请求自己站点的 rss.livePath（需要配置 Nginx 反向代理）；
 * - 'off'：不发起任何请求。
 * 所有来源都失败时由调用方保留构建时预渲染的快照，不输出报错。
 */

export type RssLiveMode = 'public-proxy' | 'same-origin' | 'off';

export interface LiveRssConfig {
  /** 博客 RSS 原始地址 */
  url: string;
  /** 实时读取方式 */
  liveMode: RssLiveMode;
  /** 'same-origin' 模式下使用的同源路径 */
  livePath: string;
}

export interface LiveRssSource {
  /** json：rss2json 兼容格式；xml：RSS 原始 XML */
  format: 'json' | 'xml';
  url: string;
}

export interface FeedPost {
  title: string;
  url: string;
  date: string;
  publishedAt: string;
}

const MAX_POSTS = 3;
const DEFAULT_TIMEOUT_MS = 10000;

/** 按 site.ts 的配置生成要依次尝试的实时来源；无需实时读取时返回空数组 */
export function resolveLiveSources(rss: LiveRssConfig): LiveRssSource[] {
  if (rss.liveMode === 'same-origin') {
    return rss.livePath ? [{ format: 'xml', url: rss.livePath }] : [];
  }
  if (rss.liveMode === 'public-proxy') {
    const encoded = encodeURIComponent(rss.url);
    return [
      { format: 'json', url: `https://api.rss2json.com/v1/api.json?rss_url=${encoded}` },
      { format: 'xml', url: `https://api.allorigins.win/raw?url=${encoded}` },
    ];
  }
  return [];
}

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

interface RawEntry {
  title: string;
  link: string;
  timestamp: number;
}

/**
 * 统一清洗与排序：只接受 http(s) 链接、按 URL 去重、按发布时间倒序后取最新三篇。
 * 注意：RSS 原始条目不一定按时间排序（例如置顶的归档文章），所以必须排序后再截取。
 */
function finalizeEntries(entries: RawEntry[], limit: number): FeedPost[] {
  const seen = new Set<string>();
  const valid: Array<RawEntry & { url: string }> = [];

  for (const entry of entries) {
    if (!entry.title || !entry.link || Number.isNaN(entry.timestamp)) continue;

    let url: URL;
    try {
      url = new URL(entry.link);
    } catch {
      continue;
    }
    if (url.protocol !== 'https:' && url.protocol !== 'http:') continue;
    if (seen.has(url.href)) continue;

    seen.add(url.href);
    valid.push({ title: entry.title, link: entry.link, timestamp: entry.timestamp, url: url.href });
  }

  valid.sort((a, b) => b.timestamp - a.timestamp);

  return valid.slice(0, limit).map((entry) => {
    const published = new Date(entry.timestamp);
    return {
      title: entry.title,
      url: entry.url,
      date: formatBeijingDate(published),
      publishedAt: published.toISOString(),
    };
  });
}

/** 解析 RSS 原始 XML，返回按发布时间倒序排列的最新三篇文章 */
export function parseRssPosts(xml: string, limit = MAX_POSTS): FeedPost[] {
  if (typeof DOMParser === 'undefined' || !xml.trim()) return [];

  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  // 代理返回错误页或 HTML 时会解析失败，这里安静地返回空数组，交由调用方继续尝试或回退快照
  if (doc.getElementsByTagName('parsererror').length > 0) return [];

  const nodes = Array.from(doc.getElementsByTagName('item'));
  const entries: RawEntry[] = nodes.map((node) => {
    const text = (tag: string) =>
      (node.getElementsByTagName(tag)[0]?.textContent ?? '').replace(/\s+/g, ' ').trim();
    return {
      title: text('title'),
      link: text('link') || text('guid'),
      timestamp: new Date(text('pubDate')).getTime(),
    };
  });

  return finalizeEntries(entries, limit);
}

/** rss2json 返回的 pubDate 是不带时区的 UTC 时间（如 2026-11-17 08:21:00） */
function parseProxyTimestamp(value: unknown): number {
  if (typeof value !== 'string') return Number.NaN;
  const trimmed = value.trim();
  if (!trimmed) return Number.NaN;
  const isUtcFormat = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(trimmed);
  return new Date(isUtcFormat ? `${trimmed.replace(' ', 'T')}Z` : trimmed).getTime();
}

/** 解析 rss2json 的 JSON 返回，同样按发布时间倒序取最新三篇 */
export function parseRssJson(text: string, limit = MAX_POSTS): FeedPost[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return [];
  }
  if (!data || typeof data !== 'object') return [];

  const payload = data as { status?: unknown; items?: unknown };
  if (payload.status !== 'ok' || !Array.isArray(payload.items)) return [];

  const entries: RawEntry[] = payload.items.map((item) => {
    const row = (item ?? {}) as { title?: unknown; link?: unknown; guid?: unknown; pubDate?: unknown };
    return {
      title: typeof row.title === 'string' ? row.title.replace(/\s+/g, ' ').trim() : '',
      link:
        typeof row.link === 'string'
          ? row.link
          : typeof row.guid === 'string'
            ? row.guid
            : '',
      timestamp: parseProxyTimestamp(row.pubDate),
    };
  });

  return finalizeEntries(entries, limit);
}

/** 从单个来源读取并解析文章；失败时抛出错误，由 fetchLivePosts 继续尝试下一个来源 */
async function fetchFromSource(source: LiveRssSource, timeoutMs: number): Promise<FeedPost[]> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(source.url, {
      method: 'GET',
      headers: {
        accept:
          source.format === 'json'
            ? 'application/json, */*;q=0.8'
            : 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      },
      cache: 'no-store',
      credentials: 'omit',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`实时 RSS 来源返回 HTTP ${response.status}`);
    }

    const text = await response.text();
    const items = source.format === 'json' ? parseRssJson(text) : parseRssPosts(text);
    if (items.length === 0) {
      throw new Error('实时 RSS 来源未返回可解析的文章');
    }
    return items;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

/** 依次尝试所有来源；第一个成功的立即返回，全部失败时抛出最后一个错误 */
export async function fetchLivePosts(
  sources: LiveRssSource[],
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<FeedPost[]> {
  if (sources.length === 0) throw new Error('未配置实时 RSS 来源');

  let lastError: unknown;
  for (const source of sources) {
    try {
      return await fetchFromSource(source, timeoutMs);
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error('实时 RSS 读取失败');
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
