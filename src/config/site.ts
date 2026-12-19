/**
 * 站点信息总配置
 * ------------------------------------------------------------------
 * 以后想换头像、签名、博客地址、RSS 或备案号，只需要改这个文件。
 * 修改后重新执行 `npm run build` 即可。
 */

export type SiteIconName = 'notebook-pen' | 'images' | 'folder';

export interface RssLink {
  /** 页面上显示的文字 */
  label: string;
  /** RSS 订阅地址 */
  url: string;
  /** 读屏软件朗读的说明 */
  ariaLabel: string;
}

export interface SiteEntry {
  /** 唯一标识，同时用于样式钩子 */
  id: string;
  /** 等宽编号 */
  index: string;
  /** 英文类别标签 */
  kind: string;
  /** 网站名称 */
  name: string;
  /** 一句话简介 */
  description: string;
  /** 网站地址 */
  url: string;
  /** 图标名称，对应 Lucide 图标 */
  icon: SiteIconName;
}

export interface RecordLink {
  /** 完整备案号，请保持原样 */
  label: string;
  /** 备案查询地址 */
  url: string;
}

export const siteConfig = {
  meta: {
    title: 'Fivk | Personal Homepage',
    canonicalUrl: 'https://fivk.cn/',
    headerLabel: 'PERSONAL HOMEPAGE',
    pageHint: '01 / HOME',
  },

  profile: {
    name: 'Fivk',
    avatar: {
      src: 'https://q1.qlogo.cn/g?b=qq&nk=11470226&s=640',
      alt: 'Fivk 的头像',
      /** 头像加载失败时显示的首字母 */
      fallback: 'F',
    },
    signature: '记录生活，探索技术，保持热爱。',
    intro: '一个喜欢探索技术、记录生活和发现美好事物的人。',
    motto: 'STAY CURIOUS. KEEP CREATING.',
  },

  sections: {
    about: {
      index: '01',
      title: 'ABOUT',
    },
    places: {
      index: '02',
      title: 'PLACES',
      meta: '3 ENTRIES',
    },
    posts: {
      title: '最近文章',
    },
  },

  /** 最新文章区域右上角的 RSS 订阅链接（文章内容由构建脚本从该地址抓取） */
  rss: {
    label: 'RSS',
    url: 'https://blog.fivk.cn/feed/',
    ariaLabel: '订阅 Fivk Blog 的 RSS',
  } satisfies RssLink,

  sites: [
    {
      id: 'blog',
      index: '01',
      kind: 'BLOG',
      name: 'Fivk Blog',
      description: '记录技术、生活与日常思考。',
      url: 'https://blog.fivk.cn/',
      icon: 'notebook-pen',
    },
    {
      id: 'gallery',
      index: '02',
      kind: 'GALLERY',
      name: 'Fivk Gallery',
      description: '记录生活、旅行与值得保存的瞬间。',
      url: 'https://photo.fivk.cn/',
      icon: 'images',
    },
    {
      id: 'openlist',
      index: '03',
      kind: 'OPENLIST',
      name: 'Fivk OpenList',
      description: '个人文件与数字资源空间。',
      url: 'https://open.fivk.cn/',
      icon: 'folder',
    },
  ] satisfies SiteEntry[],

  footer: {
    copyrightName: 'Fivk.',
    icp: {
      label: '黔ICP备案[2022009864号-1]',
      url: 'https://beian.miit.gov.cn/',
    } satisfies RecordLink,
    police: {
      label: '黔公安备案[52262702000070]',
      url: 'https://beian.mps.gov.cn/#/query/webSearch?code=52262702000070',
    } satisfies RecordLink,
  },
} as const;
