/**
 * 站点信息总配置
 * ------------------------------------------------------------------
 * 以后想换头像、签名、博客地址、RSS 或备案号，只需要改这个文件。
 * 修改后重新执行 `npm run build` 即可。
 */

export type SiteIconName = 'notebook-pen' | 'images' | 'folder';

export type RssLiveMode = 'public-proxy' | 'same-origin' | 'off';

export interface RssLink {
  /** 页面上显示的文字 */
  label: string;
  /** RSS 订阅地址（用于访客点击订阅、构建时抓取快照与实时读取） */
  url: string;
  /**
   * 浏览器端实时读取方式：
   * - 'public-proxy'（默认）：通过公共跨域代理读取 rss.url，直接上传 dist/ 即可自动更新文章；
   * - 'same-origin'：通过本站同源路径 livePath 读取，需要在 Nginx 配置一次反向代理；
   * - 'off'：不请求实时数据，只展示构建时预渲染的三篇文章。
   */
  liveMode: RssLiveMode;
  /** liveMode 为 'same-origin' 时使用的同源路径 */
  livePath: string;
  /** 读屏软件朗读的说明 */
  ariaLabel: string;
}

export interface SiteEntry {
  /** 唯一标识，同时用于样式钩子 */
  id: string;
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
  /** 标准格式的完整备案号 */
  label: string;
  /** 备案查询地址 */
  url: string;
}

export const siteConfig = {
  meta: {
    title: 'Fivk 的个人主页',
    canonicalUrl: 'https://fivk.cn/',
    headerLabel: 'PERSONAL HOMEPAGE',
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

  /** 三个内容区块的中文小标题 */
  sections: {
    about: '关于我',
    sites: '我的网站',
    posts: '最近文章',
  },

  /**
   * RSS 订阅与文章配置：
   * - url：访客点击订阅、构建时抓取快照、实时读取共用的博客 RSS 地址；
   * - liveMode：默认 'public-proxy'，访客打开页面时浏览器通过公共跨域代理读取最新 RSS，
   *   所以只上传 dist/ 也能自动同步新文章；想更稳定可改为 'same-origin'（需配置一次 Nginx），
   *   改为 'off' 则只展示构建时快照、不发起任何额外请求。
   */
  rss: {
    label: 'RSS',
    url: 'https://blog.fivk.cn/feed/',
    liveMode: 'public-proxy',
    livePath: '/rss-feed',
    ariaLabel: '订阅 Fivk Blog 的 RSS',
  } satisfies RssLink,

  sites: [
    {
      id: 'blog',
      name: 'Fivk Blog',
      description: '记录技术、生活与日常思考。',
      url: 'https://blog.fivk.cn/',
      icon: 'notebook-pen',
    },
    {
      id: 'gallery',
      name: 'Fivk Gallery',
      description: '记录生活、旅行与值得保存的瞬间。',
      url: 'https://photo.fivk.cn/',
      icon: 'images',
    },
    {
      id: 'openlist',
      name: 'Fivk OpenList',
      description: '个人文件与数字资源空间。',
      url: 'https://open.fivk.cn/',
      icon: 'folder',
    },
  ] satisfies SiteEntry[],

  footer: {
    copyrightName: 'Fivk.',
    icp: {
      label: '黔ICP备2022009864号-1',
      url: 'https://beian.miit.gov.cn/',
    } satisfies RecordLink,
    police: {
      label: '贵公网安备 52262702000070号',
      url: 'https://beian.mps.gov.cn/#/query/webSearch?code=52262702000070',
    } satisfies RecordLink,
  },
} as const;
