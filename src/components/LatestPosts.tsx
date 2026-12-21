import { useEffect, useState } from 'react';
import { ArrowUpRight, Rss } from 'lucide-react';
import { siteConfig } from '../config/site';
import postsData from '../data/posts.json';
import { fetchLivePosts, sameFeedPosts } from '../lib/liveRss';
import type { FeedPost } from '../lib/liveRss';

/** 构建时写入的预渲染快照：负责首屏、SEO 与实时读取失败时的兜底 */
const snapshotPosts: FeedPost[] = (postsData.items as FeedPost[]).slice(0, 3);

/**
 * 最新文章：
 * 1. 首屏直接展示构建时预渲染的三篇文章（爬虫与禁用 JS 时也能看到）；
 * 2. 页面加载后浏览器通过公共跨域代理读取 RSS，只把构建之后新发布的文章
 *    补到最前面；代理缓存里的旧文或已删除文章不会覆盖、也不会加回快照；
 * 3. 代理超时或全部失败时，安静地保留预渲染快照。
 */
export function LatestPosts() {
  const { sections, rss, sites } = siteConfig;
  const blogUrl = sites.find((site) => site.id === 'blog')?.url ?? 'https://blog.fivk.cn/';
  const [livePosts, setLivePosts] = useState<FeedPost[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchLivePosts(rss.url, __BUILD_TIME__)
      .then((items) => {
        if (cancelled || items.length === 0) return;
        setLivePosts((previous) => {
          const current = previous ?? snapshotPosts;
          const merged = [...items, ...snapshotPosts]
            .filter((post, index, list) => list.findIndex((item) => item.url === post.url) === index)
            .slice(0, 3);
          return sameFeedPosts(current, merged) ? previous : merged;
        });
      })
      .catch(() => {
        // 实时读取失败不打扰访客，继续展示预渲染快照
      });

    return () => {
      cancelled = true;
    };
  }, [rss.url]);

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
