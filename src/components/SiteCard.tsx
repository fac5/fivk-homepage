import { ArrowUpRight, Folder, Images, NotebookPen, Rss } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { SiteEntry, SiteIconName } from '../config/site';

/** 配置里的图标名称 → Lucide 图标组件 */
const SITE_ICONS: Record<SiteIconName, LucideIcon> = {
  'notebook-pen': NotebookPen,
  images: Images,
  folder: Folder,
};

interface SiteCardProps {
  site: SiteEntry;
}

/**
 * 单个网站入口卡片。
 * 主链接通过 ::after 铺满整张卡片，所以点击卡片任意位置都能跳转；
 * 卡片内部的其他独立链接（例如 RSS）会放在更高的层级上，互不冲突。
 */
export function SiteCard({ site }: SiteCardProps) {
  const Icon = SITE_ICONS[site.icon];

  return (
    <article className={`site-card site-card--${site.id}`}>
      <span className="site-card__icon" aria-hidden="true">
        <Icon size={23} strokeWidth={1.75} />
      </span>

      <div className="site-card__body">
        <p className="site-card__meta">
          <span className="site-card__index">{site.index}</span>
          <span className="site-card__slash" aria-hidden="true">
            /
          </span>
          <span className="site-card__kind">{site.kind}</span>
        </p>

        <div className="site-card__title">
          <h3 className="site-card__name">
            <a
              className="site-card__link"
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {site.name}
            </a>
          </h3>

          {site.rss ? (
            <a
              className="site-card__rss"
              href={site.rss.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={site.rss.ariaLabel}
              title={site.rss.ariaLabel}
            >
              <Rss size={11} strokeWidth={2.2} aria-hidden="true" />
              <span>{site.rss.label}</span>
            </a>
          ) : null}
        </div>

        <p className="site-card__description">{site.description}</p>
      </div>

      <span className="site-card__arrow" aria-hidden="true">
        <ArrowUpRight size={18} strokeWidth={1.8} />
      </span>
    </article>
  );
}
