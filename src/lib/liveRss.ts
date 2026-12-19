/**
 * 浏览器端实时读取 RSS
 * ------------------------------------------------------------------
 * 纯静态站点无法直接跨域读取博客 RSS（博客未返回 CORS 头），因此依次
 * 请求公共跨域代理 rss2json（JSON）与 allorigins（原始 XML），只要
 * 拿到最新文章就更新页面；全部失败时由调用方保留构建时预渲染的快照。
 */

export interface FeedPost {
  title: string;
  url: string;
  date: string;
}

interface LiveSource {
  /** json：rss2json 兼容格式；xml：RSS 原始 XML */
  format: 'json' | 'xml';
  url: string;
}

const MAX_POSTS = 3;
const TIMEOUT_MS = 10000;

/** 生成要依次尝试的公共代理地址；rss2json 正常约 3 秒，allorigins 作为备选 */
function resolveLiveSources(rssUrl: string): LiveSource[] {
  const encoded = encodeURIComponent(rssUrl);
  return [
    { format: 'json', url: `https://api.rss2json.com/v1/api.json?rss_url=${encoded}` },
    { format: 'xml', url: `https://api.allorigins.win/raw?url=${encoded}` },
  ];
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
 * RSS 原始条目不一定按时间排序（例如置顶的归档文章），所以必须排序后再截取。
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
    valid.push({ title: entry.title, timestamp: entry.timestamp, link: entry.link, url: url.href });
  }

  valid.sort((a, b) => b.timestamp - a.timestamp);

  return valid.slice(0, limit).map((entry) => ({
    title: entry.title,
    url: entry.url,
    date: formatBeijingDate(new Date(entry.timestamp)),
  }));
}

/** 解析 RSS 原始 XML（allorigins 返回），按发布时间倒序取最新三篇 */
function parseRssPosts(xml: string, limit = MAX_POSTS): FeedPost[] {
  if (typeof DOMParser === 'undefined' || !xml.trim()) return [];

  const doc = new DOMParser().parseFromString(xml, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length > 0) return [];

  const entries: RawEntry[] = Array.from(doc.getElementsByTagName('item')).map((node) => {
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

/** 解析 rss2json 的 JSON 返回，按发布时间倒序取最新三篇 */
function parseRssJson(text: string, limit = MAX_POSTS): FeedPost[] {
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
async function fetchFromSource(source: LiveSource): Promise<FeedPost[]> {
  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(source.url, {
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
    if (!response.ok) throw new Error(`实时 RSS 来源返回 HTTP ${response.status}`);

    const text = await response.text();
    const items = source.format === 'json' ? parseRssJson(text) : parseRssPosts(text);
    if (items.length === 0) throw new Error('实时 RSS 来源未返回可解析的文章');
    return items;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

/** 依次尝试公共代理；第一个成功的立即返回，全部失败时抛出错误 */
export async function fetchLivePosts(rssUrl: string): Promise<FeedPost[]> {
  let lastError: unknown;
  for (const source of resolveLiveSources(rssUrl)) {
    try {
      return await fetchFromSource(source);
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
