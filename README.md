# Fivk 个人主页（fivk.cn）

> 记录生活，探索技术，保持热爱。

这是 Fivk 的个人主页源码。它是一个**单页、轻量、深色极简**的个人数字名片，用来简单介绍自己，并提供个人博客、相册和文件空间的访问入口。

- 线上地址：<https://fivk.cn/>
- 当前版本：v1.0.0

---

## 一、项目介绍

这个网站只做几件简单的事：

1. 展示个人名称 **Fivk.** 和辅助文字 **PERSONAL HOMEPAGE**。
2. 展示头像、昵称、签名和一段简短的个人介绍。
3. 提供三个网站入口：
   - **Fivk Blog**：<https://blog.fivk.cn/>（记录技术、生活与日常思考）
   - **Fivk Gallery**：<https://photo.fivk.cn/>（记录生活、旅行与值得保存的瞬间）
   - **Fivk OpenList**：<https://open.fivk.cn/>（个人文件与数字资源空间）
4. 在 Blog 入口旁提供一个独立的 **RSS** 订阅入口：<https://blog.fivk.cn/feed/>
5. 页脚展示自动更新的版权年份，以及完整的 ICP 备案号与公安备案号。

设计定位是 **Minimal Personal Homepage / Dark Minimalism**：干净、克制、有一点科技感，像一张放在屏幕上的个人名片。它不是商业品牌官网，没有导航栏、作品集、技能展示或多余的功能模块。

### 设计说明

| 项目 | 说明 |
| --- | --- |
| 页面背景 | `#0B0D0F`，顶部叠加极淡的点阵与局部光晕 |
| 卡片背景 | `#15191B`，悬停时略微提亮 |
| 主文字 | `#F5F5F2` |
| 次级文字 | `#92989A` |
| 强调色 | `#B6F36B`（只用于句点、序号、图标的少量点缀） |
| 分割线 | `#292E30` |
| 英文字体 | Manrope Variable（随项目本地打包） |
| 数字与辅助标签 | JetBrains Mono Variable（随项目本地打包） |
| 中文字体 | 系统字体栈：PingFang SC / Microsoft YaHei / Noto Sans SC 等 |
| 布局 | 桌面端左右非对称两栏（个人介绍占 5 份，网站入口占 7 份）；平板与手机端自动改为纵向排列 |
| 交互 | 入场轻微淡入、卡片悬停上移 2px、图标反色、箭头轻移，全部支持 `prefers-reduced-motion` |

页面在桌面端最大内容宽度为 `1080px`，并会在一屏到一屏半内展示完成。

---

## 二、技术栈

| 技术 | 版本 | 用途 |
| --- | --- | --- |
| React | 19.3.1 | 组件化页面 |
| TypeScript | 5.9.3 | 类型检查，减少低级错误 |
| Vite | 8.4.4 | 本地开发服务器与生产构建 |
| Lucide React | 1.94.0 | 网站入口与 RSS 的 SVG 图标 |
| @fontsource-variable/manrope | 5.3.2 | 本地打包的英文字体 |
| @fontsource-variable/jetbrains-mono | 5.3.1 | 本地打包的等宽字体 |
| 原生 CSS | — | 设计变量、Grid、Flexbox、`clamp()`、媒体查询；未使用 UI 框架或动画库 |

项目没有引入不必要的第三方依赖，没有使用外部字体 CDN、粒子特效或自动播放内容。

> 环境要求：推荐使用 **Node.js 22 LTS** 和 npm 10 及以上版本。Vite 8 要求 Node.js 为 `^20.19.0` 或 `>=22.12.0`。

---

## 三、目录结构

```text
fivk-homepage/
├── public/
│   ├── favicon.svg          # 浏览器标签页图标（F + 绿色句点）
│   └── robots.txt           # 搜索引擎抓取说明
├── src/
│   ├── components/
│   │   ├── Header.tsx       # 顶部：Fivk. / PERSONAL HOMEPAGE / 01-HOME
│   │   ├── Profile.tsx      # 个人介绍：头像、昵称、签名、简介
│   │   ├── SiteLinks.tsx    # 网站入口区块与列表
│   │   ├── SiteCard.tsx     # 单个入口卡片、整卡链接、RSS 链接
│   │   └── Footer.tsx       # 动态版权年份、ICP 备案、公安备案
│   ├── config/
│   │   └── site.ts          # 所有重要个人信息与链接（以后主要改这里）
│   ├── styles/
│   │   └── global.css       # 设计变量、全部组件样式与响应式规则
│   ├── App.tsx              # 页面骨架：Header + 介绍 + 入口 + Footer
│   ├── main.tsx             # React 挂载入口，引入本地字体与样式
│   └── vite-env.d.ts        # Vite 类型声明
├── index.html               # HTML 模板与 SEO / 社交分享信息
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
| `src/config/site.ts` | **最常修改的文件**。头像、名称、签名、介绍、三个网站地址、RSS、备案信息都在这里 |
| `src/components/Profile.tsx` | 头像加载失败时会自动显示首字母 `F` 的占位，不会出现破图 |
| `src/components/SiteCard.tsx` | 卡片的整卡点击通过链接的 `::after` 铺满实现；RSS 胶囊位于更高层级，二者互不冲突 |
| `src/components/Footer.tsx` | 版权年份由 `new Date().getFullYear()` 自动获取，不需要手动改年份 |
| `src/styles/global.css` | 开头集中定义了颜色、字体、间距等设计变量，修改配色只需改 `:root` |
| `index.html` | 修改网站标题、SEO 描述、分享卡片信息时来这里 |
| `public/` | 这里的文件会原样复制到构建产物中 |

---

## 四、本地开发

在 `fivk-homepage` 目录下打开终端，依次执行下面的命令即可。

### 1. 安装依赖

```bash
npm install
```

如果已经有 `package-lock.json`，也可以使用下面命令按锁定版本精确安装：

```bash
npm ci
```

### 2. 启动开发环境

```bash
npm run dev
```

启动后终端会显示本地地址（默认是 `http://localhost:5173/`）。用浏览器打开即可实时预览，修改代码并保存后页面会自动刷新。

### 3. 生产构建

```bash
npm run build
```

这条命令会先执行 TypeScript 类型检查，再生成可以部署的静态文件，输出到 `dist/` 目录。

### 4. 本地预览构建结果

```bash
npm run preview
```

启动后访问终端显示的地址（默认是 `http://localhost:4173/`），看到的效果与线上静态部署一致。

### 5. 只做类型检查

```bash
npm run typecheck
```

### 可用命令一览

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动本地开发服务器 |
| `npm run build` | 类型检查 + 生产构建，产物在 `dist/` |
| `npm run preview` | 本地预览 `dist/` 构建结果 |
| `npm run typecheck` | 仅运行 TypeScript 检查，不生成文件 |

---

## 五、修改个人信息

**绝大多数内容只需要修改 `src/config/site.ts` 这一个文件。** 改完保存后，开发环境会自动刷新；部署前重新执行一次 `npm run build` 即可。

### 修改位置对照表

| 想修改的内容 | 在 `src/config/site.ts` 中的位置 | 当前值 |
| --- | --- | --- |
| 个人头像 | `profile.avatar.src` | QQ 头像地址 |
| 头像加载失败时的首字母 | `profile.avatar.fallback` | `F` |
| 个人名称（大标题） | `profile.name` | `Fivk` |
| 页脚版权名称 | `footer.copyrightName` | `Fivk.` |
| 个人签名 | `profile.signature` | 记录生活，探索技术，保持热爱。 |
| 个人介绍 | `profile.intro` | 一个喜欢探索技术、记录生活和发现美好事物的人。 |
| 英文小字 | `profile.motto` | STAY CURIOUS. KEEP CREATING. |
| 顶部辅助文字 | `meta.headerLabel` | PERSONAL HOMEPAGE |
| 顶部右侧小字 | `meta.pageHint` | 01 / HOME |
| Blog 地址 | `sites` 中 `id: 'blog'` 的 `url` | <https://blog.fivk.cn/> |
| Gallery 地址 | `sites` 中 `id: 'gallery'` 的 `url` | <https://photo.fivk.cn/> |
| OpenList 地址 | `sites` 中 `id: 'openlist'` 的 `url` | <https://open.fivk.cn/> |
| RSS 订阅地址 | `sites` 中 `id: 'blog'` 的 `rss.url` | <https://blog.fivk.cn/feed/> |
| ICP 备案号 | `footer.icp.label` | 黔ICP备案[2022009864号-1] |
| ICP 查询地址 | `footer.icp.url` | <https://beian.miit.gov.cn/> |
| 公安备案号 | `footer.police.label` | 黔公安备案[52262702000070] |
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

如果需要更换昵称，请同时修改 `profile.name` 和 `footer.copyrightName`，让标题和版权信息保持一致。

### 示例 2：修改网站地址、简介或 RSS

三个入口位于 `sites` 数组中。`id`、`index`、`kind` 是页面编号和样式标识，通常不需要改；改地址和文字即可：

```ts
{
  id: 'blog',
  index: '01',
  kind: 'BLOG',
  name: 'Fivk Blog',
  description: '记录技术、生活与日常思考。',
  url: 'https://blog.fivk.cn/', // Blog 主链接
  icon: 'notebook-pen', // 可选：notebook-pen / images / folder
  rss: {
    label: 'RSS',
    url: 'https://blog.fivk.cn/feed/', // RSS 订阅地址
    ariaLabel: '订阅 Fivk Blog 的 RSS',
  },
},
```

Gallery 与 OpenList 的结构相同，没有 `rss` 字段：

```ts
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
```

### 示例 3：修改备案信息

```ts
footer: {
  copyrightName: 'Fivk.',
  icp: {
    label: '黔ICP备案[2022009864号-1]',
    url: 'https://beian.miit.gov.cn/',
  },
  police: {
    label: '黔公安备案[52262702000070]',
    url: 'https://beian.mps.gov.cn/#/query/webSearch?code=52262702000070',
  },
},
```

注意：

- 备案号文字会原样显示在页面上，修改时请保持完整、准确，不要改动括号格式。
- 版权年份不需要修改，它由 JavaScript 根据访问时的系统年份自动显示。
- 修改时请保留代码中的英文引号、逗号和花括号；如果不小心改坏，可以执行 `npm run typecheck` 查看具体哪一行有语法错误。

### 示例 4：修改网站标题与分享信息

网站标题、搜索引擎描述、Open Graph、Twitter Card 和 canonical 地址位于根目录的 `index.html` 中。普通使用一般不需要改；只有更换域名、标题或希望修改分享文案时才需要编辑这里。

---

## 六、Git 管理

项目使用简单的 Git Flow 思路管理版本：

| 分支 | 用途 |
| --- | --- |
| `main` | 稳定版本，始终保持可以发布的代码 |
| `develop` | 日常集成分支 |
| `feature/*` | 功能开发分支，例如 `feature/homepage` |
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
| `git show v1.0.0` | 查看 v1.0.0 标签对应的提交信息 |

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

# 4. 测试无误后合并到 main，并打上新版本标签（例如 v1.0.1）
git switch main
git merge --no-ff develop -m "chore: 发布 v1.0.1"
git tag -a v1.0.1 -m "v1.0.1"
```

> 当前仓库只有本地记录，尚未配置远程仓库。如果以后推送到 GitHub / Gitee 等平台，再执行 `git remote add origin <远程仓库地址>` 和 `git push -u origin main`、`git push --tags` 即可。推送前请确认远程仓库是私有的，或不要包含任何私密配置。

---

## 七、部署说明（Linux + Nginx 静态网站）

本项目构建后是一组纯静态文件（HTML、CSS、JS、字体、图标），任何静态 Web 服务器都可以托管。下面以 Ubuntu / Debian 系统的 Nginx 为例，说明在 **https://fivk.cn/** 部署的完整流程。

> 以下命令仅为操作说明，请在你确认要上线时再登录服务器执行。修改已有服务器前，务必先备份原网站文件与 Nginx 配置。

### 第 1 步：在本地执行生产构建

```bash
cd fivk-homepage
npm ci
npm run build
```

构建完成后，`dist/` 目录中会有类似这些文件：

```text
dist/
├── assets/            # 打包后的 JS、CSS 和字体文件
├── favicon.svg
├── index.html
└── robots.txt
```

可以执行 `npm run preview` 在本地确认最终效果。

### 第 2 步：上传 `dist` 目录到服务器

在本地把构建产物上传到服务器的临时目录（把 `user` 和 `你的服务器IP` 换成实际值）：

```bash
scp -r ./dist/* user@你的服务器IP:/tmp/fivk-dist/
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

写入以下内容：

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name fivk.cn;

    root /var/www/fivk.cn;
    index index.html;

    # 单页应用：任何未命中的路径都返回首页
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

    # 开启压缩
    gzip on;
    gzip_min_length 1024;
    gzip_types text/css application/javascript application/json image/svg+xml;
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
sudo systemctl status nginx
```

### 第 5 步：后续更新网站

以后每次修改完内容并执行 `npm run build` 后，重复“上传 + 替换文件”即可，不需要重启 Nginx：

```bash
# 本地：重新构建并上传
npm run build
scp -r ./dist/* user@你的服务器IP:/tmp/fivk-dist/

# 服务器：先备份旧版本，再替换文件
ssh user@你的服务器IP
sudo cp -a /var/www/fivk.cn /var/www/fivk.cn.bak-$(date +%F-%H%M)
sudo rsync -a --delete /tmp/fivk-dist/ /var/www/fivk.cn/
sudo chown -R www-data:www-data /var/www/fivk.cn
```

说明：

- `assets/` 下的文件名带内容哈希，新版本发布后旧资源不会影响新页面，可以放心使用长期缓存。
- `index.html` 已设置为 `no-cache`，更新后访问即可拿到新版本。
- 只有修改了 Nginx 配置时才需要执行 `sudo nginx -t && sudo systemctl reload nginx`。
- 如果配置了 CDN，更新后可能需要在 CDN 控制台刷新首页缓存。

---

## 八、SEO 基础配置

相关配置都在根目录的 `index.html` 中：

- **Title**：`Fivk | Personal Homepage`
- **Meta Description**：介绍 Fivk 的个人主页及三个网站入口
- **Canonical URL**：`https://fivk.cn/`
- **Open Graph**：`og:type`、`og:title`、`og:description`、`og:url`、`og:image`（640×640 头像）、`og:locale`
- **Twitter Card**：`summary` 类型，包含标题、描述与头像
- **Favicon**：`public/favicon.svg`（深色圆角方块 + 白色 F + 绿色句点）
- **Robots**：`public/robots.txt` 允许搜索引擎抓取

没有做过度的 SEO 优化，也没有添加虚假的结构化数据。

---

## 九、性能与质量说明

- 页面只有一个首页，没有路由库、状态管理库、UI 组件库或动画库。
- 字体只打包实际使用的两个可变字体，且通过 `unicode-range` 按需加载；不请求任何第三方字体 CDN。
- 头像图片使用给定的 640px 地址，并设置了明确的显示尺寸、`referrerPolicy="no-referrer"`，加载失败时自动显示首字母 `F` 占位。
- 所有外部链接均使用 `target="_blank"` 和 `rel="noopener noreferrer"`。
- RSS 入口拥有独立的层级和扩展点击区域，点击 RSS 不会误跳 Blog，点击卡片其他位置也不会误跳 RSS。
- 导航支持键盘操作，`Tab` 顺序与视觉顺序一致，卡片聚焦时会高亮整张卡片。
- 动画克制，并完整支持 `prefers-reduced-motion: reduce`。
- 无任何密钥、Token 或隐私配置写入代码仓库。

### 已验证项目

- `npm run typecheck` 通过，`npm run build` 成功。
- 浏览器实测尺寸：320、375、390、430、768、901、1024、1440、1920 宽度；均无横向滚动条、无内容溢出。
- 备案信息在 720px 以下自动改为纵向排列，两个备案号完整显示且独立可点击。
- 控制台无报错、无失败请求；头像正常加载时 `naturalWidth = 640`，被拦截时显示 `F` 占位。
- 交互检查：整卡跳转、RSS 独立跳转、两个备案链接跳转、悬停反馈、键盘焦点顺序、动态年份与减少动态效果偏好均通过。

---

## 十、常见问题

**1. 执行 `npm install` 很慢或失败？**

检查网络连接，或临时切换 npm 镜像源，例如：

```bash
npm install --registry=https://registry.npmmirror.com
```

如果使用镜像源安装，请不要把镜像地址写进项目配置里。

**2. 修改了 `site.ts`，页面没有变化？**

开发模式下保存后会自动刷新；如果运行的是 `npm run preview`，需要重新执行 `npm run build`，因为预览服务读取的是 `dist/` 里的旧文件。

**3. 头像不显示，只显示字母 F？**

说明头像地址加载失败。本项目在失败时会自动使用首字母占位。请检查 `profile.avatar.src` 是否可从公网访问、是否被防盗链拦截，或换一个稳定可访问的图片地址。

**4. 年份需要每年手动改吗？**

不需要。页脚版权年份由 `new Date().getFullYear()` 在访问时自动获取。

**5. 如何调整主题颜色？**

打开 `src/styles/global.css`，修改最上面 `:root` 里的颜色变量（如 `--bg`、`--surface`、`--ink`、`--accent`）即可，全站会同步生效。

**6. 部署后打开是空白页？**

先确认服务器上的 `/var/www/fivk.cn/index.html`、`assets/`、`favicon.svg`、`robots.txt` 都完整上传，并且 Nginx 的 `root` 路径正确。打开浏览器开发者工具的 Console 和 Network 面板，通常可以直接看到是哪个文件 404。本项目的构建使用相对路径 `base: './'`，放在域名根目录或子目录都可以加载资源。

**7. 我可以把 `dist/` 提交到 Git 吗？**

不建议。`.gitignore` 已经忽略了 `dist/`，它是每次构建都会重新生成的产物；Git 只保存源码，部署时再构建即可。

---

## 十一、版本记录

版本号遵循语义化版本（Semantic Versioning），具体更新内容见 [CHANGELOG.md](./CHANGELOG.md)。

- `v1.0.0`：首个正式版本，包含完整个人主页、三个网站入口、RSS 入口、版权与备案信息、响应式适配及文档。
