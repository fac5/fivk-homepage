import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '../config/site';

/**
 * 个人介绍区域：头像、昵称、签名和一段简短的自我介绍。
 * 头像地址来自配置；如果图片加载失败，会显示首字母占位，不会出现破图。
 */
export function Profile() {
  const { profile, sections } = siteConfig;
  const [avatarFailed, setAvatarFailed] = useState(false);
  const avatarRef = useRef<HTMLImageElement>(null);

  // 生产环境页面是预渲染的：如果头像在 React 接管之前就已加载失败，
  // onError 不会再次触发，所以挂载后再检查一次图片状态。
  useEffect(() => {
    const image = avatarRef.current;
    if (image && image.complete && image.naturalWidth === 0) {
      setAvatarFailed(true);
    }
  }, []);

  return (
    <section className="profile reveal" style={{ animationDelay: '90ms' }} aria-labelledby="profile-name">
      <div className="section-heading">
        <p className="section-heading__title">
          <span className="section-heading__mark" aria-hidden="true" />
          {sections.about}
        </p>
      </div>

      <div className="profile__head">
        <div className="avatar">
          <div className="avatar__frame">
            {avatarFailed ? (
              <div className="avatar__fallback" role="img" aria-label={profile.avatar.alt}>
                <span aria-hidden="true">{profile.avatar.fallback}</span>
              </div>
            ) : (
              <img
                ref={avatarRef}
                className="avatar__image"
                src={profile.avatar.src}
                alt={profile.avatar.alt}
                width={128}
                height={128}
                loading="eager"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                onError={() => setAvatarFailed(true)}
              />
            )}
          </div>
        </div>

        <h1 id="profile-name" className="profile__name">
          {profile.name}
          <span className="profile__name-dot" aria-hidden="true">
            .
          </span>
        </h1>
      </div>

      <p className="profile__signature">{profile.signature}</p>
      <p className="profile__intro">{profile.intro}</p>

      <p className="profile__motto">
        <span className="profile__motto-line" aria-hidden="true" />
        {profile.motto}
      </p>
    </section>
  );
}
