import { useState } from 'react';
import { siteConfig } from '../config/site';

/**
 * 个人介绍区域：头像、昵称、签名和一段简短的自我介绍。
 * 头像地址来自配置；如果图片加载失败，会显示首字母占位，不会出现破图。
 */
export function Profile() {
  const { profile, sections } = siteConfig;
  const [avatarFailed, setAvatarFailed] = useState(false);

  return (
    <section className="profile reveal" style={{ animationDelay: '90ms' }} aria-labelledby="profile-name">
      <p className="section-label">
        <span className="section-label__index">{sections.about.index}</span>
        <span className="section-label__line" aria-hidden="true" />
        <span>{sections.about.title}</span>
      </p>

      <div className="profile__head">
        <div className="avatar">
          <div className="avatar__frame">
            {avatarFailed ? (
              <div className="avatar__fallback" role="img" aria-label={profile.avatar.alt}>
                <span aria-hidden="true">{profile.avatar.fallback}</span>
              </div>
            ) : (
              <img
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
