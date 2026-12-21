# Fivk 个人主页（fivk.cn）

> 记录生活，探索技术，保持热爱。

这是 Fivk 的个人主页源码：一个单页、深色极简的个人数字名片，用来介绍自己，并访问个人博客、相册与文件空间。

- 线上地址：<https://fivk.cn/>
- 当前版本：**v1.5.0**
- 本地预览：`npm run dev` 或 `npm run preview`

---

## 一、页面内容

1. **顶部**：`Fivk.` 与小字 `个人主页`（与网页标题“Fivk 的个人主页”呼应）。
2. **关于我**：头像、昵称、签名、简短介绍与一行英文小字；头像加载失败时显示首字母 `F`。
3. **我的网站**：Fivk Blog、Fivk Gallery、Fivk OpenList 三张入口卡片，整卡可点击。
4. **最近文章**：展示博客最新三篇文章（日期、标题、跳转箭头）；右侧保留一个低调的 RSS 订阅链接。
5. **页脚**：`Fivk. © 当前年份`（年份由 JavaScript 自动获取），以及完整、可点击的备案信息：
   - `黔ICP备2022009864号-1` → <https://beian.miit.gov.cn/>
   - `贵公网安备 52262702000070号` → <https://beian.mps.gov.cn/#/query/webSearch?code=52262702000070>

页面定位是个人主页，不是商业品牌站或作品集；只保留以上内容，没有导航栏、技能、经历等模块。配色可在 `src/styles/global.css` 顶部的 `:root` 变量中统一调整。

## 二、技术栈与构建流程

- **框架**：React 19 + TypeScript 5.9 + Vite 8
- **图标**：Lucide React
- **样式**：原生 CSS（Grid、Flexbox、`clamp()`、媒体查询），无 UI 或动画库
- **字体**：`@fontsource-variable/manrope`、`@fontsource-variable/jetbrains-mono`，本地打包，不请求字体 CDN
- **环境要求**：Node.js `^20.19.0` 或 `>=22.12.0`

`npm run build` 依次完成四步：

1. `scripts/fetch-rss.mjs`：抓取博客 RSS，按发布时间倒序取最新三篇写入 `src/data/posts.json`。
2. `tsc --noEmit`：TypeScript 类型检查。
3. `vite build`：打包到 `dist/`。
4. `scripts/prerender.mjs`：把首页渲染成静态 HTML 写入 `dist/index.html`，浏览器加载后再由 React 接管（hydrate）。

## 三、目录结构

```text
fivk-homepage/
├── public/                  favicon.svg、apple-touch-icon.png、og-image.jpg、robots.txt、sitemap.xml
├── scripts/
│   ├── fetch-rss.mjs        # 抓取 RSS 最新三篇 → src/data/posts.json
│   └── prerender.mjs        # 构建时把首页预渲染进 dist/index.html
├── src/
│   ├── components/          Header、Profile、SiteLinks、SiteCard、LatestPosts、Footer
│   ├── config/site.ts       # 个人信息、网站地址、RSS、备案号（最常修改的文件）
│   ├── data/posts.json      # 最新三篇文章快照（自动生成，不要手改）
│   ├── lib/liveRss.ts       # 浏览器端实时读取 RSS
│   ├── styles/global.css    # 设计变量与全部样式
│   ├── App.tsx、main.tsx、entry-server.tsx、vite-env.d.ts
├── index.html               # 标题、SEO、分享信息、JSON-LD
├── vite.config.ts、tsconfig.json、package.json、package-lock.json
├── README.md、CHANGELOG.md
└── dist/                    # 构建产物（已忽略，不上传 Git）
```

| 文件 | 作用 |
| --- | --- |
| `src/config/site.ts` | **最常修改的文件**：头像、名称、签名、介绍、网站地址、RSS、备案信息 |
| `src/components/LatestPosts.tsx` | 展示构建快照，并在页面加载后实时更新最新三篇；失败时保留快照 |
| `src/lib/liveRss.ts` | 通过公共跨域代理读取 RSS、解析 XML/JSON、按发布时间倒序取三篇 |
| `src/styles/global.css` | 颜色、字体、间距变量与响应式样式 |
| `index.html` | 网站标题、SEO 描述、分享卡片与结构化数据 |
| `scripts/fetch-rss.mjs` | 构建时抓取 RSS 快照；支持 `SKIP_RSS_FETCH=1`、`RSS_FEED_URL` |

## 四、本地运行

在项目目录执行：

```bash
npm install        # 首次安装依赖；已有锁文件时也可用 npm ci
npm run dev        # 开发预览，默认 http://localhost:5173/
npm run build      # 抓取 RSS + 类型检查 + 构建 + 预渲染 → dist/
npm run preview    # 预览 dist/，默认 http://localhost:4173/
npm run rss        # 只刷新最新文章快照，不构建
npm run typecheck  # 只做 TypeScript 检查
```

`npm run build` 需要本机能访问 `https://blog.fivk.cn/feed/`；抓取失败会沿用上一次的 `posts.json` 并继续构建。

## 五、修改个人信息

除网站标题和 SEO 文案在 `index.html` 外，其余内容都集中在 **`src/config/site.ts`**。修改后保存即可：开发模式会自动刷新，正式环境需要重新 `npm run build`。

| 想修改的内容 | 修改位置 |
| --- | --- |
| 顶部 `Fivk.` 旁边的小字 | `meta.headerLabel`（默认 `个人主页`） |
| 头像地址、备用首字母 | `profile.avatar.src`、`profile.avatar.fallback` |
| 昵称 | `profile.name`（页脚品牌名在 `footer.copyrightName`） |
| 签名、个人介绍 | `profile.signature`、`profile.intro` |
| 英文小字 | `profile.motto` |
| 三个网站的名称、简介、地址、图标 | `sites` 数组中对应项 |
| RSS 订阅与抓取地址 | `rss.url` |
| ICP 备案、公安备案 | `footer.icp`、`footer.police` |
| 页面标题、SEO 描述、分享文案 | `index.html` |

例如更换博客或 RSS 地址：

```ts
// src/config/site.ts
rss: {
  label: 'RSS',
  url: 'https://blog.fivk.cn/feed/',
  ariaLabel: '订阅 Fivk Blog 的 RSS',
},
sites: [
  { id: 'blog', name: 'Fivk Blog', description: '记录技术、生活与日常思考。', url: 'https://blog.fivk.cn/', icon: 'notebook-pen' },
  // ...
],
```

`src/data/posts.json` 由脚本自动生成，不需要手动维护。

## 六、最近文章如何自动更新

- **构建时**：`npm run build` 抓取一次 RSS 并预渲染进页面，作为首屏内容、SEO 内容与失败兜底。
- **访客打开页面后**：浏览器依次通过公共跨域代理 `api.rss2json.com`（JSON）和 `api.allorigins.win`（原始 XML）读取 `rss.url`，只把发布时间**晚于本次构建时间**的新文章补到最前面。因此博客发布新文章后，访客刷新页面即可看到，**不需要重新构建、不需要改 Nginx、也不需要定时任务**。
- **不会复活已删除文章**：公共代理会缓存订阅源（`rss2json` 最长约 2 小时），缓存里可能仍有博客上已删除的文章；实时读取只做增量合并，不覆盖、不删除构建快照里的三篇，旧于构建时间的条目一律忽略。
- **代理不可用**：页面安静保留构建时的三篇文章，不会空白或报错。
- **说明**：公共代理是免费的第三方服务（`rss2json` 正常约 3 秒，`allorigins` 较慢仅作备选），偶尔可能变慢；首页和 SEO 快照仍是构建时内容，如需同步更新首屏快照（含删除文章），重新 `npm run build` 并上传即可。

## 七、部署说明

### 宝塔面板（推荐）

1. 本地执行 `npm run build`。
2. 把 `dist/` 里的**全部文件**（`index.html`、`assets/`、`favicon.svg`、`og-image.jpg`、`apple-touch-icon.png`、`robots.txt`、`sitemap.xml`）上传覆盖到站点根目录，例如 `/www/wwwroot/fivk.cn`。
3. 不需要修改 Nginx 配置、不需要安装 Node.js 或 PHP、不需要添加计划任务。
4. 访问 <https://fivk.cn/> 验证：按 F12 打开 Network 刷新，能看到 `api.rss2json.com` 的 `200` 请求即表示自动同步生效。

以后修改代码、文案或 `site.ts` 后，重新构建并上传 `dist/` 即可，无需重启 Nginx。

### 首次用 Nginx 搭建（参考）

```nginx
server {
    listen 80;
    server_name fivk.cn;

    root /var/www/fivk.cn;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    gzip on;
    gzip_types text/css application/javascript application/json image/svg+xml application/xml;
}
```

启用站点并配置 HTTPS：

```bash
sudo ln -s /etc/nginx/sites-available/fivk.cn /etc/nginx/sites-enabled/fivk.cn
sudo nginx -t && sudo systemctl reload nginx
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d fivk.cn
```

如果站点前使用了 CDN，更新后请刷新首页与 `sitemap.xml` 缓存。

## 八、SEO 说明

- `index.html` 中已配置：标题 `Fivk 的个人主页`、description、keywords、canonical、Open Graph、Twitter Card、JSON-LD（WebSite / ProfilePage / Person / ImageObject）。
- `public/robots.txt` 允许抓取并声明 Sitemap；`public/sitemap.xml` 包含首页地址；`public/favicon.svg`、`apple-touch-icon.png`、`og-image.jpg` 均已提供。
- 构建时预渲染完整中文正文，搜索引擎和禁用 JavaScript 的环境也能读取。
- 如果修改了网站标题或描述，请同步更新 `index.html` 中的 `<title>`、description、Open Graph、Twitter 与 JSON-LD。
- 上线后可在 Google Search Console、Bing Webmaster Tools、百度搜索资源平台提交站点与 `sitemap.xml`。

## 九、Git 常用命令

项目使用简单的 Git Flow：`main`（稳定版）、`develop`（开发）、`feature/*`、`fix/*`。

```bash
git status                     # 查看改动
git add .                      # 暂存
git commit -m "feat: ..."      # 提交（Conventional Commits）

git switch develop             # 切到开发分支
git switch -c feature/xxx      # 新建功能分支
git switch main                # 切到稳定分支

git branch -vv                 # 查看分支
git log --oneline --decorate -10   # 查看最近提交
git tag -n1                    # 查看版本标签
```

当前版本标签为 `v1.5.0`，完整历史见 [CHANGELOG.md](./CHANGELOG.md)。

## 十、常见问题

**修改了 `site.ts`，页面没有变化？**
开发模式会自动刷新；`npm run preview` 读取 `dist/`，需要重新 `npm run build`。部署后请确认上传了最新 `dist/`。

**“最近文章”没有更新？**
先打开 <https://blog.fivk.cn/feed/> 确认新文章已在 RSS 中；再强制刷新首页，并在 Network 面板检查 `api.rss2json.com` / `api.allorigins.win` 请求是否成功。公共代理偶尔变慢时会先显示构建快照。

**博客删除了文章，首页却闪一下又出现？**
公共代理（`rss2json`）会缓存旧订阅源最多 2 小时。现在实时读取只采纳晚于构建时间的新文章，不会再把已删除文章加回来；删除文章后重新 `npm run build` 并上传 `dist/` 即可同步首屏快照。

**头像不显示，只显示字母 F？**
说明头像图片加载失败，请检查 `profile.avatar.src` 是否可以从公网访问。

**版权年份需要每年手动改吗？**
不需要，构建后由 JavaScript 自动更新为当前年份。

**需要把 `dist/` 提交到 Git 吗？**
不需要，`.gitignore` 已忽略 `dist/`；部署时重新构建即可。
