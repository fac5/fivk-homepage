import { siteConfig } from '../config/site';

/**
 * 页脚：版权年份由 JavaScript 自动获取，备案号完整展示并分别链接到查询网站。
 */
export function Footer() {
  const { footer } = siteConfig;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer reveal" style={{ animationDelay: '500ms' }}>
      <div className="shell">
        <div className="site-footer__inner">
          <p className="site-footer__copyright">
            <span className="site-footer__brand">{footer.copyrightName}</span>
            <span>
              © {currentYear}
            </span>
          </p>

          <nav className="site-footer__records" aria-label="网站备案信息">
            <a
              className="site-footer__record"
              href={footer.icp.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {footer.icp.label}
            </a>
            <span className="site-footer__separator" aria-hidden="true" />
            <a
              className="site-footer__record"
              href={footer.police.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              {footer.police.label}
            </a>
          </nav>
        </div>
      </div>
    </footer>
  );
}
