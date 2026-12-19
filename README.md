# Fivk 个人主页（fivk.cn）

> 记录生活，探索技术，保持热爱。

这是 Fivk 的个人主页源码。它是一个**单页、轻量、深色极简**的个人数字名片，用来简单介绍自己，展示最新文章，并提供个人博客、相册和文件空间的访问入口。

- 线上地址：<https://fivk.cn/>
- 当前版本：**v1.2.1**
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
4. **最近文章**：展示 Fivk Blog RSS 中**按发布时间排序的最新三篇文章**。每行包含日期、文章标题和跳转箭头，整行可点击，点击后在新标签页打开博客原文。区块标题右侧保留一个低调的 `RSS` 文字链接，可直接打开订阅地址 <https://blog.fivk.cn/feed/>，它不是按钮，也不与文章点击冲突。文章数据由自动同步任务定期更新，见第八节。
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

> v1.1.0 已根据反馈移除旧版的 `01 / HOME`、`01 — ABOUT`、`02 — PLACES`、`3 ENTRIES`、`01 / BLOG` 等数字序号，并把页脚备案信息改为官方标准书写格式（去掉方括号）。v1.1.1 将网站标题统一改为中文“Fivk 的个人主页”。v1.2.0 新增 RSS 自动同步与安全部署能力，页面视觉保持不变。v1.2.1 将默认同步频率调整为每天凌晨 04:30 执行一次。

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

`npm run sync` 在这套构建流程之上实现自动同步：定时抓取 RSS → 只有文章变化（或线上落后）时才构建与部署 → 校验失败自动回滚。完整机制与服务器启用步骤见第八节。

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
│   ├── fivk-sync.service      # systemd 服务：执行一次自动同步
│   ├── fivk-sync.timer        # systemd 定时器：每天 04:30 检查一次
│   └── fivk-sync.env.example  # 自动同步环境变量模板（复制到 /etc/fivk-sync.env）
├── scripts/
│   ├── lib/
│   │   ├── rss.mjs            # RSS 解析、文章签名与 posts.json 读写
│   │   └── deploy.mjs         # 备份、原子部署、本地/线上校验与回滚
│   ├── auto-sync.mjs          # 自动同步入口（npm run sync）
│   ├── fetch-rss.mjs          # 抓取 RSS 最新三篇文章并生成 src/data/posts.json
│   └── prerender.mjs          # 构建时预渲染首页并写入 dist/.fivk-homepage 构建标记
├── src/
│   ├── components/
│   │   ├── Header.tsx       # 顶部：Fivk. / PERSONAL HOMEPAGE
│   │   ├── Profile.tsx      # 个人介绍：头像、昵称、签名、简介、英文小字
│   │   ├── SiteLinks.tsx    # “我的网站”区块与入口列表
│   │   ├── SiteCard.tsx     # 单个网站入口卡片（整卡可点击）
│   │   ├── LatestPosts.tsx  # “最近文章”：最新三篇文章与 RSS 文字链接
│   │   └── Footer.tsx       # 动态版权年份、ICP 备案、公安备案
│   ├── config/
│   │   └── site.ts          # 所有重要个人信息与链接（以后主要改这里）
│   ├── data/
│   │   └── posts.json       # 最新三篇文章快照（由脚本自动生成，不要手改）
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
├── vite.config.ts           # Vite 配置（base: './'，便于静态部署）
├── .gitignore               # Git 忽略规则
├── CHANGELOG.md             # 版本更新记录
└── README.md                # 本说明文档
```

各主要文件的作用：

| 文件 | 作用 |
| --- | --- |
| `src/config/site.ts` | **最常修改的文件**。头像、名称、签名、介绍、三个网站地址、RSS、小节标题、备案信息都在这里 |
| `src/components/LatestPosts.tsx` | 读取 `src/data/posts.json` 中的三篇文章并展示；同时渲染 RSS 订阅文字链接 |
| `src/components/Profile.tsx` | 头像加载失败时显示首字母 `F` 占位；预渲染页面中也能正确检测加载失败 |
| `src/components/SiteCard.tsx` | 卡片主链接通过 `::after` 铺满整张卡片，所以点击卡片任意位置都能进入对应网站 |
| `src/components/Footer.tsx` | 版权年份由 JavaScript 自动获取；客户端挂载后会从构建年份更新为访问时的当前年份 |
| `src/styles/global.css` | 开头集中定义了颜色、字体、间距等设计变量，修改配色只需改 `:root` |
| `src/data/posts.json` | 由 `scripts/fetch-rss.mjs` 自动生成，记录 `source`、`updatedAt` 和 `items`（最新三篇）；请勿手动编辑 |
| `scripts/auto-sync.mjs` | 自动同步入口：抓取 RSS → 变化检测 → 按需构建 → 部署 → 校验/回滚（`npm run sync`） |
| `scripts/lib/deploy.mjs` | 部署目录保护、备份轮转、原子替换 `index.html`、本地与线上校验、失败回滚 |
| `deploy/fivk-sync.*` | 服务器端 systemd 服务、每天 04:30 执行的定时器与环境变量模板 |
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
| `npm run sync` | 自动同步一次：抓取 RSS → 有变化才构建 → 如配置 `AUTO_SYNC_DEPLOY_DIR` 则安全部署并校验（详见第八节） |
| `npm run build` | **抓取 RSS → 类型检查 → 生产构建 → 预渲染并写入构建标记**，产物在 `dist/` |
| `npm run prerender` | 仅重新执行预渲染（需要已有 `dist/` 构建产物） |
| `npm run preview` | 本地预览 `dist/` 构建结果（默认 `http://localhost:4173/`） |
| `npm run typecheck` | 仅运行 TypeScript 检查，不生成文件 |

### 2. 首次运行

```bash
npm ci
npm run dev
```

`npm run dev` 不会主动联网抓取 RSS，而是直接使用仓库中已有的 `src/data/posts.json` 快照；如果想在开发时刷新最新文章，另开一个终端执行：

```bash
npm run rss
```

### 3. 完整构建与预览

```bash
npm run build
npm run preview
```

打开终端显示的地址（默认 `http://localhost:4173/`），看到的效果与线上静态部署一致。构建完成后，`dist/` 中会包含 `index.html`（已含完整预渲染内容）、`assets/`、`favicon.svg`、`apple-touch-icon.png`、`og-image.jpg`、`robots.txt`、`sitemap.xml` 以及内部构建标记 `.fivk-homepage`。

要把“抓取 → 判断变化 → 构建 → 部署”串成一次自动任务，使用 `npm run sync`；服务器上每天凌晨 04:30 自动执行的配置见第八节。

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
  url: 'https://blog.fivk.cn/feed/',
  ariaLabel: '订阅 Fivk Blog 的 RSS',
},
```

“最近文章”里的三篇文章**不需要手动维护**：它们由 `npm run rss`、`npm run build`、`npm run sync` 或服务器上的自动同步任务，从上面的 `rss.url` 抓取。如果 RSS 换成了其他地址，请同时更新 `rss.url`，下次抓取就会使用新的订阅源。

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
| `feature/*` | 功能开发分支，例如 `feature/homepage`、`feature/rss-seo-refresh`、`feature/auto-sync` |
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
| `git show v1.2.1` | 查看 v1.2.1 标签对应的提交信息 |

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

# 4. 测试无误后合并到 main，并打上新版本标签（例如 v1.2.2）
git switch main
git merge --no-ff develop -m "chore: 发布 v1.2.2"
git tag -a v1.2.2 -m "v1.2.2"
git switch develop
git merge --ff-only main
```

版本记录：

- `v1.2.1`：默认自动同步频率改为每天一次（服务器时间 04:30）；补充手动部署与自动同步的衔接说明，修正上传命令以包含 `.fivk-homepage` 隐藏标记。
- `v1.2.0`：新增 RSS 自动同步与安全部署（变化检测、并发锁、备份轮转、校验失败回滚、systemd 定时器）。
- `v1.1.1`：网站标题改为中文“Fivk 的个人主页”，同步更新分享标题与结构化数据。
- `v1.1.0`：首页展示最新三篇文章、移除数字序号标注、完善 SEO 与预渲染、备案信息改为标准格式。
- `v1.0.0`：首个正式版本（基础个人主页、三个网站入口、RSS 胶囊按钮、版权与备案）。

> 当前仓库只有本地记录，尚未配置远程仓库。如果以后推送到 GitHub / Gitee 等平台，再执行 `git remote add origin <远程仓库地址>` 和 `git push -u origin main`、`git push --tags` 即可。

---

## 七、部署说明（Linux + Nginx 静态网站）

本项目构建后是一组纯静态文件（HTML、CSS、JS、字体、图片、`robots.txt`、`sitemap.xml`），任何静态 Web 服务器都可以托管。下面以 Ubuntu / Debian 系统的 Nginx 为例，说明在 **https://fivk.cn/** 首次部署的完整流程。

> 部署分两步：先按本节完成首次上线；上线后建议继续按第八节配置每天 04:30 的自动同步，之后博客发布新文章就不需要再手动构建和上传。以下命令仅为操作说明，请在你确认要上线时再登录服务器执行。修改已有服务器前，务必先备份原网站文件与 Nginx 配置。
>
> **手动打包部署与自动同步的关系**：`npm run build` 本身会抓取一次最新 RSS，所以上传后页面立刻是当时最新的文章；但后续新文章不会自动更新，除非服务器已启用第八节的 `fivk-sync.timer`。自动同步一旦启用，手动上传和每日自动同步可以共存：文章签名一致时自动跳过，不会重复部署。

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

在本地把构建产物上传到服务器的临时目录（把 `user` 和 `你的服务器IP` 换成实际值）。注意用 `./dist/.` 连同隐藏文件 `.fivk-homepage` 一起上传；不要写成 `./dist/*`，`*` 不会包含隐藏文件，缺少标记会导致首次启用自动同步时被安全保护拒绝：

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

### 第 3 步：配置 Nginx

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

以后每次修改完内容并执行 `npm run build` 后，重复“上传 + 替换文件”即可，不需要重启 Nginx。**如果已按第八节启用自动同步，博客发文后线上会自动构建和部署，不需要再执行本节的手动上传**；手动方式适合首次上线、修改页面或紧急发布：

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
- “最近文章”在构建时生成静态内容，每次构建或自动同步成功后才更新。
- 启用了自动同步后，如果修改的是页面代码、样式或文案（不是博客文章），自动同步不会主动重建；请在服务器执行 `sudo systemctl start fivk-sync.service`（先在 `/etc/fivk-sync.env` 临时设 `AUTO_SYNC_FORCE=1`）或按上面的手动流程重新构建上传，完成后把 `AUTO_SYNC_FORCE` 改回 `0`。
- 只有修改了 Nginx 配置时才需要执行 `sudo nginx -t && sudo systemctl reload nginx`。
- 如果配置了 CDN，更新后可能需要在 CDN 控制台刷新首页及 `sitemap.xml` 缓存；自动同步的线上校验依赖首页能拿到最新内容，见第八节。

---

## 八、自动同步方案（RSS → 构建 → 部署）

从 v1.2.0 起，项目自带一套无第三方依赖的自动同步方案。目标：博客发布新文章后，首页的“最近文章”自动更新，无需人工构建和上传；同时保持纯静态、利于 SEO，而且任何环节出错都不会把线上站点弄坏。

### 1. 工作流程

`systemd 定时器（每天 04:30 执行一次） → scripts/auto-sync.mjs`

1. **抓取**：请求 RSS（15 秒超时），按发布时间倒序取最新三篇。
2. **变化检测**：对三篇文章（标题、链接、日期、发布时间）计算短签名，分别与 `src/data/posts.json`、`dist/.fivk-homepage`、部署目录中的 `.fivk-homepage` 对比。全部一致 → 直接结束，不构建、不部署。
3. **按需构建**：有变化时写入 `src/data/posts.json`，再执行 `npm run build`（内部设置 `SKIP_RSS_FETCH=1`，不重复抓取 RSS）。
4. **安全部署**（配置了 `AUTO_SYNC_DEPLOY_DIR` 时）：备份当前站点 → 新资源先写入、`index.html` 最后替换 → 清理旧版本遗留文件（保留 `.well-known/`）→ 本地校验 + 可选线上 HTTP 校验。
5. **失败回滚**：构建失败不部署；部署或线上校验失败时自动用本次备份恢复上一版本；首次部署校验失败会清理未完成的文件。
6. **日志与状态**：写入 `.sync/auto-sync.log`（超过 1 MB 自动轮转）；部署备份在 `.sync/backups/`（默认保留最近 5 个）；二者都在 `.gitignore` 中，不会提交到 Git。

**手动打包部署后会自动同步吗？** 只执行 `npm run build` 并上传，只能完成当次更新；要持续自动同步，需要在服务器按本节第 4 步安装项目、配置 `/etc/fivk-sync.env` 并启用 `fivk-sync.timer`。上传时请包含隐藏文件 `.fivk-homepage`（第七节已改为 `scp -r ./dist/.`），自动同步会识别站点已是最新；如果手动上传时漏掉了该标记，首次启用需要按“首次接管”执行一次 `AUTO_SYNC_DEPLOY_INIT=1`。同步时间默认为服务器本地时间每天 04:30；如需调整，修改 `/etc/systemd/system/fivk-sync.timer` 中的 `OnCalendar`，再执行 `sudo systemctl daemon-reload && sudo systemctl restart fivk-sync.timer`，可用 `timedatectl` 查看服务器时区。

为什么不在浏览器里实时请求 RSS：访客端会受跨域与网络波动影响，拖慢首屏，也不利于 SEO；服务端定时构建 + 静态预渲染更轻、更稳，也能被搜索引擎直接抓取。

### 2. 环境变量

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| `AUTO_SYNC_DEPLOY_DIR` | 空 | 站点静态文件目录（必须与 Nginx `root` 一致）。不配置则只更新本地 `dist/`，不部署 |
| `AUTO_SYNC_VERIFY_URL` | 空（不校验） | 部署后访问该地址，确认页面已包含最新文章；设为 `off` 也可关闭。生产建议 `https://fivk.cn/` |
| `AUTO_SYNC_DEPLOY_INIT` | `0` | 仅首次接管一个已有内容的目录时设为 `1`；首次成功后改回 `0` |
| `AUTO_SYNC_FORCE` | `0` | 设为 `1` 时忽略“无变化”，强制执行构建与部署（改代码后刷新线上可用，用完改回 `0`） |
| `AUTO_SYNC_KEEP_BACKUPS` | `5` | 保留最近多少个部署备份 |
| `AUTO_SYNC_STATE_DIR` | 项目下 `.sync` | 锁、日志、备份的存放目录，一般不用改 |
| `RSS_FEED_URL` | `https://blog.fivk.cn/feed/` | 临时覆盖 RSS 源地址 |

### 3. 本地试跑（不影响线上）

只更新本地构建：

```bash
npm run sync
```

部署到本地测试目录并校验（Git Bash / macOS / Linux 示例）：

```bash
AUTO_SYNC_DEPLOY_DIR=/tmp/fivk-test-site AUTO_SYNC_DEPLOY_INIT=1 AUTO_SYNC_VERIFY_URL=off npm run sync
```

Windows PowerShell 示例：

```powershell
$env:AUTO_SYNC_DEPLOY_DIR="D:\fivk-test-site"; $env:AUTO_SYNC_DEPLOY_INIT="1"; $env:AUTO_SYNC_VERIFY_URL="off"; npm run sync
```

终端输出与 `.sync/auto-sync.log` 会显示每一步结果。退出码 `0` 表示成功或无变化；`1` 表示抓取、构建、部署或校验失败（失败时不会留下半更新状态）。也可以在本机用系统计划任务定期执行 `npm run sync`，它只在配置了可写的 `AUTO_SYNC_DEPLOY_DIR` 时才会部署。

### 4. 服务器启用（推荐：24 小时自动运行）

前提：服务器已安装 Node.js 22 与 Nginx，网站目录 `/var/www/fivk.cn` 与 Nginx `root` 一致，项目放在 `/opt/fivk-homepage`（目录可改，但需同步修改 unit 文件里的路径）。

```bash
# 1. 创建专用低权限用户（只需执行一次；www-data 为 Nginx 用户组）
sudo useradd --system --create-home --shell /usr/sbin/nologin fivk-sync
sudo mkdir -p /opt/fivk-homepage /var/www/fivk.cn

# 2. 把项目源码放到 /opt/fivk-homepage（排除 node_modules、dist、.sync）
#    示例，在本机执行：
#    rsync -av --exclude node_modules --exclude dist --exclude .sync ./ user@你的服务器IP:/tmp/fivk-homepage/
#    然后在服务器执行：sudo cp -a /tmp/fivk-homepage/. /opt/fivk-homepage/

# 3. 安装依赖、做第一次构建，并让同步用户可以写入站点目录
sudo chown -R fivk-sync:www-data /opt/fivk-homepage /var/www/fivk.cn
cd /opt/fivk-homepage
sudo -u fivk-sync npm ci
sudo -u fivk-sync npm run build
```

安装定时器与配置：

```bash
sudo cp /opt/fivk-homepage/deploy/fivk-sync.service /etc/systemd/system/fivk-sync.service
sudo cp /opt/fivk-homepage/deploy/fivk-sync.timer /etc/systemd/system/fivk-sync.timer
sudo cp /opt/fivk-homepage/deploy/fivk-sync.env.example /etc/fivk-sync.env
sudo chmod 600 /etc/fivk-sync.env
sudo nano /etc/fivk-sync.env
```

检查 Node 路径（如果 `command -v node` 不是 `/usr/bin/node`，请同步修改 `fivk-sync.service` 的 `ExecStart`）：

```bash
command -v node
sudo systemctl daemon-reload
```

**首次接管已有网站**：`/var/www/fivk.cn` 当前有内容但没有 `.fivk-homepage` 标记时必须执行一次；脚本会先把原内容备份到 `.sync/backups`：

```bash
sudo -u fivk-sync env \
  AUTO_SYNC_DEPLOY_DIR=/var/www/fivk.cn \
  AUTO_SYNC_VERIFY_URL=https://fivk.cn/ \
  AUTO_SYNC_DEPLOY_INIT=1 \
  /usr/bin/node /opt/fivk-homepage/scripts/auto-sync.mjs
```

看到“同步完成：最新文章已上线”即成功。之后启用每天 04:30 自动检查：

```bash
sudo systemctl enable --now fivk-sync.timer
systemctl list-timers fivk-sync.timer --no-pager
```

> 首次接管会用当前仓库构建出的新首页替换 `/var/www/fivk.cn` 里的旧内容，请确认该路径与 Nginx `root` 一致后再执行。接管完成后，`/etc/fivk-sync.env` 中保持 `AUTO_SYNC_DEPLOY_INIT=0` 即可；后续运行有标记识别，不会重复要求接管。

### 5. 日常查看与手动操作

```bash
# 最近一次运行状态与日志
systemctl status fivk-sync.service --no-pager
sudo journalctl -u fivk-sync.service -n 80 --no-pager

# 查看下次触发时间（默认每天 04:30，服务器本地时区）
systemctl list-timers fivk-sync.timer --no-pager

# 如需改时间：编辑 /etc/systemd/system/fivk-sync.timer 里的 OnCalendar，然后执行
# sudo systemctl daemon-reload && sudo systemctl restart fivk-sync.timer

# 立即手动触发一次自动同步
sudo systemctl start fivk-sync.service

# 查看自动同步日志与部署备份
tail -n 40 /opt/fivk-homepage/.sync/auto-sync.log
ls -lt /opt/fivk-homepage/.sync/backups
```

### 6. 可靠性设计

- **不重复劳动**：没有新文章时不构建、不部署；构建成功后如果部署失败，下次会直接补部署，不重复构建。
- **并发保护**：`.sync/auto-sync.lock` 防止任务重叠；超过 10 分钟的异常残留锁会自动清理；systemd 另设 180 秒超时。
- **目标保护**：拒绝磁盘根目录与项目根目录；非空且没有 `.fivk-homepage` 标记的目录，必须用 `AUTO_SYNC_DEPLOY_INIT=1` 显式确认才会接管，避免路径填错误删站点。
- **半更新保护**：先写新的哈希资源，再原子替换 `index.html`，最后清理旧文件；`index.html` 返回 `no-cache`。
- **自动回滚**：部署后本地校验不通过，或线上校验连续 3 次失败，立即从本次备份恢复；首次部署失败清理半成品。
- **不丢证书目录**：清理旧文件时保留 `.well-known/`（ACME 证书验证用）。
- **可追踪**：每次运行的开始、变化、构建、部署、校验与失败原因都会输出到终端并写入 `.sync/auto-sync.log`。

启用后，服务器每天凌晨 04:30 会自动检查并同步一次：当天发布的新文章默认在次日凌晨更新；如果希望立刻更新，可执行 `sudo systemctl start fivk-sync.service`（只有文章变化时才会构建部署）。`Persistent=true` 表示如果 04:30 时服务器关机，下次开机后会补跑一次。如果站点前有 CDN，请让首页不缓存或自动刷新，否则部署后校验可能读到 CDN 旧页面并触发回滚。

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
- 浏览器加载页面后由 `src/main.tsx` 使用 `hydrateRoot` 接管，后续悬停、点击、RSS、年份更新等交互与普通 React 应用一致。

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
- 最新文章在构建时静态生成，浏览器不直接请求 RSS，不受跨域限制，也不依赖第三方脚本；自动同步在服务端定时运行，只使用 Node.js 内置模块，没有新增运行时依赖。
- 自动部署只写入有变化的静态文件，先资源、后 `index.html`、最后清理旧文件；每次部署前自动备份并保留最近 5 份，失败自动回滚。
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
- 自动同步端到端检查 **12/12 通过**（本地模拟 RSS 源 + 临时部署目录 + 本地 HTTP 站点）：首次部署、无变化跳过、非空目录保护、显式接管与旧数据备份、强制同步与备份轮转、线上校验失败自动回滚、恢复后直接补部署、并发锁跳过、RSS 失败不改站点、首次校验失败清理半成品。
- 服务器 systemd 服务与定时器配置位于 `deploy/`，定时器默认每天 04:30（服务器本地时区）执行一次；其实际启用需要在服务器上按第八节执行一次（本机开发环境未登录线上服务器）。

---

## 十一、常见问题

**1. 执行 `npm install` 很慢或失败？**

检查网络连接，或临时切换 npm 镜像源，例如：

```bash
npm install --registry=https://registry.npmmirror.com
```

**2. 修改了 `site.ts`，页面没有变化？**

开发模式（`npm run dev`）保存后会自动刷新；如果运行的是 `npm run preview`，需要重新执行 `npm run build`，因为预览服务读取的是 `dist/` 里的构建产物。自动同步只会在“RSS 最新三篇变化或线上落后”时构建，所以修改页面代码、样式、文案后，请手动执行 `npm run build` 并部署，或在服务器临时设置 `AUTO_SYNC_FORCE=1` 后手动触发一次同步（完成后改回 `0`）。

**3. “最近文章”没有更新？**

**已按第八节启用自动同步（服务器定时任务）：**

- 博客发布新文章后，每天凌晨 04:30 的定时任务会自动更新（当天发布的文章默认次日凌晨同步），不需要手动操作；想立即更新时执行 `sudo systemctl start fivk-sync.service`。
- 立即检查/触发：`sudo systemctl start fivk-sync.service`，然后看 `sudo journalctl -u fivk-sync.service -n 80 --no-pager` 或 `/opt/fivk-homepage/.sync/auto-sync.log`。
- 日志里如果出现 `RSS 抓取失败`、`构建失败` 或 `线上地址 ... 校验失败`：抓取/构建失败时线上保持旧版本；线上校验失败会自动回滚到上一版本，排查 RSS、网络、CDN 缓存后下次定时任务或手动触发会重试。
- 文章只取发布时间最新的三篇，RSS 源的原始顺序不会被直接采用。

**尚未启用自动同步或本地开发时：**

- 开发环境：`npm run rss` 只刷新本地 `src/data/posts.json` 快照；`npm run sync` 执行一次自动同步（未配置 `AUTO_SYNC_DEPLOY_DIR` 时只更新本地 `dist/`）。
- 生产环境：手动 `npm run build` 并上传新的 `dist/`（见第七节），或在服务器上完成第八节的自动同步配置。
- 构建时 RSS 抓取失败会打印 `[rss] 抓取失败` 并沿用上次数据，不会中断构建；没有网络时可用 `SKIP_RSS_FETCH=1 npm run build`。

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

**10. 自动同步安全吗？会不会误删网站文件？**

部署前脚本会校验路径：拒绝磁盘根目录与项目根目录；非空且没有 `.fivk-homepage` 标记的目录必须显式用 `AUTO_SYNC_DEPLOY_INIT=1` 确认一次才会接管。每次部署前都会把现有站点完整备份到 `.sync/backups/`，部署或线上校验失败时自动回滚；只清理部署目录里旧版本遗留的文件，并保留 `.well-known/`。请务必确认 `AUTO_SYNC_DEPLOY_DIR` 与 Nginx 的 `root` 完全一致，不要把其他网站目录填进去。

---

## 十二、版本记录

版本号遵循语义化版本（Semantic Versioning），完整更新内容见 [CHANGELOG.md](./CHANGELOG.md)。

- `v1.2.1`：默认自动同步频率改为每天一次（服务器时间凌晨 04:30）；补充手动打包部署与自动同步的衔接说明；上传命令改为包含隐藏文件 `.fivk-homepage`。
- `v1.2.0`：新增 RSS 自动同步与安全部署方案（按需构建、并发锁、目标保护、备份轮转、校验失败自动回滚、systemd 定时任务，初始频率为每 15 分钟）。
- `v1.1.1`：网站标题改为中文“Fivk 的个人主页”。
- `v1.1.0`：首页展示 RSS 最新三篇文章、移除数字序号标注、完善 SEO（预渲染、结构化数据、分享封面、站点地图）与标准格式备案信息。
- `v1.0.0`：首个正式版本，包含完整个人主页、三个网站入口、RSS 订阅入口、版权与备案信息、响应式适配及文档。
