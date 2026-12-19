import { siteConfig } from '../config/site';
import { SiteCard } from './SiteCard';

/**
 * 网站入口列表：Blog、Gallery、OpenList 三个入口纵向排列。
 */
export function SiteLinks() {
  const { sections, sites } = siteConfig;

  return (
    <section className="sites reveal" style={{ animationDelay: '160ms' }} aria-labelledby="sites-title">
      <div className="sites__header">
        <h2 id="sites-title" className="section-label">
          <span className="section-label__index">{sections.places.index}</span>
          <span className="section-label__line" aria-hidden="true" />
          <span>{sections.places.title}</span>
        </h2>
        <p className="sites__meta">{sections.places.meta}</p>
      </div>

      <ul className="site-list">
        {sites.map((site, index) => (
          <li
            key={site.id}
            className="site-list__item reveal"
            style={{ animationDelay: `${240 + index * 80}ms` }}
          >
            <SiteCard site={site} />
          </li>
        ))}
      </ul>
    </section>
  );
}
