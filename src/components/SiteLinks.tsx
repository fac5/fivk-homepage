import { siteConfig } from '../config/site';
import { SiteCard } from './SiteCard';

/**
 * 网站入口列表：Blog、Gallery、OpenList 三个入口纵向排列。
 */
export function SiteLinks() {
  const { sections, sites } = siteConfig;

  return (
    <section className="sites reveal" style={{ animationDelay: '160ms' }} aria-labelledby="sites-title">
      <div className="section-heading">
        <h2 id="sites-title" className="section-heading__title">
          <span className="section-heading__mark" aria-hidden="true" />
          {sections.sites}
        </h2>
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
