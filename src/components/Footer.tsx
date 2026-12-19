import { useEffect, useState } from 'react';
import { siteConfig } from '../config/site';

interface FooterProps {
  /** 预渲染时的构建年份；客户端挂载后会更新为访问时的实际年份 */
  initialYear?: number;
}

/**
 * 页脚：版权年份由 JavaScript 自动获取；ICP 备案号与公安备案号按标准格式展示，
 * 分别链接到对应的官方查询网站。
 */
export function Footer({ initialYear }: FooterProps) {
  const { footer } = siteConfig;
  const [currentYear, setCurrentYear] = useState(
    () => initialYear ?? new Date().getFullYear(),
  );

  useEffect(() => {
    const actualYear = new Date().getFullYear();
    setCurrentYear((previous) => (previous === actualYear ? previous : actualYear));
  }, []);

  return (
    <footer className="site-footer reveal" style={{ animationDelay: '500ms' }}>
      <div className="shell">
        <div className="site-footer__inner">
          <p className="site-footer__copyright">
            <span className="site-footer__brand">{footer.copyrightName}</span>{' '}
            <span>© {currentYear}</span>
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
            <span className="site-footer__divider" aria-hidden="true" />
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
