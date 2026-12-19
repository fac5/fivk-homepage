# Fivk 个人主页（fivk.cn）

> 记录生活，探索技术，保持热爱。

这是 Fivk 的个人主页源码。它是一个**单页、轻量、深色极简**的个人数字名片，用来简单介绍自己，展示最新文章，并提供个人博客、相册和文件空间的访问入口。

- 线上地址：<https://fivk.cn/>
- 当前版本：**v1.4.0**
- 页面预览：在项目目录执行 `npm run dev` 或 `npm run preview` 后在浏览器打开终端显示的地址

---

## 一、项目介绍

页面只做几件简单的事，从顶部到底部依次是：

1. **顶部**：`Fivk.` 和很小的辅助文字 `PERSONAL HOMEPAGE`，没有任何导航栏或数字页码。
2. **关于我**：头像、昵称 `Fivk`、签名“记录生活，探索技术，保持热爱。”、一段简短介绍，以及一行英文小字 `STAY CURIOUS. KEEP CREATING.`。
3. **我的网站**：三个网站入口卡片，图标来自 Lucide，整张卡片可点击：
   - **Fivk Blog** → <https://blog.fivk.cn/>（记录技术、生活与日常思考）
   - **Fivk Gallery** → <https://photo.fivk.cn/>（记录生活、旅行与值得保存的瞬间）
   - **Fivk OpenList** → <https://open.fivk.cn/>（个人文件与数字资源空间）
4. **最近文章**：展示 Fivk Blog RSS 中**按发布时间排序的最新三篇文章**。每行包含日期、文章标题和跳转箭头，整行可点击，点击后在新标签页打开博客原文。区块标题右侧保留一个低调的 `RSS` 文字链接，可直接打开订阅地址 <https://blog.fivk.cn/feed/>，它不是按钮，也不与文章点击冲突。**默认只需 `npm run build` 后上传 `dist/`：首屏显示构建时预渲染的三篇，页面加载后浏览器通过公共跨域代理（rss2json，失败自动换 allorigins）实时读取博客最新 RSS，有新文章刷新即可见，不需要配置 Nginx，也不需要定时任务。** 所有代理都不可用时会安静保留构建快照；如果希望长期更稳定，可在第八节改为一次性配置同源 `/rss-feed` 代理。
5. **页脚**：版权信息 `Fivk. © 当前年份`（年份由 JavaScript 自动获取），以及标准格式的两个备案号：
   - `黔ICP备2022009864号-1` → <https://beian.miit.gov.cn/>
   - `贵公网安备 52262702000070号` → <https://beian.mps.gov.cn/#/query/webSearch?code=52262702000070>

页面定位是 **Minimal Personal Homepage / Dark Minimalism**：干净、克制、有一点科技感，像一张放在屏幕上的个人名片。它不是商业品牌官网，没有作品集、技能展示、时间轴或多余的功能模块。

### 设计说明

| 项目 | 说明 |
| --- | --- |
| 页面背景 | `#0B0D0F`，顶部叠加极淡的点阵与局部光晕 |
| 卡片背景 | `#15191B`，悬停时略微提亮 |
| 主文字 | `#F5F5F2` |
| 次级文字 | `#92989A`，最淡的辅助文字 `#838C8E` |
| 强调色 | `#B6F36B`（只用于句点、小节标记、图标的少量点缀） |
| 分割线 | `#292E30` |
| 英文字体 | Manrope Variable（随项目本地打包） |
| 数字与辅助文字 | JetBrains Mono Variable（随项目本地打包） |
| 中文字体 | 系统字体栈：PingFang SC / Microsoft YaHei / Noto Sans SC 等 |
| 桌面布局 | 最大内容宽度 `1080px`；上方左右非对称两栏（个人介绍 5 份、网站入口 7 份），下方为通栏“最近文章”；大屏下主内容垂直居中 |
| 移动布局 | 900px 以下改为单列纵向排列；720px 以下页脚纵向排列；700px 以下文章行改为“日期在上、标题与箭头在下” |
| 小节标题 | 强调色短竖线 + 中文小标题（关于我 / 我的网站 / 最近文章），**不使用任何数字序号标注** |
| 交互 | 轻微淡入、卡片悬停上移 2px、图标反色、文章行标题变强调色、箭头轻移；完整支持 `prefers-reduced-motion` |

> v1.1.0 已根据反馈移除旧版的 `01 / HOME`、`01 — ABOUT`、`02 — PLACES`、`3 ENTRIES`、`01 / BLOG` 等数字序号，并把页脚备案信息改为官方标准书写格式（去掉方括号）。v1.1.1 将网站标题统一改为中文“Fivk 的个人主页”。v1.2.0 新增 RSS 自动同步与安全部署能力。v1.2.1 将可选定时任务调整为每天 04:30 一次。v1.3.0 改为首页每次访问实时读取同源 RSS 代理。v1.3.1 将默认行为改回纯静态构建上传，实时读取改为可选开关，不再要求任何服务器配置。v1.4.0 增加默认的零配置实时读取（公共跨域代理），只需构建上传即可自动同步最新文章。

---

## 二、技术栈

| 技术 | 版本 | 用途 |
| --- | --- | --- |
| React | 19.3.1 | 组件化页面与服务端预渲染 |
| TypeScript | 5.9.3 | 类型检查，减少低级错误 |
| Vite | 8.4.4 | 本地开发服务器、生产构建与 SSR 模块加载 |
| Lucide React | 1.94.0 | 网站入口、文章、RSS 的 SVG 图标 |
| @fontsource-variable/manrope | 5.3.2 | 本地打包的英文字体 |
| @fontsource-variable/jetbrains-mono | 5.3.1 | 本地打包的等宽字体 |
| Node.js 内置模块 | — | RSS 抓取、自动同步、安全部署与预渲染脚本，全部使用 `fetch`、`fs`、`crypto` 等内置能力，无额外依赖 |
| 原生 CSS | — | 设计变量、Grid、Flexbox、`clamp()`、媒体查询；没有 UI 框架或动画库 |

> 环境要求：推荐使用 **Node.js 22 LTS** 与 npm 10 及以上版本。Vite 8 要求 Node.js 为 `^20.19.0` 或 `>=22.12.0`。

### 构建流程

执行一次 `npm run build` 会按顺序完成四件事：

1. `node scripts/fetch-rss.mjs`：从 Fivk Blog RSS 抓取文章，按发布时间倒序取最新三篇，写入 `src/data/posts.json`。
2. `tsc --noEmit`：TypeScript 类型检查。
3. `vite build`：打包到 `dist/`。
4. `node scripts/prerender.mjs`：把首页渲染成静态 HTML 写入 `dist/index.html`，并写入 `dist/.fivk-homepage` 构建标记（文章签名、构建时间与最新三篇）；浏览器加载后再由 React 接管（hydrate），交互保持正常。

`npm run build` 生成的三篇文章快照负责首屏、SEO 与正文兜底。**默认部署方式：`npm run build` 后直接上传 `dist/` 即可，不需要配置 Nginx，也不需要定时任务。** 页面加载后浏览器会按 `rss.liveMode`（默认 `'public-proxy'`）通过公共跨域代理读取博客最新 RSS 并原地更新三篇文章；博客发布新文章后访客刷新首页即可看到。如果代理暂时不可用，页面继续展示构建快照，不会空白。追求更高稳定性可在第八节改用 `'same-origin'` 并配置一次 `/rss-feed` 反向代理；`npm run sync` 与 `deploy/` 下的 systemd 定时器则是可选的自动构建部署能力。

---

## 三、目录结构

```text
fivk-homepage/
├── public/
│   ├── favicon.svg          # 浏览器标签页图标（F + 绿色句点）
│   ├── apple-touch-icon.png # iOS 主屏幕图标（180×180）
│   ├── og-image.jpg         # 社交分享封面图（1200×630）
│   ├── robots.txt           # 搜索引擎抓取规则，包含 Sitemap 地址
│   └── sitemap.xml          # 站点地图
├── deploy/
│   ├── nginx-rss-proxy.conf   # （可选）Nginx 同源代理片段，仅 liveMode 改为 'same-origin' 时需要
│   ├── fivk-sync.service      # （可选）systemd 服务：刷新构建快照并部署
│   ├── fivk-sync.timer        # （可选）systemd 定时器：每天 04:30 执行一次
│   └── fivk-sync.env.example  # （可选）定时任务环境变量模板（复制到 /etc/fivk-sync.env）
├── scripts/
│   ├── lib/
│   │   ├── rss.mjs            # 构建脚本用的 RSS 解析、文章签名与 posts.json 读写
│   │   └── deploy.mjs         # （可选）备份、原子部署、本地/线上校验与回滚
│   ├── auto-sync.mjs          # （可选）自动同步入口（npm run sync）
│   ├── fetch-rss.mjs          # 构建时抓取 RSS 最新三篇文章并生成 src/data/posts.json 快照
│   └── prerender.mjs          # 构建时预渲染首页并写入 dist/.fivk-homepage 构建标记
├── src/
│   ├── components/
│   │   ├── Header.tsx       # 顶部：Fivk. / PERSONAL HOMEPAGE
│   │   ├── Profile.tsx      # 个人介绍：头像、昵称、签名、简介、英文小字
│   │   ├── SiteLinks.tsx    # “我的网站”区块与入口列表
│   │   ├── SiteCard.tsx     # 单个网站入口卡片（整卡可点击）
│   │   ├── LatestPosts.tsx  # “最近文章”：构建快照 + 浏览器端实时读取最新 RSS
│   │   └── Footer.tsx       # 动态版权年份、ICP 备案、公安备案
│   ├── config/
│   │   └── site.ts          # 所有重要个人信息与链接（以后主要改这里）
│   ├── data/
│   │   └── posts.json       # 最新三篇文章快照（由脚本自动生成，不要手改）
│   ├── lib/
│   │   └── liveRss.ts       # 浏览器端实时读取（公共跨域代理或同源代理）、解析 XML / JSON、排序与比较
│   ├── styles/
│   │   └── global.css       # 设计变量、全部组件样式与响应式规则
│   ├── App.tsx              # 页面骨架：Header + 关于我 + 我的网站 + 最近文章 + Footer
│   ├── main.tsx             # 浏览器入口：挂载或 hydrate，引入本地字体与样式
│   ├── entry-server.tsx     # 预渲染入口，仅构建时使用
│   └── vite-env.d.ts        # Vite 类型声明
├── index.html               # HTML 模板、SEO 元信息、JSON-LD 结构化数据
├── package.json             # 依赖与 npm 脚本
├── package-lock.json        # 依赖版本锁定文件（请保留）
├── tsconfig.json            # TypeScript 配置
├── vite.config.ts           # Vite 配置（base: './'；仅同源实时读取时使用 /rss-feed 本地代理）
├── .gitignore               # Git 忽略规则
├── CHANGELOG.md             # 版本更新记录
└── README.md                # 本说明文档
```

各主要文件的作用：

| 文件 | 作用 |
| --- | --- |
| `src/config/site.ts` | **最常修改的文件**。头像、名称、签名、介绍、三个网站地址、RSS、小节标题、备案信息都在这里 |
| `src/components/LatestPosts.tsx` | 首屏展示构建快照；加载后按 `rss.liveMode` 读取最新三篇（默认公共跨域代理），失败安静回退到快照 |
| `src/lib/liveRss.ts` | 浏览器端请求公共跨域代理或同源 `/rss-feed`、解析 XML / JSON、按发布时间倒序取三篇（每个来源 10 秒超时、`cache: 'no-store'`） |
| `src/config/site.ts` 中的 `rss` | `url` 是订阅与构建抓取地址；`liveMode` 控制实时读取：`'public-proxy'`（默认，零配置）、`'same-origin'`（需 Nginx）、`'off'`（关闭）；`livePath` 为同源路径 |
| `deploy/nginx-rss-proxy.conf` | （可选）Nginx 同源反向代理片段（`/rss-feed` → 博客 RSS）；仅当 `liveMode` 设为 `'same-origin'` 时粘贴到站点 `server { }` |
| `src/components/Profile.tsx` | 头像加载失败时显示首字母 `F` 占位；预渲染页面中也能正确检测加载失败 |
| `src/components/SiteCard.tsx` | 卡片主链接通过 `::after` 铺满整张卡片，所以点击卡片任意位置都能进入对应网站 |
| `src/components/Footer.tsx` | 版权年份由 JavaScript 自动获取；客户端挂载后会从构建年份更新为访问时的当前年份 |
| `src/styles/global.css` | 开头集中定义了颜色、字体、间距等设计变量，修改配色只需改 `:root` |
| `src/data/posts.json` | 由 `scripts/fetch-rss.mjs` 自动生成，记录 `source`、`updatedAt` 和 `items`（最新三篇）；请勿手动编辑 |
| `scripts/auto-sync.mjs` | （可选）自动同步入口：抓取 RSS → 变化检测 → 按需构建 → 部署 → 校验/回滚（`npm run sync`） |
| `scripts/lib/deploy.mjs` | （可选）部署目录保护、备份轮转、原子替换 `index.html`、本地与线上校验、失败回滚 |
| `deploy/fivk-sync.*` | （可选）服务器端 systemd 服务、每天 04:30 定时器与环境变量模板；不配置也能正常构建上传 |
| `.sync/`（运行时生成，已忽略） | 自动同步的锁、日志 `auto-sync.log` 与部署备份 `backups/`，不会提交到 Git |
| `index.html` | 网站标题、SEO 描述、分享信息、favicon、sitemap 关联与 JSON-LD 都在这里配置 |
| `public/` | 这里的文件会原样复制到 `dist/` 中 |

---

## 四、本地开发

在 `fivk-homepage` 目录下打开终端执行下面的命令。

### 1. 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm install` | 首次安装依赖；若已有 `package-lock.json`，推荐使用 `npm ci` 精确安装 |
| `npm run dev` | 启动本地开发服务器（默认 `http://localhost:5173/`），保存代码后自动刷新 |
| `npm run rss` | 手动刷新 RSS 最新三篇文章，写入 `src/data/posts.json` |
| `npm run sync` | （可选）自动刷新并部署：抓取 RSS → 有变化才构建 → 如配置 `AUTO_SYNC_DEPLOY_DIR` 则安全部署并校验（日常只用 `npm run build` + 上传即可） |
| `npm run build` | **抓取 RSS → 类型检查 → 生产构建 → 预渲染并写入构建标记**，产物在 `dist/` |
| `npm run prerender` | 仅重新执行预渲染（需要已有 `dist/` 构建产物） |
| `npm run preview` | 本地预览 `dist/` 构建结果（默认 `http://localhost:4173/`） |
| `npm run typecheck` | 仅运行 TypeScript 检查，不生成文件 |

### 2. 首次运行

```bash
npm ci
npm run dev
```

`npm run dev` 与 `npm run preview` 下，默认的公共代理实时读取同样生效：首屏先展示 `src/data/posts.json` 快照，页面加载后浏览器直接请求 rss2json（失败再试 allorigins）并更新文章。只有把 `rss.liveMode` 改为 `'same-origin'` 时，才会用到 `vite.config.ts` 里的 `/rss-feed` 本地代理。如需只更新本地快照文件（不重新构建），可执行：

```bash
npm run rss
```

### 3. 完整构建与预览

```bash
npm run build
npm run preview
```

打开终端显示的地址（默认 `http://localhost:4173/`），看到的效果与线上静态部署一致。构建完成后，`dist/` 中会包含 `index.html`（已含完整预渲染内容）、`assets/`、`favicon.svg`、`apple-touch-icon.png`、`og-image.jpg`、`robots.txt`、`sitemap.xml` 以及内部构建标记 `.fivk-homepage`。

默认情况下，页面加载后会通过公共跨域代理实时更新“最近文章”；代理不可用时保留构建预渲染的快照，不会出现空白或报错。若想改为同源代理（更稳定）或完全关闭实时读取，见第八节。

### 4. RSS 抓取的环境变量

| 环境变量 | 作用 | 示例 |
| --- | --- | --- |
| `RSS_FEED_URL` | 临时替换订阅源地址 | `RSS_FEED_URL=https://blog.fivk.cn/feed/ npm run rss` |
| `SKIP_RSS_FETCH=1` | 跳过联网抓取，直接使用现有 `src/data/posts.json` | 见下方 |

Windows PowerShell 中设置环境变量的写法：

```powershell
$env:SKIP_RSS_FETCH="1"; npm run build
```

Git Bash / macOS / Linux 中：

```bash
SKIP_RSS_FETCH=1 npm run build
```

抓取策略：

- 只取**发布时间最晚的三篇**。RSS 原始顺序并不一定按时间排列（例如置顶的归档文章），脚本会按 `pubDate` 倒序排序后再截取前三篇。
- 日期按北京时间（`Asia/Shanghai`）格式化为 `YYYY-MM-DD`，页面显示为 `YYYY.MM.DD`。
- 联网失败或超时（15 秒）时，不会中断构建：优先沿用上一次成功的数据；如果连历史数据也没有，则显示“暂时没有可显示的文章”的兜底文案。
- 抓取成功但文章列表与本地完全一致时，不会改写 `src/data/posts.json`，避免无意义的 Git 变更。

---

## 五、修改个人信息

**绝大多数内容只需要修改 `src/config/site.ts` 这一个文件。** 改完保存后，开发环境会自动刷新；部署前重新执行 `npm run build` 即可。

### 修改位置对照表

| 想修改的内容 | 在 `src/config/site.ts` 中的位置 | 当前值 |
| --- | --- | --- |
| 个人头像 | `profile.avatar.src` | QQ 头像地址 |
| 头像替代文字 | `profile.avatar.alt` | `Fivk 的头像` |
| 头像加载失败时的首字母 | `profile.avatar.fallback` | `F` |
| 个人名称（大标题） | `profile.name` | `Fivk` |
| 页脚版权名称 | `footer.copyrightName` | `Fivk.` |
| 个人签名 | `profile.signature` | 记录生活，探索技术，保持热爱。 |
| 个人介绍 | `profile.intro` | 一个喜欢探索技术、记录生活和发现美好事物的人。 |
| 英文小字 | `profile.motto` | STAY CURIOUS. KEEP CREATING. |
| 顶部辅助文字 | `meta.headerLabel` | PERSONAL HOMEPAGE |
| 三个区块小标题 | `sections.about` / `sections.sites` / `sections.posts` | 关于我 / 我的网站 / 最近文章 |
| Blog 地址 | `sites` 中 `id: 'blog'` 的 `url` | <https://blog.fivk.cn/> |
| Gallery 地址 | `sites` 中 `id: 'gallery'` 的 `url` | <https://photo.fivk.cn/> |
| OpenList 地址 | `sites` 中 `id: 'openlist'` 的 `url` | <https://open.fivk.cn/> |
| RSS 地址与文字 | `rss.url`、`rss.label`、`rss.ariaLabel` | <https://blog.fivk.cn/feed/> |
| ICP 备案号 | `footer.icp.label` | `黔ICP备2022009864号-1` |
| ICP 查询地址 | `footer.icp.url` | <https://beian.miit.gov.cn/> |
| 公安备案号 | `footer.police.label` | `贵公网安备 52262702000070号` |
| 公安备案查询地址 | `footer.police.url` | <https://beian.mps.gov.cn/#/query/webSearch?code=52262702000070> |

### 示例 1：更换头像、签名或简介

找到 `profile` 这一段，只改引号里的内容：

```ts
profile: {
  name: 'Fivk',
  avatar: {
    src: 'https://q1.qlogo.cn/g?b=qq&nk=11470226&s=640', // 换成新的头像地址
    alt: 'Fivk 的头像',
    fallback: 'F', // 头像加载失败时显示的首字母
  },
  signature: '记录生活，探索技术，保持热爱。',
  intro: '一个喜欢探索技术、记录生活和发现美好事物的人。',
  motto: 'STAY CURIOUS. KEEP CREATING.',
},
```

如果需要更换昵称，请同时修改 `profile.name` 和 `footer.copyrightName`，并在 `index.html` 中同步修改 `author`、JSON-LD 中的名字（一般保持 `Fivk` 即可）。

### 示例 2：修改网站入口

三个入口位于 `sites` 数组中。`id` 用于标识与样式钩子（`blog` / `gallery` / `openlist` 分别对应博客、相册、文件空间），通常不需要改；改名称、简介与地址即可：

```ts
sites: [
  {
    id: 'blog',
    name: 'Fivk Blog',
    description: '记录技术、生活与日常思考。',
    url: 'https://blog.fivk.cn/',
    icon: 'notebook-pen', // 可选：notebook-pen / images / folder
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
],
```

> 现在页面上已经不再显示 `BLOG / GALLERY / OPENLIST` 等英文类别标签，卡片直接由图标、名称与简介构成。

### 示例 3：修改 RSS 订阅地址或小节标题

```ts
sections: {
  about: '关于我',
  sites: '我的网站',
  posts: '最近文章',
},

rss: {
  label: 'RSS',
  url: 'https://blog.fivk.cn/feed/', // 订阅链接 + 构建快照与实时读取共用的 RSS 地址
  liveMode: 'public-proxy', // 默认：公共跨域代理，零配置；'same-origin' 需 Nginx 代理；'off' 关闭实时读取
  livePath: '/rss-feed', // liveMode 为 'same-origin' 时使用的同源路径
  ariaLabel: '订阅 Fivk Blog 的 RSS',
},
```

“最近文章”里的三篇文章**不需要手动维护**：

- **默认（`liveMode: 'public-proxy'`）**：`npm run build` 会抓取一次 RSS 写入 `src/data/posts.json` 并预渲染进页面作为首屏与兜底；访客打开页面后，浏览器依次请求公共跨域代理 `rss2json`、`allorigins` 读取最新 RSS，取发布时间最新三篇并原地更新列表。因此博客发文后**无需重新构建**，访客刷新页面即可看到，也不需要任何服务器配置。
- **更稳定的可选项（`liveMode: 'same-origin'`）**：改为通过自己站点的 `rss.livePath`（默认 `/rss-feed`）读取，需要按第八节在 Nginx 添加一次同源反向代理；不依赖第三方服务。
- **关闭实时读取（`liveMode: 'off'`）**：页面不发起任何额外请求，只显示构建快照；博客发文后需重新 `npm run build` 并上传。
- **公共代理失败时**：如果 `rss2json` 和 `allorigins` 都失败或超时，页面安静保留构建快照，不空白、不出现未捕获错误。
- 如果更换了博客或 RSS 地址，公共代理地址会根据 `rss.url` 自动拼接，只需改 `rss.url`；如果使用 `same-origin`，还要同步修改 `deploy/nginx-rss-proxy.conf`（以及线上 Nginx 配置）中的 `proxy_pass` 目标。

### 示例 4：修改备案信息

```ts
footer: {
  copyrightName: 'Fivk.',
  icp: {
    label: '黔ICP备2022009864号-1',
    url: 'https://beian.miit.gov.cn/',
  },
  police: {
    label: '贵公网安备 52262702000070号',
    url: 'https://beian.mps.gov.cn/#/query/webSearch?code=52262702000070',
  },
},
```

注意：

- 备案号采用官方标准格式，**没有方括号**：ICP 备案为“省简称 + ICP备 + 编号 + 号-序号”，公安联网备案为“省简称 + 公网安备 + 空格 + 编号 + 号”。
- 修改备案号时请保持文字完整准确，两边链接与备案号一一对应。
- 页脚版权年份不需要手动修改，由 JavaScript 自动获取。
- 修改代码时请保留英文引号、逗号和花括号；如果不小心改坏，可以执行 `npm run typecheck` 查看具体哪一行有语法错误。

### 示例 5：修改顶部文字、配色或字体

- 顶部 `PERSONAL HOMEPAGE`：`site.ts` 中的 `meta.headerLabel`。
- 主题配色：`src/styles/global.css` 最上方 `:root` 中的 `--bg`、`--surface`、`--ink`、`--ink-muted`、`--accent`、`--line` 等变量。
- 字体：`src/main.tsx` 引入本地字体包，`src/styles/global.css` 中的 `--font-sans`、`--font-mono` 定义字体栈。
- 网站标题、SEO 描述、分享封面与 JSON-LD：位于根目录 `index.html`；修改后在 `npm run build` 时会一起进入预渲染产物。

---

## 六、Git 管理

项目使用简单的 Git Flow 思路管理版本：

| 分支 | 用途 |
| --- | --- |
| `main` | 稳定版本，始终保持可以发布的代码 |
| `develop` | 日常集成分支，发布后与 `main` 保持同步 |
| `feature/*` | 功能开发分支，例如 `feature/homepage`、`feature/rss-seo-refresh`、`feature/auto-sync`、`feature/live-rss` |
| `fix/*` | 问题修复分支，例如 `fix/mobile-layout` |

提交信息遵循 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/) 规范，常用前缀：

- `feat:` 新功能
- `fix:` 修复问题
- `style:` 样式与视觉调整
- `docs:` 文档更新
- `chore:` 初始化、构建、发布等杂项

### 常用命令

| 命令 | 作用 |
| --- | --- |
| `git status` | 查看当前分支、哪些文件被修改或还未被跟踪 |
| `git add .` | 把全部修改暂存，准备提交 |
| `git add src/config/site.ts` | 只暂存某一个文件 |
| `git commit -m "feat: 更新个人头像"` | 提交并填写说明 |
| `git log --oneline --decorate --graph` | 以简洁分支图查看提交记录 |
| `git branch` | 查看本地分支，当前分支前会带 `*` |
| `git switch develop` | 切换到已有分支 `develop` |
| `git switch -c feature/new-feature` | 新建并切换到一个新分支 |
| `git tag` | 查看所有版本标签 |
| `git show v1.3.0` | 查看 v1.3.0 标签对应的提交信息 |

### 日常修改流程示例

```bash
# 1. 从 develop 创建一个新分支
git switch develop
git switch -c feature/update-profile

# 2. 修改 src/config/site.ts 等文件，然后检查与提交
git status
git add .
git commit -m "feat: 更新个人介绍"

# 3. 回到 develop 合并功能分支
git switch develop
git merge --no-ff feature/update-profile -m "chore: 合并个人介绍更新"

# 4. 测试无误后合并到 main，并打上新版本标签（例如 v1.3.1）
git switch main
git merge --no-ff develop -m "chore: 发布 v1.3.1"
git tag -a v1.3.1 -m "v1.3.1"
git switch develop
git merge --ff-only main
```

版本记录：

- `v1.4.0`：新增默认的零配置实时读取——页面加载后浏览器通过公共跨域代理（rss2json 优先，allorigins 备选）读取最新 RSS 并更新三篇文章，只 `npm run build` + 上传 `dist/` 即可自动同步；`rss.liveMode` 支持 `'public-proxy'`（默认）/ `'same-origin'`（可选 Nginx 代理）/ `'off'`。
- `v1.3.1`：默认改回纯静态方式——`npm run build` 后直接上传 `dist/` 即可，不需要 Nginx 配置或定时任务；实时读取 RSS 改为 `rss.liveUrl` 可选项（默认留空、页面不发起额外请求）。
- `v1.3.0`：首页每次访问通过同源 `/rss-feed` 代理实时读取 RSS 更新文章，不再需要定时任务；保留预渲染快照作首屏、SEO 与兜底。
- `v1.2.1`：可选定时任务的默认频率改为每天一次（服务器时间 04:30）；补充手动部署说明与上传命令（包含隐藏标记）。
- `v1.2.0`：新增 RSS 自动同步与安全部署（变化检测、并发锁、备份轮转、校验失败回滚、systemd 定时器）。
- `v1.1.1`：网站标题改为中文“Fivk 的个人主页”，同步更新分享标题与结构化数据。
- `v1.1.0`：首页展示最新三篇文章、移除数字序号标注、完善 SEO 与预渲染、备案信息改为标准格式。
- `v1.0.0`：首个正式版本（基础个人主页、三个网站入口、RSS 胶囊按钮、版权与备案）。

> 当前仓库只有本地记录，尚未配置远程仓库。如果以后推送到 GitHub / Gitee 等平台，再执行 `git remote add origin <远程仓库地址>` 和 `git push -u origin main`、`git push --tags` 即可。

---

## 七、部署说明（Linux + Nginx 静态网站）

本项目构建后是一组纯静态文件（HTML、CSS、JS、字体、图片、`robots.txt`、`sitemap.xml`），任何静态 Web 服务器都可以托管。下面以 Ubuntu / Debian 系统的 Nginx 为例，说明在 **https://fivk.cn/** 首次部署的完整流程。

> **最简部署只需两步：本地 `npm run build` → 把 `dist/` 上传到站点根目录。** 不需要配置 RSS 代理或定时任务，也不需要改 Nginx 配置。`npm run build` 已把最新三篇预渲染进页面；访客打开页面后，浏览器还会通过公共跨域代理自动读取最新 RSS（有新文章刷新即可见）。只有想改为不依赖公共代理的同源 `/rss-feed` 代理（第八节）时，才需要额外改一次 Nginx。以下命令仅为操作说明，请在你确认要上线时再登录服务器执行；修改已有服务器前，务必先备份原网站文件与 Nginx 配置。
>
> **文章更新方式**：默认浏览器实时读取会在访客刷新页面时显示博客最新三篇，**通常不需要因为博客发文而重新构建**；重新构建上传只会把首屏/SEO 快照也一并更新。上传时使用 `scp -r ./dist/.`，可连同隐藏文件 `.fivk-homepage` 一起上传。

### 第 1 步：在本地执行生产构建

```bash
cd fivk-homepage
npm ci
npm run build
```

构建过程会：

1. 联网抓取 Fivk Blog RSS 的最新三篇文章（失败时自动沿用 `src/data/posts.json` 中上一次的数据）；
2. 执行 TypeScript 检查并打包；
3. 把首页预渲染成完整 HTML 写入 `dist/index.html`，并写入内部构建标记 `dist/.fivk-homepage`（自动同步用于判断版本）。

构建完成后，`dist/` 目录大致如下：

```text
dist/
├── .fivk-homepage          # 内部构建标记（文章签名、构建时间、最新三篇）
├── assets/                 # 带哈希的 JS、CSS 与字体文件
├── apple-touch-icon.png    # iOS 主屏幕图标
├── favicon.svg
├── index.html              # 已包含预渲染内容的首页
├── og-image.jpg            # 社交分享封面
├── robots.txt
└── sitemap.xml
```

如果你的构建机无法访问博客 RSS，可以用 `SKIP_RSS_FETCH=1 npm run build` 直接使用仓库中已提交的 `src/data/posts.json` 快照完成构建（PowerShell 写法见第四节）。上线前可以在本地执行 `npm run preview` 确认最终效果。

### 第 2 步：上传 `dist` 目录到服务器

在本地把构建产物上传到服务器的临时目录（把 `user` 和 `你的服务器IP` 换成实际值）。推荐用 `./dist/.`，这样会连同隐藏文件 `.fivk-homepage` 一起上传（`./dist/*` 不包含隐藏文件；该标记只供可选的自动同步脚本识别版本，普通静态部署漏掉也不影响页面）：

```bash
ssh user@你的服务器IP "rm -rf /tmp/fivk-dist && mkdir -p /tmp/fivk-dist"
scp -r ./dist/. user@你的服务器IP:/tmp/fivk-dist/
```

登录服务器，把文件复制到网站目录：

```bash
ssh user@你的服务器IP
sudo mkdir -p /var/www/fivk.cn

# 如果 /var/www/fivk.cn 已经存在并且有旧网站，先备份：
# sudo cp -a /var/www/fivk.cn /var/www/fivk.cn.bak-$(date +%F)

sudo rsync -a --delete /tmp/fivk-dist/ /var/www/fivk.cn/
sudo chown -R www-data:www-data /var/www/fivk.cn
```

### 第 3 步：配置 Nginx（首次搭建站点时需要）

> 如果站点已经能正常访问，**只需要上传 `dist/` 覆盖即可，不用改任何 Nginx 配置**；下面的完整配置供首次搭建参考。其中不包含 RSS 代理，默认的公共代理模式不需要它，只有以后切换为 `liveMode: 'same-origin'` 时才需要添加。

如果还没有安装 Nginx：

```bash
sudo apt update
sudo apt install -y nginx
```

新建站点配置：

```bash
sudo nano /etc/nginx/sites-available/fivk.cn
```

写入以下内容（和预渲染、SEO 配置完全兼容）：

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name fivk.cn;

    root /var/www/fivk.cn;
    index index.html;

    # 单页应用：任何未命中的路径都返回已经预渲染的首页
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 带哈希的构建资源可以长期缓存
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    # 首页不缓存，保证重新部署后立即生效
    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    # 不对外暴露 .fivk-homepage 等以点开头的内部文件（.well-known 用于证书验证，保留）
    location ~ /\.(?!well-known/) {
        deny all;
    }

    # 开启压缩
    gzip on;
    gzip_min_length 1024;
    gzip_types text/css application/javascript application/json image/svg+xml application/xml text/plain;
}
```

> **宝塔面板**：默认部署不需要改 Nginx 配置，也不需要计划任务——本地 `npm run build` 后把 `dist/` 里的文件上传覆盖到站点根目录（例如 `/www/wwwroot/fivk.cn`）即可；访客打开页面时会通过公共跨域代理自动读取最新文章。只有想把实时读取改为同源代理（不依赖第三方）时，才需要按第八节把 `deploy/nginx-rss-proxy.conf` 的片段粘贴到 `server { ... }` 内，并把 `rss.liveMode` 改为 `'same-origin'`。

启用站点并检查配置：

```bash
sudo ln -s /etc/nginx/sites-available/fivk.cn /etc/nginx/sites-enabled/fivk.cn
sudo nginx -t
sudo systemctl reload nginx
```

如果默认站点占用 80 端口导致冲突，可以移除默认站点链接后再重载：

```bash
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

此时请确认：

- 域名的 DNS **A 记录**已指向这台服务器 IP；
- 云服务器安全组和系统防火墙已放行 80 与 443 端口，例如：`sudo ufw allow 'Nginx Full'`。

### 第 4 步：配置 HTTPS 证书

使用 Certbot 自动申请并续期 Let's Encrypt 免费证书：

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d fivk.cn
```

按提示输入邮箱并同意条款。Certbot 会自动修改 Nginx 配置，启用 443 端口并设置 HTTP 跳转到 HTTPS。

检查自动续期是否正常：

```bash
sudo certbot renew --dry-run
```

完成后可用下面的命令确认站点状态：

```bash
curl -I https://fivk.cn/
curl -I https://fivk.cn/sitemap.xml
sudo systemctl status nginx
```

### 第 5 步：后续更新网站

以后修改页面代码、样式、文案或 `site.ts` 时，在本地执行 `npm run build` 并重复“上传 + 替换文件”即可，不需要重启 Nginx。**博客日常发布新文章一般不需要重新构建或上传**：访客刷新首页时，浏览器会通过公共跨域代理自动读取最新三篇；如果想连同首屏/SEO 静态快照一起更新，也可以顺手重新构建上传：

```bash
# 本地：重新构建并上传（构建时会自动刷新 RSS 最新文章；带隐藏文件 .fivk-homepage）
npm run build
ssh user@你的服务器IP "rm -rf /tmp/fivk-dist && mkdir -p /tmp/fivk-dist"
scp -r ./dist/. user@你的服务器IP:/tmp/fivk-dist/

# 服务器：先备份旧版本，再替换文件
ssh user@你的服务器IP
sudo cp -a /var/www/fivk.cn /var/www/fivk.cn.bak-$(date +%F-%H%M)
sudo rsync -a --delete /tmp/fivk-dist/ /var/www/fivk.cn/
sudo chown -R www-data:www-data /var/www/fivk.cn
```

说明：

- `assets/` 下的文件名带内容哈希，可以放心使用长期缓存；`index.html` 已设为 `no-cache`，更新后访问即可拿到新版本。
- 默认公共代理模式下，访客每次打开页面都会读取最新 RSS 并更新“最近文章”，所以博客发文不用重新构建或上传；构建快照只影响首屏瞬间、SEO 与代理失败时的兜底。
- 修改页面代码、样式或文案后仍需手动构建上传。若同时启用了第八节的可选定时快照任务，可临时在 `/etc/fivk-sync.env` 设 `AUTO_SYNC_FORCE=1` 并 `sudo systemctl start fivk-sync.service`，完成后改回 `0`。
- 只有修改了 Nginx 配置时才需要执行 `sudo nginx -t && sudo systemctl reload nginx`。
- 如果配置了 CDN，更新静态资源后请刷新首页及 `sitemap.xml` 缓存；公共代理请求的是第三方域名，不受站点 CDN 影响。
- 如果改用了 `'same-origin'`，请确认 CDN 不缓存 `/rss-feed`（代理响应带 `Cache-Control: no-store`），并用 `curl -I https://fivk.cn/rss-feed` 验证返回 `200` 与 `application/rss+xml`。

---

## 八、RSS 实时读取与同步方案

从 v1.4.0 起，默认就能实现“**只 `npm run build` 再上传 `dist/`，访客打开页面自动同步最新文章**”：

- 构建时抓取一次 RSS 并预渲染三篇文章，负责首屏、SEO 与读取失败兜底；
- 页面加载后，浏览器按 `rss.liveMode`（默认 `'public-proxy'`）通过公共跨域代理读取博客最新 RSS，有新文章就原地更新日期、标题与链接；
- 不需要配置 Nginx、不需要定时任务、不需要把项目放到服务器上运行。

### 1. 三种实时读取方式（`src/config/site.ts` → `rss.liveMode`）

| `liveMode` | 行为 | 需要配置吗 | 适合情况 |
| --- | --- | --- | --- |
| `'public-proxy'`（默认） | 浏览器依次请求 rss2json、allorigins 公共跨域代理读取 `rss.url` | 不需要，上传 `dist/` 即可 | 想省事、零配置；文章更新后访客刷新即可见 |
| `'same-origin'` | 浏览器请求自己站点的 `rss.livePath`（默认 `/rss-feed`），由 Nginx 转发到博客 RSS | 需要在 Nginx 加一次反向代理（见第 2 小节） | 追求最高稳定性、不想依赖第三方代理 |
| `'off'` | 不发起任何实时请求，只展示构建时快照 | 不需要 | 完全离线或想彻底去掉第三方请求 |

默认工作流程（`'public-proxy'`）：

```text
访客打开 https://fivk.cn/
  ↓
第 1 步：直接显示构建时预渲染的三篇文章（不等待网络，SEO 与禁用 JS 也能看到）
  ↓
第 2 步：页面 JS 依次请求公共跨域代理（10 秒超时、cache: no-store）
        ① api.rss2json.com（返回 JSON，约 3 秒）
        ② api.allorigins.win（返回原始 XML，作为备选）
  ↓
第 3 步：解析 JSON / XML，按发布时间倒序取最新三篇
  ↓
第 4 步：与当前列表不同则原地更新日期、标题与链接；相同则不变
  ↓
全部来源失败或超时：安静保留预渲染的三篇文章，不出现空白、404 或未捕获错误
```

- 公共代理只接收公开的博客 RSS 地址，不发送访客隐私信息；浏览器会直接连接第三方代理域名。
- `rss2json` 返回的时间是 UTC，前端已按 UTC 解析后再按北京时间显示，与构建脚本的日期一致。
- 每次打开或刷新首页都会重新读取（`cache: 'no-store'`），博客刚发布的新文章刷新即可见，只取决于博客 RSS 与代理的响应速度。
- 原始 RSS 顺序不一定是时间顺序（前面可能有置顶的归档文章），前端与构建脚本都会按 `pubDate` 倒序排序后再取最新三篇。
- 公共免费代理可能偶尔变慢、限流或临时不可用；此时页面仍显示构建快照，完全不影响访问与 SEO。若长期更在意稳定性，建议改用下面的 `'same-origin'`。

### 2. 开启同源代理（可选，更稳定）

1. 把 `src/config/site.ts` 中的 `rss.liveMode` 改为 `'same-origin'`（`livePath` 保持 `'/rss-feed'`），本地执行 `npm run build` 并重新上传 `dist/`。
2. 在 Nginx 添加反向代理：复制 `deploy/nginx-rss-proxy.conf` 里的 `location = /rss-feed { ... }` 整段；宝塔面板：网站 → fivk.cn → 设置 → 配置文件，粘贴到 `server { ... }` 内保存（宝塔会自动重载 Nginx）。
3. 验证：`curl -I https://fivk.cn/rss-feed` 应返回 `HTTP/1.1 200 OK` 与 `Content-Type: application/rss+xml; charset=UTF-8`。

代理片段内容：

```nginx
location = /rss-feed {
    if ($request_method !~ ^(GET|HEAD)$) {
        return 405;
    }

    proxy_pass https://blog.fivk.cn/feed/;
    proxy_ssl_server_name on;
    proxy_set_header Host blog.fivk.cn;
    proxy_set_header User-Agent "FivkHomepage/1.0 (+https://fivk.cn/)";
    proxy_connect_timeout 5s;
    proxy_read_timeout 10s;
    add_header Cache-Control "no-store" always;
}
```

- 这个 location 只转发到固定的博客 RSS 地址，不接受外部 URL，不是开放代理，并且只允许 GET / HEAD。
- 本地开发与预览不用改 Nginx：`liveMode: 'same-origin'` 时，`vite.config.ts` 已为 `server.proxy` 和 `preview.proxy` 配好同样的本地代理。
- 如果更换了 `livePath` 路径，Nginx 的 location 与 Vite 代理键也要一起改；如果博客 RSS 换了地址，同时修改 `rss.url` 与 `proxy_pass`。
- 如果站点前有 CDN：`/rss-feed` 响应已带 `Cache-Control: no-store`，请确认 CDN 不缓存该路径，否则可能读到旧内容；首页 `index.html` 保持 `no-cache`。

### 3. 为什么不让浏览器直接读 `https://blog.fivk.cn/feed/`

浏览器跨域读取响应需要博客返回 `Access-Control-Allow-Origin` 响应头，目前博客 RSS 没有这个头，直接 `fetch` 会被 CORS 拦截并在控制台报错。因此：

- 默认用公共跨域代理（`rss2json` 返回 JSON，`allorigins` 返回原始 XML），零配置即可读取；代价是依赖第三方服务的可用性与速度（实测 `rss2json` 约 3 秒；`allorigins` 偶尔较慢，仅作备选）。
- 追求稳定时用同源 `/rss-feed` 反向代理：不改博客站点、不依赖第三方，只需一次性粘贴 Nginx 片段。
- 第三方服务实测参考：`rss2json` 正常约 3 秒且有 CORS；`allorigins` 约 7 秒且偶尔超时；`codetabs` 返回 521；`corsproxy` 需要付费 Key；`feed2json` 无 CORS 头。因此默认只用前两个并带失败回退。

### 4. 可选：关闭实时读取或自动刷新构建快照

- `liveMode: 'off'`：不发起任何 RSS 请求，只显示构建快照；博客发新文章后重新 `npm run build` 并上传 `dist/`。
- `npm run rss`：只联网刷新本地 `src/data/posts.json` 快照（不构建、不上传）。
- `npm run build`：抓取一次 RSS 快照 → 类型检查 → 构建 → 预渲染；重新上传 `dist/` 后，首屏与 SEO 内容也会更新。
- `npm run sync`：快照有变化或线上落后时自动构建并安全部署（需配置 `AUTO_SYNC_DEPLOY_DIR`）；不配置则只更新本地 `dist/`，适合手动跑一次。
- 服务器定时自动刷新：`deploy/fivk-sync.timer` 默认每天 04:30（服务器本地时区）运行一次，配套 `fivk-sync.service` 与 `fivk-sync.env.example`；包含并发锁、目标保护、最近 5 份备份、部署后本地/线上校验和失败自动回滚。配置后，即使 `liveMode: 'off'`，首页与 SEO 快照也会每天自动更新。

可选定时任务的环境变量：


| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `AUTO_SYNC_DEPLOY_DIR` | 空 | 站点静态文件目录（宝塔一般为 `/www/wwwroot/fivk.cn`，须与 Nginx `root` 一致）；不配置则不部署 |
| `AUTO_SYNC_VERIFY_URL` | 空 | 部署后校验的线上地址，生产建议 `https://fivk.cn/`；设为 `off` 可关闭 |
| `AUTO_SYNC_DEPLOY_INIT` | `0` | 首次接管已有内容的目录时设为 `1`，成功后改回 `0` |
| `AUTO_SYNC_FORCE` | `0` | 设为 `1` 强制执行构建与部署（改了页面代码后刷新线上可用，完成后改回 `0`） |
| `AUTO_SYNC_KEEP_BACKUPS` | `5` | 保留最近多少个部署备份（在 `.sync/backups/`） |
| `AUTO_SYNC_STATE_DIR` | 项目下 `.sync` | 锁、日志、备份的存放目录，一般不用改 |
| `RSS_FEED_URL` | `https://blog.fivk.cn/feed/` | 临时覆盖订阅源地址 |

宝塔/服务器启用可选定时的简要步骤：把项目放到 `/opt/fivk-homepage` 并安装 Node.js 22；`npm ci` 后执行 `npm run build`；复制 `deploy/fivk-sync.service`、`deploy/fivk-sync.timer` 到 `/etc/systemd/system/`，复制 `deploy/fivk-sync.env.example` 到 `/etc/fivk-sync.env` 并按上表填写（宝塔 Nginx 的 `root` 通常为 `/www/wwwroot/fivk.cn`，Nginx 用户组通常为 `www`，与 README 中的 `www-data` 不同时请同步修改 unit 文件）；首次接管执行一次 `AUTO_SYNC_DEPLOY_INIT=1 node scripts/auto-sync.mjs`，之后执行 `sudo systemctl daemon-reload && sudo systemctl enable --now fivk-sync.timer`。日志在 `.sync/auto-sync.log`，`sudo systemctl start fivk-sync.service` 可立即手动触发一次。也可以完全跳过这一段。

---

## 九、SEO 配置

从 v1.1.0 起，项目对 SEO 做了系统完善，覆盖基础元信息、社交分享、结构化数据、站点地图以及搜索引擎可读的预渲染内容。

### 1. 基础元信息（`index.html`）

- **Title**：`Fivk 的个人主页`（浏览器标签页、搜索结果与分享卡片统一使用中文标题，不使用英文标题）
- **Meta Description**：包含“Fivk 的个人主页”“记录生活，探索技术，保持热爱”以及 Blog、Gallery、OpenList 等信息
- **Meta Keywords**：`Fivk`、`Fivk 个人主页`、各子站名称与“个人博客”等核心词
- **Author / Robots**：`Fivk`、`index, follow, max-image-preview:large`
- **Canonical URL**：`https://fivk.cn/`
- **语言**：`<html lang="zh-CN">`
- **移动与转码兼容**：`applicable-device=pc,mobile`、`Cache-Control: no-transform`、`Cache-Control: no-siteapp`
- **Favicon**：`favicon.svg` 与 `apple-touch-icon.png`（180×180）
- **主题色**：`#0B0D0F`
- **RSS 发现**：`<link rel="alternate" type="application/rss+xml" href="https://blog.fivk.cn/feed/">`

### 2. 社交分享

- 分享封面：`public/og-image.jpg`，尺寸 **1200×630**，深色极简设计，包含头像、`Fivk.`、签名、简介与 `fivk.cn`；构建时会复制到 `dist/og-image.jpg`。
- **Open Graph**：`og:type`、`og:locale`、`og:site_name`、`og:title`、`og:description`、`og:url`、`og:image`、`og:image:type`、`og:image:width`、`og:image:height`、`og:image:alt`。
- **Twitter / X Card**：`summary_large_image`，包含标题、描述、图片与图片替代文字。

### 3. 结构化数据（JSON-LD）

`index.html` 中内嵌 `application/ld+json`，使用 `@graph` 描述：

- `WebSite`：站点名称、网址、描述、语言；
- `ProfilePage`：个人主页类型、关联的站点与 `Person`、页面主图；
- `Person`：姓名 `Fivk`、简介、头像（640×640）以及三个个人网站地址；
- `ImageObject`：分享封面 1200×630。

内容只使用真实资料，没有编造职业头衔、学历或荣誉。

### 4. 爬虫与预渲染

- `public/robots.txt` 允许抓取并声明 `Sitemap: https://fivk.cn/sitemap.xml`。
- `public/sitemap.xml` 包含首页 `<loc>https://fivk.cn/</loc>` 与更新日期。
- **构建时预渲染**：`npm run build` 的最后一步会把完整首页内容写入 `dist/index.html`。因此即使用户禁用 JavaScript，也能直接看到标题、介绍、三个网站入口、三篇最新文章、版权与备案信息；搜索引擎抓取到的不是空的 `<div id="root"></div>`。
- 浏览器加载页面后由 `src/main.tsx` 使用 `hydrateRoot` 接管，悬停、点击、RSS、年份更新等交互与普通 React 应用一致。默认会按 `rss.liveMode`（`'public-proxy'`）请求公共跨域代理更新“最近文章”；对网页抓取、搜索引擎与禁用 JavaScript 的环境没有影响。
- 搜索引擎与禁用 JavaScript 的环境看到的是构建时的预渲染内容（含当时最新三篇）；博客发文后访客刷新即可通过浏览器实时读取看到新文章，如需让首屏/SEO 快照也更新，可重新 `npm run build` 上传或启用第八节的可选自动同步。代理超时或不可用时不影响预渲染内容。

### 5. 上线后的建议操作

1. 部署后访问 `https://fivk.cn/robots.txt` 与 `https://fivk.cn/sitemap.xml`，确认都可以正常打开。
2. 在 Google Search Console、Bing Webmaster Tools 以及百度搜索资源平台提交站点并添加 `sitemap.xml`。
3. 使用这些平台的“网址检查 / 抓取测试”查看渲染后的 HTML，应能看到完整的中文正文与三篇文章标题。
4. 如果以后修改了网站标题或描述，请同步更新 `index.html` 中的 `<title>`、description、Open Graph、Twitter 与 JSON-LD，保持各处一致。

---

## 十、性能与质量说明

- 页面只有一个首页，没有路由库、状态管理库、UI 组件库或动画库。
- 字体只打包实际使用的两个可变字体，通过 `unicode-range` 按需加载，不请求第三方字体 CDN。
- 头像使用给定的 640px 地址，并设置了明确的显示尺寸、`referrerPolicy="no-referrer"`，加载失败时自动显示首字母 `F` 占位。
- 头像来源使用 `preconnect` / `dns-prefetch` 预连接，加快首屏头像显示。
- “最近文章”首屏是构建时写入页面的静态内容，不阻塞首屏；默认页面加载后在后台请求公共跨域代理（`rss2json` 优先，约 3 秒；失败再试 `allorigins`，每个来源 10 秒超时、`cache: 'no-store'`），有新文章才更新 DOM；不直接请求博客（博客无 CORS 头），不依赖站点侧接口或框架。
- 所有实时来源失败时安静回退到预渲染快照，页面不会空白或出现未捕获错误；如果不想依赖第三方代理，可把 `liveMode` 改为 `'same-origin'`（需 Nginx 片段）或 `'off'`。
- 可选的自动部署只写入有变化的静态文件，先资源、后 `index.html`、最后清理旧文件；每次部署前自动备份并保留最近 5 份，失败自动回滚。
- 分享封面为 JPEG（约 68 KB），避免使用过大的图片影响分享抓取。
- 所有外部链接均使用 `target="_blank"` 与 `rel="noopener noreferrer"`。
- 页面使用语义化结构：`header`、`main`、`section`、`article`、`nav`、`footer`，标题层级为 `h1 → h2 → h3`。
- 支持键盘操作，`Tab` 顺序与视觉顺序一致；卡片和文章行聚焦时显示强调色轮廓。
- 动画克制，并完整支持 `prefers-reduced-motion: reduce`。
- 无任何密钥、Token 或隐私配置写入代码仓库。

### 已验证项目

- `npm ci`、`npm run typecheck`、`npm run build` 通过；构建过程包含 RSS 抓取、首页预渲染与 `dist/.fivk-homepage` 构建标记。
- 在 375、390、430、768、1024、1440、1920 宽度下完成截图与布局检查，另补测 320、360、412、820、901、1280 宽度；共 13 种视口，均无横向滚动条、无内容溢出。
- 页面无控制台报错、警告或失败请求；预渲染 HTML 与客户端水合（hydration）一致。
- 自动化交互与 SEO 检查 **24/24 通过**：整卡点击、三篇文章各自跳转、RSS 链接独立跳转、两个备案链接、悬停反馈、Tab 聚焦顺序、头像失败占位、动态版权年份、减少动效偏好、禁用 JavaScript 时内容完整、JSON-LD 与静态资源等。
- RSS 脚本检查：原始条目未按时间排序时仍正确取最新三篇；抓取失败时沿用上次数据且不中断构建；文章无变化时不改写 `posts.json`。
- 默认零配置实时读取端到端检查 **4/4 通过**（浏览器 + 真实公共代理 + 路由模拟）：真实 `rss2json` 返回最新三篇且日期正确，只请求 `api.rss2json.com`（不请求 `/rss-feed` 或 `blog.fivk.cn`），无控制台错误；模拟博客新文章时无需重新构建即更新并正确显示北京时间日期；`rss2json` 失败时自动回退到 `allorigins` 原始 XML；两个来源都失败时保留预渲染三篇、手机端无溢出、无未捕获错误。
- 可选同源实时读取检查（`liveMode: 'same-origin'` 时）**7/7 通过**：浏览器只请求同源 `/rss-feed`；预渲染首屏后无需重新构建即可更新为模拟新文章；代理不可用或返回 HTML 时保留预渲染三篇；无控制台错误、水合警告或脚本异常。
- 页面回归：13 种视口 0 失败，交互与 SEO 24/24 通过。
- 可选自动同步端到端检查 **12/12 通过**（模拟 RSS + 临时部署目录 + 本地 HTTP 站点）：首次部署、无变化跳过、非空目录保护、显式接管与备份、备份轮转、校验失败自动回滚、恢复后补部署、并发锁、RSS 失败不改站点、首次失败清理半成品。
- `deploy/nginx-rss-proxy.conf` 仅为可选的同源实时读取提供；默认公共代理模式不需要粘贴任何 Nginx 片段。

---

## 十一、常见问题

**1. 执行 `npm install` 很慢或失败？**

检查网络连接，或临时切换 npm 镜像源，例如：

```bash
npm install --registry=https://registry.npmmirror.com
```

**2. 修改了 `site.ts`，页面没有变化？**

开发模式（`npm run dev`）保存后会自动刷新；如果运行的是 `npm run preview`，需要重新执行 `npm run build`，因为预览服务读取的是 `dist/` 里的构建产物。修改页面代码、样式、文案或 `site.ts` 后，请手动执行 `npm run build` 并重新上传 `dist/`。默认页面加载后会实时读取 RSS，所以博客发文通常不需要重新构建。

**3. “最近文章”没有更新？**

默认情况下，访客每次打开或刷新首页，浏览器都会通过公共跨域代理读取最新 RSS 并更新“最近文章”，所以博客发文后访客刷新即可看到，不需要重新构建。排查顺序：

- **确认新文章已经出现在博客 RSS 里**：浏览器直接打开 `https://blog.fivk.cn/feed/`，看新文章是否在其中（博客缓存插件可能延迟输出）。最新三篇按 `pubDate` 倒序选取，不是 RSS 原始顺序。
- **确认实时读取没有被关闭**：`src/config/site.ts` 中 `rss.liveMode` 默认是 `'public-proxy'`；如果改成了 `'off'`，页面只显示构建快照，需要重新 `npm run build` 并上传，或改回实时模式。
- **检查公共代理是否可访问**：打开浏览器开发者工具 Network 面板，刷新页面，应看到发往 `api.rss2json.com` 的请求；如果失败，代码会自动再请求 `api.allorigins.win`。公共免费代理可能偶尔变慢或限流，稍后刷新或改用同源代理即可。
- **想更稳定、不依赖公共代理**：把 `rss.liveMode` 改为 `'same-origin'`，重新构建上传，并按第八节在 Nginx 配置一次 `/rss-feed` 反向代理。之后排查可执行 `curl -I https://fivk.cn/rss-feed`，应返回 `200` 且 `Content-Type` 为 `application/rss+xml`。
- **想让首屏/SEO 的静态快照也更新**：重新执行 `npm run build` 并上传 `dist/`（或在本地执行 `npm run rss` 先刷新 `src/data/posts.json` 再构建）。
- 所有来源都失败时页面仍会显示预渲染的三篇快照，不会报错或空白，只是暂时停留在构建时的文章。

**4. 头像不显示，只显示字母 F？**

头像加载失败时，页面会自动显示首字母占位。请检查 `profile.avatar.src` 能否从公网访问，或换一个稳定可访问的图片地址（更换后如果修改了 `index.html` 中的头像引用，也请一并更新）。

**5. 年份需要每年手动改吗？**

不需要。预渲染的 HTML 会带上构建当年的年份，用户访问时 JavaScript 会自动更新为当前年份，跨年也无需重新构建。

**6. 如何调整主题颜色？**

打开 `src/styles/global.css`，修改最上方 `:root` 里的颜色变量（如 `--bg`、`--surface`、`--ink`、`--accent`、`--line`）即可。改完后可以同步更新 `index.html` 中的 `theme-color`。

**7. 部署后打开是空白页或样式错乱？**

确认服务器上的 `/var/www/fivk.cn` 中包含 `index.html`、`assets/`、`og-image.jpg`、`apple-touch-icon.png`、`favicon.svg`、`robots.txt`、`sitemap.xml`，并且 Nginx 的 `root` 路径正确。检查浏览器开发者工具的 Console 与 Network 面板看是否有 404。本项目使用相对路径 `base: './'`，放在域名根目录或子目录都能加载资源。

**8. 分享到社交平台时没有显示封面？**

确认 `https://fivk.cn/og-image.jpg` 可以从公网访问，且分享平台抓取的是 `index.html` 中 `og:image` 指定的绝对地址。部分平台对旧缓存更新较慢，可以使用平台的调试工具重新抓取。

**9. 我可以把 `dist/` 提交到 Git 吗？**

不建议。`.gitignore` 已经忽略了 `dist/`、`.sync/` 与日志，它们每次构建或运行都会重新生成；Git 只保存源码、脚本和 `src/data/posts.json` 快照，部署时重新构建即可。

**10. 可选的定时快照任务安全吗？会不会误删网站文件？**

部署前脚本会校验路径：拒绝磁盘根目录与项目根目录；非空且没有 `.fivk-homepage` 标记的目录必须显式用 `AUTO_SYNC_DEPLOY_INIT=1` 确认一次才会接管。每次部署前都会把现有站点完整备份到 `.sync/backups/`，部署或线上校验失败时自动回滚；只清理部署目录里旧版本遗留的文件，并保留 `.well-known/`。请务必确认 `AUTO_SYNC_DEPLOY_DIR` 与 Nginx 的 `root` 完全一致，不要把其他网站目录填进去。

**11. 宝塔面板需要配置 `/rss-feed` 或计划任务吗？**

默认都不需要。只需本地 `npm run build` 后，把 `dist/` 里的文件上传覆盖到站点根目录（例如 `/www/wwwroot/fivk.cn`）；访客打开页面时会通过公共跨域代理自动读取最新文章。

只有想把实时读取改为同源代理（不依赖第三方、更稳定）时，才需要在宝塔中粘贴一次代理：先把 `src/config/site.ts` 的 `rss.liveMode` 改为 `'same-origin'` 并重新构建上传，然后到 网站 → fivk.cn → 设置 → 配置文件，在 `server { ... }` 内粘贴 `deploy/nginx-rss-proxy.conf` 的 `location = /rss-feed { ... }` 整段并保存。验证：`curl -I https://fivk.cn/rss-feed` 返回 `200` 且 `Content-Type: application/rss+xml; charset=UTF-8`。

---

## 十二、版本记录

版本号遵循语义化版本（Semantic Versioning），完整更新内容见 [CHANGELOG.md](./CHANGELOG.md)。

- `v1.4.0`：默认启用零配置实时读取——`npm run build` + 上传 `dist/` 后，访客打开页面时浏览器通过公共跨域代理（`rss2json` 优先，`allorigins` 备选）读取最新 RSS 并更新三篇文章；新增 `rss.liveMode`（`'public-proxy'` 默认 / `'same-origin'` 可选同源 / `'off'` 关闭）。
- `v1.3.1`：默认改回纯静态模式，`npm run build` 后直接上传 `dist/` 即可（不需要 Nginx 代理与定时任务）；实时读取 RSS 改为 `rss.liveUrl` 可选项，默认留空且页面不发出额外请求。
- `v1.3.0`：首页每次访问通过同源 `/rss-feed` 反向代理实时读取 RSS 并更新“最近文章”，不再需要定时任务；构建预渲染快照保留为首屏、SEO 与读取失败兜底；原定时快照能力保留为可选。
- `v1.2.1`：可选定时快照任务的默认频率改为每天一次（服务器时间凌晨 04:30）；上传命令包含隐藏文件 `.fivk-homepage`。
- `v1.2.0`：新增 RSS 自动同步与安全部署方案（按需构建、并发锁、目标保护、备份轮转、校验失败自动回滚、systemd 定时任务，初始频率为每 15 分钟）。
- `v1.1.1`：网站标题改为中文“Fivk 的个人主页”。
- `v1.1.0`：首页展示 RSS 最新三篇文章、移除数字序号标注、完善 SEO（预渲染、结构化数据、分享封面、站点地图）与标准格式备案信息。
- `v1.0.0`：首个正式版本，包含完整个人主页、三个网站入口、RSS 订阅入口、版权与备案信息、响应式适配及文档。
