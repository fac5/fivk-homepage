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
  /** RSS 订阅地址（用于访客点击订阅与构建时抓取） */
  url: string;
  /**
   * 可选的实时读取地址，浏览器每次访问时请求它来刷新文章。
   * - 留空（默认）：不发起任何请求，只展示构建时抓取并预渲染的三篇文章，直接上传 dist/ 即可，无需配置服务器。
   * - 填 '/rss-feed'：需要按 README 第八节在 Nginx 配置同源反向代理，访客打开页面时自动更新到博客最新文章。
   */
  liveUrl: string;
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
   * RSS 订阅与文章快照配置：
   * - url：访客点击订阅、构建脚本抓取快照使用的真实 RSS 地址；
   * - liveUrl：可选的实时读取地址。默认留空，直接上传构建产物即可，不需要任何服务器配置。
   */
  rss: {
    label: 'RSS',
    url: 'https://blog.fivk.cn/feed/',
    liveUrl: '',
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
