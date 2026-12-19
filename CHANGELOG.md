# 更新日志

本项目遵循 [语义化版本（Semantic Versioning）](https://semver.org/lang/zh-CN/)，格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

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

[1.0.0]: https://fivk.cn/
