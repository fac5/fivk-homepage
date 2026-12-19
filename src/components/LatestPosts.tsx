import { ArrowUpRight, Rss } from 'lucide-react';
import { siteConfig } from '../config/site';
import postsData from '../data/posts.json';

interface PostItem {
  title: string;
  url: string;
  date: string;
  publishedAt: string | null;
}

const latestPosts = (postsData.items as PostItem[]).slice(0, 3);

/**
 * 最新文章：展示 Fivk Blog RSS 中按发布时间排序的最新三篇文章。
 * 文章数据在构建时由 scripts/fetch-rss.mjs 抓取并写入 src/data/posts.json，页面本身不请求第三方接口。
 */
export function LatestPosts() {
  const { sections, rss, sites } = siteConfig;
  const blogUrl = sites.find((site) => site.id === 'blog')?.url ?? 'https://blog.fivk.cn/';

  return (
    <section className="posts reveal" style={{ animationDelay: '420ms' }} aria-labelledby="posts-title">
      <div className="section-heading">
        <h2 id="posts-title" className="section-heading__title">
          <span className="section-heading__mark" aria-hidden="true" />
          {sections.posts.title}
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

      {latestPosts.length > 0 ? (
        <ul className="post-list">
          {latestPosts.map((post) => (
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
