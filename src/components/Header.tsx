import { siteConfig } from '../config/site';

/**
 * 顶部区域：Fivk. 和很小的 PERSONAL HOMEPAGE 辅助文字，
 * 保持像一张简洁的数字名片。
 */
export function Header() {
  const { profile, meta } = siteConfig;

  return (
    <header className="site-header reveal">
      <div className="shell site-header__inner">
        <div className="site-header__identity">
          <a className="site-header__wordmark" href="./" aria-label={`${profile.name} 个人主页`}>
            {profile.name}
            <span className="site-header__dot" aria-hidden="true">
              .
            </span>
          </a>
          <span className="site-header__divider" aria-hidden="true" />
          <p className="site-header__label">{meta.headerLabel}</p>
        </div>
      </div>
    </header>
  );
}
