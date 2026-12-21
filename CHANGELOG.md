# 更新日志

本项目遵循 [语义化版本（Semantic Versioning）](https://semver.org/lang/zh-CN/)，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [Unreleased]

### 修复

- 修复删除博客文章后首页“先正确、约 1 秒后已删除文章又出现”的问题：根因是公共代理 `rss2json` 服务端缓存订阅源（`max-age=7200`，缓存中仍含已删除文章），页面加载后的实时读取用旧缓存覆盖了构建快照。现在实时读取改为**只做增量**：`fetchLivePosts(rssUrl, since)` 只采纳发布时间晚于本次构建时间（`vite.config.ts` 注入的 `__BUILD_TIME__`）的文章，`LatestPosts` 把新文章补到快照前三位，不覆盖、不删除快照条目，因此旧缓存里的已删除文章会被忽略。
- 同步更新 `README.md` 的实时更新说明与常见问题。

## [1.5.0] - 2026-12-19

页面顶部辅助文字改为中文“个人主页”，并精简项目代码与使用文档。

### 变更

- 顶部辅助文字由 `PERSONAL HOMEPAGE` 改为 `个人主页`（`src/config/site.ts` 的 `meta.headerLabel`），与网页标题“Fivk 的个人主页”呼应；同步调整中文字号与字距。
- 精简实时 RSS 代码：移除 `liveMode` / `livePath` 与 `same-origin`、`off` 分支，只保留默认的公共代理读取（`rss2json` → `allorigins` 回退）；`fetchLivePosts` 直接接收 RSS 地址。
- 移除未使用的 `FeedPost.publishedAt` 字段，`src/data/posts.json` 改为只保存 `title`、`url`、`date`。
- 移除不再使用的自动同步体系：`scripts/auto-sync.mjs`、`scripts/lib/deploy.mjs`、`scripts/lib/rss.mjs`、`deploy/`（systemd 服务、定时器与环境变量模板、Nginx 代理片段）。
- `scripts/fetch-rss.mjs` 改为单文件完成 RSS 抓取与解析；`scripts/prerender.mjs` 不再写入 `.fivk-homepage` 构建标记；`package.json` 移除 `sync`、`prerender` 脚本；`vite.config.ts` 移除 `/rss-feed` 代理。
- `.gitignore` 清理不再使用的 `.sync/`、`*.miora` 等条目。
- 重写 `README.md`：由 880 余行精简为约 200 行，只保留项目介绍、技术栈、目录、本地运行、个人信息配置、文章自动更新、部署、SEO、Git 与常见问题。

### 验证

- `npm run typecheck`、`npm run build` 通过；构建产物不再包含 `.fivk-homepage`。
- 页面顶部显示 `Fivk.` 与 `个人主页`，浏览器标题仍为 `Fivk 的个人主页`。
- 零配置实时读取端到端测试 **4/4 通过**；页面回归 13 种视口 0 失败，交互与 SEO 24/24 通过。

## [1.4.0] - 2026-12-19

默认启用**零配置实时读取 RSS**：只需 `npm run build` 后上传 `dist/`，访客打开页面时浏览器就会读取博客最新文章并自动更新“最近文章”，不需要配置 Nginx，也不需要定时任务。

### 新增

- `src/lib/liveRss.ts`：新增 `resolveLiveSources`，按 `rss.liveMode` 生成实时来源；默认 `'public-proxy'` 依次尝试 `api.rss2json.com`（JSON）与 `api.allorigins.win`（原始 XML），单个来源失败自动切换下一个，每个来源 10 秒超时、`cache: 'no-store'`。
- `parseRssJson`：解析 rss2json 返回的 JSON，把其不带时区的 UTC `pubDate` 正确转换为北京时间日期；与 XML 解析共用链接协议校验、URL 去重、`pubDate` 倒序取最新三篇的逻辑。
- `src/config/site.ts`：`rss` 配置由 `liveUrl` 改为 `liveMode` + `livePath`，支持 `'public-proxy'`（默认）/ `'same-origin'`（Nginx 同源代理）/ `'off'`（关闭实时读取）。

### 变更

- `src/components/LatestPosts.tsx`：页面加载后按配置读取实时文章，与当前列表相同则不重渲染，全部失败时安静保留预渲染快照。
- `vite.config.ts`：`/rss-feed` 本地代理仅在 `liveMode: 'same-origin'` 时使用。
- 文档：`README.md` 重写第八节（三种实时方式、公共代理说明、同源迁移步骤、关闭与自动快照），并同步更新部署、性能、验证与 FAQ；`CHANGELOG.md` 增加本版本。

### 设计说明

- 博客 RSS 未返回 CORS 头，浏览器不能直接跨域读取。默认用已允许跨域的公共代理实现零配置；实测 `rss2json` 约 3 秒，`allorigins` 较慢（约 7 秒且偶尔超时）仅作备选；其他测试的代理不可用（`codetabs` 返回 521、`corsproxy` 需要付费 Key、`feed2json` 无 CORS 头）。
- 公共代理只接收公开的博客 RSS 地址，不发送访客信息；全部失败时页面仍显示构建快照，不影响访问与 SEO。对稳定性要求更高时，可把 `liveMode` 改为 `'same-origin'` 并配置一次 `/rss-feed` 反向代理。

### 验证

- `npm run typecheck`、`npm run build` 通过；构建仍抓取 RSS 并预渲染三篇文章。
- 默认零配置实时读取端到端测试 **4/4 通过**：真实代理成功更新三篇（日期正确、无控制台错误，只请求 `api.rss2json.com`）；模拟博客新文章无需重新构建即更新；主代理失败自动回退备选代理成功；两个代理都失败时保留预渲染三篇、手机端无溢出、无未捕获错误。
- 可选 `'same-origin'` 模式回归 **7/7 通过**；`'off'` 模式验证不发出任何实时请求、仍显示三篇；测试后均已恢复默认 `'public-proxy'`。
- 页面回归：13 种视口 0 失败，交互与 SEO 24/24 通过。

## [1.3.1] - 2026-12-19

默认部署方式改回**纯静态**：`npm run build` 会抓取 RSS 并把三篇文章预渲染进页面，直接上传 `dist/` 即可，不需要配置 Nginx 代理，也不需要任何定时任务。实时读取保留为可选能力。

### 变更

- `src/config/site.ts`：`rss.liveUrl` 默认值由 `'/rss-feed'` 改为 `''`；注释说明留空即纯静态，填 `'/rss-feed'` 才开启实时读取。
- `src/components/LatestPosts.tsx`：`liveUrl` 为空时不发起任何请求，只展示构建时预渲染的三篇文章；非空时保持原有的读取、排序、原地更新与失败回退逻辑。
- `src/lib/liveRss.ts`、`vite.config.ts`：同步更新注释，说明实时读取与本地 `/rss-feed` 代理均为可选。
- 文档：`README.md` 的部署说明、配置示例、性能与 FAQ 调整为默认纯静态；实时读取和定时同步统一标注为可选。

### 修复

- 未配置 Nginx 时直接上传 `dist/` 不会再在每次访问时发出无意义的 `/rss-feed` 请求（此前会 404 后静默回退）。

### 验证

- `npm run typecheck`、`npm run build` 通过；构建仍然抓取 RSS 并预渲染三篇文章。
- 本地预览 390px 与 1440px：三篇文章正常显示，`/rss-feed` 请求数为 0，无控制台错误、无失败请求、无横向溢出。
- 可选实时读取路径保持可用：把 `rss.liveUrl` 改回 `'/rss-feed'` 并配置代理后即可恢复原有行为。

### 设计说明

- 公共跨域代理实测：`allorigins` 约 7 秒、`rss2json` 约 3 秒、`codetabs` 返回 521、`corsproxy` 需要付费 Key，因此不将其作为默认依赖；需要实时更新时仍推荐一次性配置同源 `/rss-feed` 反向代理。

## [1.3.0] - 2026-12-19

首页改为**每次访问实时读取 RSS**，不再需要任何定时任务；构建时预渲染的三篇文章继续作为首屏、SEO 与读取失败时的兜底。

### 新增

- `src/lib/liveRss.ts`：浏览器端请求同源 `/rss-feed`，用 `DOMParser` 解析 RSS，按 `pubDate` 倒序取最新三篇；6 秒超时、`cache: 'no-store'`、忽略非 http(s) 与无日期条目，失败安静抛错由组件兜底。
- `LatestPosts.tsx` 实时更新：首屏继续渲染构建快照；挂载后读取实时 RSS，与当前列表有差异才原地更新日期、标题与链接，相同则不重渲染；代理未配置、返回 HTML、503、超时或解析失败时保留预渲染快照，不出现空白、水合警告或控制台跨域错误。
- `deploy/nginx-rss-proxy.conf`：同源反向代理片段 `location = /rss-feed` → `https://blog.fivk.cn/feed/`，仅允许 GET/HEAD，设置 SNI、Host 与 `Cache-Control: no-store`；宝塔等已有站点粘贴一次即可。
- `vite.config.ts` 增加 `server.proxy` 与 `preview.proxy`，本地开发/预览时同样把 `/rss-feed` 转发到博客 RSS，即时可验证实时读取。
- `src/config/site.ts` 的 `rss.liveUrl`（默认 `/rss-feed`），与 Nginx `location`、Vite 代理键保持一致。

### 变更

- 默认同步方式由“构建时快照 + 可选定时任务”改为“每次访问实时读取 + 预渲染兜底”；日常博客发文无需重新构建、无需上传、无需定时任务。
- 推荐 Nginx 配置（README 第七节）加入 `/rss-feed` 反向代理；新增宝塔面板一次性粘贴位置与 `curl -I https://fivk.cn/rss-feed` 验证方法。
- `npm run sync`、`deploy/fivk-sync.*` 与 systemd 定时任务保留为**可选**能力，仅在希望搜索引擎/禁用 JS 环境的预渲染快照也每天更新时使用；频率仍为每天 04:30。
- 更新 README：新增“八、RSS 实时读取与同步方案”（工作流程、Nginx 配置、为何不直连 RSS、兼容兜底、可选定时快照、宝塔步骤与 FAQ）。
- 版本号更新为 `1.3.0`。

### 设计说明

- 不采用浏览器直连 `https://blog.fivk.cn/feed/`：博客未返回 `Access-Control-Allow-Origin`，会被 CORS 拦截并在控制台报错。改用 fivk.cn 自身 Nginx 的 `/rss-feed` 同源代理，无需修改博客站点，也不暴露跨域头。
- 不采用第三方 RSS 转 JSON 服务：实测响应可达 3–6 秒，存在限流与长期可用性风险，且会把站点可用性交给外部服务。

### 验证

- `npm run typecheck`、`npm run build` 通过。
- 实时读取端到端检查 **7/7 通过**：真实同源代理下浏览器只请求 `fivk.cn/rss-feed`（请求体为 `application/rss+xml`），三篇文章保持最新；模拟博客新文章时首屏先展示预渲染快照，随后无需重建即更新为模拟新文章（`2026.12.19`）；代理返回首页 HTML 或 503 时保留预渲染三篇；全程无控制台错误、水合警告或页面脚本异常；Nginx 片段、Vite 代理与 `rss.liveUrl` 路径一致。
- 页面回归：13 种视口 0 失败；交互与 SEO 检查 24/24 通过。
- 可选自动同步 12 项端到端测试仍通过。
- 说明：线上 Nginx 尚未修改；需要将 `deploy/nginx-rss-proxy.conf` 的 `location` 粘贴到 fivk.cn 站点配置一次才会在生产生效，本机开发环境未登录线上服务器。

### 文档

- 更新 `README.md` 的目录结构、本地开发、个人信息配置（`rss.liveUrl`）、Nginx 部署配置、实时读取方案、性能与验证说明、FAQ 与版本记录。

## [1.2.1] - 2026-12-19

按使用反馈将默认自动同步频率调整为每天一次，并明确手动打包部署与自动同步的衔接。

### 变更

- `deploy/fivk-sync.timer`：默认调度由每 15 分钟（`OnCalendar=*:0/15`）改为每天凌晨 04:30（`OnCalendar=*-*-* 04:30:00`，服务器本地时区）；保留 `Persistent=true`（关机错过时下次开机补跑）、`AccuracySec=1min`、`RandomizedDelaySec=30`。
- `README.md`：同步频率说明统一更新为每天 04:30（需要立即更新时可手动触发 `sudo systemctl start fivk-sync.service`）；新增“手动打包部署与自动同步的关系”说明；上传命令由 `scp -r ./dist/*` 改为先清空临时目录再 `scp -r ./dist/.`，确保隐藏的 `.fivk-homepage` 构建标记一并上传，避免首次启用自动同步时被目录保护拒绝。
- 版本号更新为 `1.2.1`。

### 说明

- 只执行 `npm run build` 并上传 `dist/` 仅完成当次更新，不会自动安装定时任务；持续自动同步仍需在服务器按 README 第八节启用 `fivk-sync.timer`。
- 页面代码、自动同步脚本逻辑与站点功能无变化；本次仅调整默认调度、文档与版本号。

### 验证

- `npm run typecheck`、`npm run build` 通过。
- 核对 `deploy/fivk-sync.timer` 的 `OnCalendar=*-*-* 04:30:00`、服务配置与 README 频率说明一致；Git 工作区干净。

## [1.2.0] - 2026-12-19

新增 RSS 自动同步与安全部署方案：博客发布新文章后，首页自动更新，无需手动构建和上传。

### 新增

- `scripts/auto-sync.mjs` 与 `npm run sync`：一次完成“RSS 抓取 → 文章签名对比 → 有变化才构建 → 安全部署 → 校验/失败回滚”。
- `scripts/lib/rss.mjs`：抽取 RSS 抓取、解析、时间排序、文章签名（SHA-256 短签名）与 `posts.json` 读写公共模块，供 `fetch-rss`、`prerender`、`auto-sync` 共用。
- `scripts/lib/deploy.mjs`：纯 Node 安全部署（不依赖 rsync），包含产物完整性与签名校验、部署目录保护、备份轮转、先资源后 `index.html` 的原子替换、旧文件清理（保留 `.well-known/`）、本地与线上 HTTP 校验、失败自动回滚。
- `deploy/fivk-sync.service`、`deploy/fivk-sync.timer`、`deploy/fivk-sync.env.example`：Linux `systemd` 定时同步配置，每 15 分钟检查一次（每小时 0、15、30、45 分）。
- 构建标记 `dist/.fivk-homepage`（由 `scripts/prerender.mjs` 写入）：记录文章签名、构建时间与最新三篇，用于判断本地构建与线上部署是否最新。
- 自动同步环境变量：`AUTO_SYNC_DEPLOY_DIR`、`AUTO_SYNC_VERIFY_URL`、`AUTO_SYNC_DEPLOY_INIT`、`AUTO_SYNC_FORCE`、`AUTO_SYNC_KEEP_BACKUPS`、`AUTO_SYNC_STATE_DIR`（以及沿用 `RSS_FEED_URL`）。

### 变更

- `scripts/fetch-rss.mjs` 改为复用公共模块，保持原有行为：无变化不改写 `posts.json`，抓取失败沿用旧数据。
- `scripts/prerender.mjs` 在预渲染后追加写入构建标记。
- `.gitignore` 忽略自动同步状态目录 `.sync/`（锁、日志、部署备份）。
- 版本号更新为 `1.2.0`。

### 可靠性与安全

- 同步锁防止任务重叠，超过 10 分钟的异常残留锁自动清理；systemd 另设 180 秒超时。
- 没有新文章时不构建不部署；构建成功但部署失败时，下次直接补部署，不重复构建。
- 部署目标保护：拒绝磁盘根目录与项目根目录；非空且无 `.fivk-homepage` 标记的目录必须用 `AUTO_SYNC_DEPLOY_INIT=1` 显式确认后才接管。
- 部署前自动备份当前站点，默认保留最近 5 份；部署或线上校验失败时自动回滚；首次部署校验失败清理未完成文件。
- 同步日志写入 `.sync/auto-sync.log`，超过 1 MB 自动轮转。

### 验证

- 自动同步端到端检查 **12/12 通过**（本地模拟 RSS 源、临时部署目录与本地 HTTP 站点）：首次部署、无变化跳过、非空目录保护、显式接管并备份、强制同步与备份轮转、线上校验失败自动回滚、恢复后直接补部署、并发锁跳过、RSS 失败不改站点、首次校验失败清理半成品。
- `npm ci`、`npm run typecheck`、`npm run build` 通过；13 种视口 0 失败，交互与 SEO 检查 24/24 通过。
- `systemd` 单元需在 Linux 服务器上按 README 第八节启用；本机 Windows 环境无法实际启动 systemd，本次未登录或修改线上服务器。

### 文档

- `README.md` 新增“八、自动同步方案”：工作流程、环境变量、本地试跑、服务器 systemd 启用、日志与手动操作、可靠性设计；同步更新目录结构、命令、部署、SEO、FAQ 与版本记录。
- 建议 Nginx 配置新增拒绝外部访问以点开头的内部文件（保留 `.well-known/`）。

## [1.1.1] - 2026-12-19

### 变更

- 网站标题由英文 `Fivk | Personal Homepage` 改为中文 `Fivk 的个人主页`。
- 同步更新 `index.html` 中的 `<title>`、`og:title`、`twitter:title`，以及 JSON-LD 中 `WebSite.alternateName` 与 `ProfilePage.name`。
- 同步更新 `src/config/site.ts` 中的 `meta.title` 配置与 `README.md` 的标题说明。
- 顶部可见的小号辅助文字 `PERSONAL HOMEPAGE` 属于页面装饰文案，本次保持不变。
- `.gitignore` 补充忽略本地预览产生的 `*.miora` 临时标记文件。
- 版本号更新为 `1.1.1`。

## [1.1.0] - 2026-12-19

根据使用反馈完成内容展示、视觉标注、SEO 与页脚备案信息的集中优化。

### 新增

- 首页新增“最近文章”区块：构建时从 Fivk Blog RSS 抓取文章，按 `pubDate` 倒序取**最新三篇**展示日期、标题与箭头，整行可点击跳转到对应文章。
- 新增 `scripts/fetch-rss.mjs`：仅使用 Node.js 内置能力解析 RSS，按北京时间格式化日期，生成 `src/data/posts.json` 快照。
- 新增 `scripts/prerender.mjs` 与 `src/entry-server.tsx`：构建时把完整首页预渲染到 `dist/index.html`，浏览器端使用 `hydrateRoot` 接管。
- 新增 SEO 分享资源：`public/og-image.jpg`（1200×630 分享封面）、`public/apple-touch-icon.png`（180×180）、`public/sitemap.xml`。
- 新增 JSON-LD 结构化数据：`WebSite`、`ProfilePage`、`Person`、`ImageObject`。
- 新增 `npm run rss` 与 `npm run prerender` 脚本；`npm run build` 现在依次执行“抓取 RSS → 类型检查 → 构建 → 预渲染”。

### 变更

- 移除旧版 RSS 胶囊按钮；RSS 订阅改为“最近文章”标题右侧的低调文字链接，三篇文章成为主要展示内容，点击互不冲突。
- **移除所有数字序号标注**：顶部 `01 / HOME`、小节 `01 — ABOUT` / `02 — PLACES`、`3 ENTRIES`、卡片 `01 / BLOG` 等全部去掉，改为“关于我 / 我的网站 / 最近文章”三个中文小标题，配强调色短竖线。
- 网站入口卡片精简为“图标 + 名称 + 简介 + 箭头”，去掉分类与编号小字，整体留白更干净。
- 页脚备案信息改为标准书写格式并重新排版：
  - ICP 备案：`黔ICP备2022009864号-1`（去除方括号）
  - 公安备案：`贵公网安备 52262702000070号`（去除方括号，使用标准贵州省公安联网备案简称）
  - 两个备案链接之间改为细竖线分隔，手机端自动纵向排列。
- 页面主内容在桌面大屏下垂直居中；最新文章使用通栏编辑式行布局，移动端改为“日期在上、标题与箭头在下”。

### SEO

- 完善 `index.html`：Meta Description、Keywords、Robots、Canonical、`applicable-device=pc,mobile`、`Cache-Control: no-transform / no-siteapp`。
- Open Graph 与 Twitter Card 升级为 1200×630 专属封面图（`summary_large_image`）。
- 新增 `link rel="alternate" type="application/rss+xml"` 供阅读器与搜索引擎发现 RSS。
- `robots.txt` 增加 `Sitemap: https://fivk.cn/sitemap.xml`；新增 `sitemap.xml`。
- 构建时预渲染首页，使禁用 JavaScript 时与搜索引擎抓取到的 HTML 也包含完整正文、三个网站入口、三篇文章与备案信息。
- 头像来源增加 `preconnect` / `dns-prefetch`。

### 修复

- 修复预渲染页面中头像在 React 接管前已加载失败时不会显示首字母占位的问题：挂载后额外检查 `img.complete && img.naturalWidth === 0`。
- 修复版权年份在预渲染与跨年访问时的衔接问题：预渲染使用构建年份，客户端挂载后自动更新为实际年份。
- 修复旧版备案号带方括号、不符合标准展示习惯的问题。

### 工程

- RSS 抓取失败（超时 / HTTP 错误）时不中断构建，优先沿用上次数据；无历史数据时展示兜底文案。
- RSS 文章列表与本地一致时不改写 `posts.json`，避免无意义的 Git 差异。
- 版本号更新为 `1.1.0`。

### 验证

- `npm ci`、`npm run typecheck`、`npm run build` 通过。
- 共 13 种视口（375 / 390 / 430 / 768 / 1024 / 1440 / 1920，以及 320 / 360 / 412 / 820 / 901 / 1280）检查通过：无横向滚动条与内容溢出，无控制台报错或警告。
- 自动化交互与 SEO 检查 **24/24 通过**：整卡点击、三篇文章跳转、RSS 独立跳转、ICP / 公安备案链接、悬停反馈、Tab 顺序、焦点轮廓、头像失败占位、动态年份、`prefers-reduced-motion`、禁用 JavaScript 的预渲染内容、JSON-LD、sitemap / robots / 分享图等。
- RSS 脚本验证：正确按时间倒序取最新三篇；抓取失败保留旧数据；文章无变化不改写数据文件。

### 文档

- 全面更新 `README.md`：新增 RSS 抓取与预渲染说明、环境变量、发布时间排序规则、SEO 配置详解与上线后建议，并同步更新目录结构、修改个人信息指南、Nginx 部署与常见问题。

## [1.0.0] - 2026-12-19

首个正式版本，完成 Fivk 个人主页的设计、开发、测试与文档。

### 新增

- 顶部区域：展示个人名称 `Fivk.` 与小号辅助文字 `PERSONAL HOMEPAGE`，右侧为 `01 / HOME` 页码标识。
- 个人介绍区域：头像、昵称 `Fivk`、个人签名“记录生活，探索技术，保持热爱。”与个人介绍“一个喜欢探索技术、记录生活和发现美好事物的人。”。
- 头像加载失败备用处理：图片无法加载时自动显示首字母 `F` 占位，不出现破图。
- 三个个人网站入口：
  - `Fivk Blog` → <https://blog.fivk.cn/>
  - `Fivk Gallery` → <https://photo.fivk.cn/>
  - `Fivk OpenList` → <https://open.fivk.cn/>
- 独立的 RSS 订阅入口 → <https://blog.fivk.cn/feed/>，位于 Blog 卡片名称旁，与整卡链接互不冲突。
- 页脚版权信息：`Fivk. © 当前年份`，年份由 JavaScript 动态获取。
- 页脚备案信息：
  - `黔ICP备案[2022009864号-1]` → 工信部备案查询网站
  - `黔公安备案[52262702000070]` → 公安备案查询网站
- Open Graph、Twitter Card、canonical、favicon 与 `robots.txt` 基础 SEO 配置。

### 设计

- 采用深色极简风格（Minimal Personal Homepage / Dark Minimalism）：`#0B0D0F` 背景、`#15191B` 卡片、`#F5F5F2` 主文字、`#B6F36B` 强调色。
- 桌面端非对称两栏布局（个人介绍 5 份、网站入口 7 份），内容区域最大宽度 `1080px`，大屏下主内容垂直居中。
- 本地打包 Manrope 与 JetBrains Mono 可变字体，中文使用系统字体栈，不依赖外部字体 CDN。
- 顶部极淡点阵与局部光晕，头像背后偏移细线，序号式小节标签与等宽辅助信息，形成克制的个人审美。
- 卡片悬停反馈：上移 2px、边框提亮、图标反色为强调色、箭头点亮并轻移；RSS 胶囊拥有独立悬停状态。
- 页面轻微淡入动效，完整支持 `prefers-reduced-motion`。

### 工程

- 使用 React 19、TypeScript 5.9、Vite 8 与 Lucide React 构建，无 UI 框架、动画库等额外运行时依赖。
- 组件化拆分：`Header`、`Profile`、`SiteLinks`、`SiteCard`、`Footer`。
- 重要个人信息统一集中在 `src/config/site.ts`，便于长期维护。
- 使用 CSS 变量、Grid、Flexbox、`clamp()` 与媒体查询完成响应式设计，适配手机、平板、笔记本与桌面显示器。
- 所有外部链接使用 `target="_blank"` 与 `rel="noopener noreferrer"`。
- 初始化 Git 仓库，采用 `main` / `develop` / `feature/*` / `fix/*` 分支模型与 Conventional Commits 提交规范。
- 设置 `.gitignore`，忽略 `node_modules`、`dist`、缓存、环境变量与编辑器临时文件。

### 验证

- `npm run typecheck` 通过，`npm run build` 成功。
- 在 375、390、430、768、1024、1440、1920 宽度下完成截图与布局检查，另补测 320、360、412、820、901、1280 宽度；均无横向滚动条与内容溢出。
- 自动化交互检查 19 项全部通过：整卡点击、RSS 独立点击、ICP 与公安备案链接、悬停视觉反馈、Tab 焦点顺序、卡片键盘焦点轮廓、头像加载失败占位、动态版权年份、`prefers-reduced-motion`。
- 页面运行期间无控制台报错与失败请求。

### 文档

- 新增中文 `README.md`：项目介绍、设计说明、技术栈、目录结构、本地开发、个人信息修改指南、Git 管理、Linux + Nginx 部署与 HTTPS 配置、SEO、性能说明与常见问题。
- 新增 `CHANGELOG.md` 记录版本更新内容。

[1.5.0]: https://fivk.cn/
[1.4.0]: https://fivk.cn/
[1.3.1]: https://fivk.cn/
[1.3.0]: https://fivk.cn/
[1.2.1]: https://fivk.cn/
[1.2.0]: https://fivk.cn/
[1.1.1]: https://fivk.cn/
[1.1.0]: https://fivk.cn/
[1.0.0]: https://fivk.cn/
