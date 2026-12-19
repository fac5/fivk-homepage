import { useEffect, useState } from 'react';
import { ArrowUpRight, Rss } from 'lucide-react';
import { siteConfig } from '../config/site';
import postsData from '../data/posts.json';
import { fetchLivePosts, resolveLiveSources, sameFeedPosts } from '../lib/liveRss';
import type { FeedPost } from '../lib/liveRss';

/** 构建时写入的预渲染快照：负责首屏、SEO 与实时读取失败时的兜底 */
const snapshotPosts: FeedPost[] = (postsData.items as FeedPost[]).slice(0, 3);

/**
 * 最新文章：
 * 1. 首屏直接展示构建时预渲染的三篇文章（爬虫与禁用 JS 时也能看到）；
 * 2. 页面加载后按 rss.liveMode 实时读取最新 RSS（默认通过公共跨域代理，
 *    直接上传 dist/ 即可自动同步；也可切换为同源代理或关闭），有新文章立即更新；
 * 3. 未配置、超时或所有来源都失败时，安静地保留预渲染快照。
 */
export function LatestPosts() {
  const { sections, rss, sites } = siteConfig;
  const blogUrl = sites.find((site) => site.id === 'blog')?.url ?? 'https://blog.fivk.cn/';
  const [livePosts, setLivePosts] = useState<FeedPost[] | null>(null);

  useEffect(() => {
    const sources = resolveLiveSources(rss);
    if (sources.length === 0) return;

    let cancelled = false;

    fetchLivePosts(sources)
      .then((items) => {
        if (cancelled) return;
        setLivePosts((previous) => {
          const current = previous ?? snapshotPosts;
          return sameFeedPosts(current, items) ? previous : items;
        });
      })
      .catch(() => {
        // 实时读取失败不打扰访客，继续展示预渲染快照
      });

    return () => {
      cancelled = true;
    };
  }, [rss.url, rss.liveMode, rss.livePath]);

  const posts = livePosts ?? snapshotPosts;

  return (
    <section className="posts reveal" style={{ animationDelay: '420ms' }} aria-labelledby="posts-title">
      <div className="section-heading">
        <h2 id="posts-title" className="section-heading__title">
          <span className="section-heading__mark" aria-hidden="true" />
          {sections.posts}
        </h2>

        <a
          className="posts__rss"
          href={rss.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={rss.ariaLabel}
          title={rss.ariaLabel}
        >
          <Rss size={13} strokeWidth={2.1} aria-hidden="true" />
          <span>{rss.label}</span>
        </a>
      </div>

      {posts.length > 0 ? (
        <ul className="post-list">
          {posts.map((post) => (
            <li key={post.url} className="post-item">
              <a className="post-link" href={post.url} target="_blank" rel="noopener noreferrer">
                <time className="post-date" dateTime={post.date}>
                  {post.date.replaceAll('-', '.')}
                </time>
                <h3 className="post-title">{post.title}</h3>
                <span className="post-arrow" aria-hidden="true">
                  <ArrowUpRight size={17} strokeWidth={1.8} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="posts__empty">
          暂时没有可显示的文章，欢迎直接访问{' '}
          <a href={blogUrl} target="_blank" rel="noopener noreferrer">
            Fivk Blog
          </a>
          。
        </p>
      )}
    </section>
  );
}
