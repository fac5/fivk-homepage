/**
 * 站点部署与校验
 * ------------------------------------------------------------------
 * 纯 Node 实现，不依赖 rsync：
 *  1. 校验 dist 构建产物完整、签名与 RSS 最新文章一致；
 *  2. 部署前把现有部署目录快照备份到 .sync/backups；
 *  3. 新资源先写入、index.html 最后原子替换，再清理旧文件（保留 .well-known）；
 *  4. 本地校验 + 可选的线上 HTTP 校验，任何一步失败自动回滚旧版本。
 */
import {
  chmodSync,
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  rmdirSync,
  statSync,
  unlinkSync,
} from 'node:fs';
import path from 'node:path';
import { BUILD_MARKER_FILENAME, PROJECT_NAME } from './rss.mjs';

const REQUIRED_FILES = [
  BUILD_MARKER_FILENAME,
  'index.html',
  'favicon.svg',
  'og-image.jpg',
  'robots.txt',
  'sitemap.xml',
  'apple-touch-icon.png',
];

let tempCounter = 0;

function readJsonSafe(filePath) {
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  } catch {
    return null;
  }
}

function readTextSafe(filePath) {
  try {
    return readFileSync(filePath, 'utf8');
  } catch {
    return null;
  }
}

/** 递归列出目录中所有文件的相对路径（统一使用 / 分隔） */
export function listRelativeFiles(rootDir, prefix = '') {
  if (!existsSync(rootDir)) return [];
  const entries = readdirSync(rootDir, { withFileTypes: true }).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  const files = [];

  for (const entry of entries) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...listRelativeFiles(path.join(rootDir, entry.name), relative));
    } else if (entry.isFile()) {
      files.push(relative);
    }
  }

  return files;
}

function replaceFile(tempPath, destPath) {
  try {
    renameSync(tempPath, destPath);
  } catch (error) {
    // Windows 上目标文件偶尔会被短暂占用；删掉目标后重试一次
    if (
      process.platform === 'win32' &&
      ['EEXIST', 'EPERM', 'EACCES'].includes(error?.code)
    ) {
      rmSync(destPath, { force: true });
      renameSync(tempPath, destPath);
    } else {
      throw error;
    }
  }
}

/** 先写同目录临时文件，再原子替换目标文件 */
function copyFileAtomic(sourcePath, destPath) {
  mkdirSync(path.dirname(destPath), { recursive: true });
  const tempPath = `${destPath}.fivk-tmp-${process.pid}-${tempCounter++}`;
  try {
    copyFileSync(sourcePath, tempPath);
    chmodSync(tempPath, 0o644);
    replaceFile(tempPath, destPath);
  } catch (error) {
    rmSync(tempPath, { force: true });
    throw error;
  }
}

function isProtectedPath(relativePath) {
  return relativePath === '.well-known' || relativePath.startsWith('.well-known/');
}

function pruneEmptyDirectories(rootDir, currentDir = rootDir) {
  for (const entry of readdirSync(currentDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === '.well-known') continue;
    const childDir = path.join(currentDir, entry.name);
    pruneEmptyDirectories(rootDir, childDir);
    if (readdirSync(childDir).length === 0) {
      rmdirSync(childDir);
    }
  }
}

/**
 * 把 sourceDir 镜像到 targetDir：
 * - 新资源先复制并原子替换；
 * - index.html 最后替换，避免新旧资源混杂；
 * - 随后删除旧版本遗留文件，保留 .well-known（ACME 证书验证目录）。
 */
export function mirrorDirectory(sourceDir, targetDir) {
  const sourceFiles = listRelativeFiles(sourceDir);
  const fileSet = new Set(sourceFiles);
  mkdirSync(targetDir, { recursive: true });

  const orderedFiles = [
    ...sourceFiles.filter((file) => file !== 'index.html'),
    ...(fileSet.has('index.html') ? ['index.html'] : []),
  ];

  for (const relative of orderedFiles) {
    copyFileAtomic(path.join(sourceDir, relative), path.join(targetDir, relative));
  }

  for (const relative of listRelativeFiles(targetDir)) {
    if (!fileSet.has(relative) && !isProtectedPath(relative)) {
      unlinkSync(path.join(targetDir, relative));
    }
  }
  pruneEmptyDirectories(targetDir);
}

/** 读取目录中的站点标记；文件不存在或不是本项目时返回 null */
export function readBuildMarker(dir) {
  const marker = readJsonSafe(path.join(dir, BUILD_MARKER_FILENAME));
  return marker && marker.project === PROJECT_NAME ? marker : null;
}

/** 校验 dist 构建产物：文件齐全、签名匹配、首页包含全部最新文章链接 */
export function validateBuildOutput({ sourceDir, expectedSignature, items }) {
  for (const file of REQUIRED_FILES) {
    if (!existsSync(path.join(sourceDir, file))) {
      throw new Error(`构建产物缺少必要文件：${file}`);
    }
  }
  if (listRelativeFiles(path.join(sourceDir, 'assets')).length === 0) {
    throw new Error('构建产物缺少 assets 资源');
  }

  const marker = readBuildMarker(sourceDir);
  if (!marker) {
    throw new Error(`构建产物缺少有效的 ${BUILD_MARKER_FILENAME} 标记，请重新执行构建`);
  }
  if (marker.signature !== expectedSignature) {
    throw new Error(
      `构建产物签名不一致（产物 ${marker.signature}，最新 RSS ${expectedSignature}），拒绝部署`,
    );
  }

  const indexHtml = readTextSafe(path.join(sourceDir, 'index.html')) ?? '';
  for (const item of items) {
    if (!indexHtml.includes(item.url)) {
      throw new Error(`构建产物的 index.html 中缺少文章链接：${item.url}`);
    }
  }
}

/** 判断某个目录（本地 dist 或部署目录）是否为最新且完整的版本 */
export function isTargetCurrent({ targetDir, expectedSignature, items }) {
  if (!existsSync(targetDir)) return false;
  for (const file of REQUIRED_FILES) {
    if (!existsSync(path.join(targetDir, file))) return false;
  }

  const marker = readBuildMarker(targetDir);
  if (!marker || marker.signature !== expectedSignature) return false;

  const indexHtml = readTextSafe(path.join(targetDir, 'index.html')) ?? '';
  return items.every((item) => indexHtml.includes(item.url));
}

function createBackup(targetDir, backupRoot) {
  if (!existsSync(targetDir)) return null;
  if (readdirSync(targetDir).length === 0) return null;

  mkdirSync(backupRoot, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  let backupPath = path.join(backupRoot, stamp);
  let suffix = 1;
  while (existsSync(backupPath)) {
    backupPath = path.join(backupRoot, `${stamp}-${suffix++}`);
  }
  cpSync(targetDir, backupPath, { recursive: true, force: true });
  return backupPath;
}

function pruneBackups(backupRoot, keep) {
  if (!existsSync(backupRoot)) return;
  const keepCount = Math.max(1, Number.isFinite(keep) ? Math.trunc(keep) : 5);
  const backups = readdirSync(backupRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
    .reverse();

  for (const name of backups.slice(keepCount)) {
    rmSync(path.join(backupRoot, name), { recursive: true, force: true });
  }
}

function cacheBustedUrl(url, stamp) {
  const parsed = new URL(url);
  parsed.searchParams.set('_fivk_sync', stamp);
  return parsed.href;
}

/** 部署后访问线上地址，确认返回 200 且页面已包含最新三篇文章链接 */
export async function verifyLiveSite(verifyUrl, { items, attempts = 3, timeoutMs = 8000 } = {}) {
  let lastError = null;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(cacheBustedUrl(verifyUrl, `${Date.now()}-${attempt}`), {
        headers: {
          accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'cache-control': 'no-cache',
          pragma: 'no-cache',
          'user-agent': 'FivkHomepageSync/1.0 (+https://fivk.cn/)',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const html = await response.text();
      const missing = items.filter((item) => !html.includes(item.url));
      if (missing.length > 0) {
        throw new Error(`首页尚未包含最新文章：${missing.map((item) => item.url).join('、')}`);
      }
      return;
    } catch (error) {
      lastError = error;
      if (attempt < attempts) {
        await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
      }
    }
  }

  const message = lastError instanceof Error ? lastError.message : String(lastError);
  throw new Error(`线上地址 ${verifyUrl} 校验失败：${message}`);
}

/**
 * 执行一次安全部署：校验产物 → 备份旧版本 → 镜像部署 → 本地校验 → 可选线上校验。
 * 任意一步失败都会尝试回滚到部署前的备份，然后抛出错误。
 */
export async function deployBuild({
  sourceDir,
  targetDir,
  backupRoot,
  expectedSignature,
  items,
  allowInit = false,
  verifyUrl = '',
  keepBackups = 5,
  log = () => {},
}) {
  validateBuildOutput({ sourceDir, expectedSignature, items });

  const targetExisted = existsSync(targetDir);
  if (targetExisted && !statSync(targetDir).isDirectory()) {
    throw new Error(`部署目标不是目录：${targetDir}`);
  }

  const hadContent = targetExisted && readdirSync(targetDir).length > 0;
  if (hadContent) {
    const marker = readBuildMarker(targetDir);
    if (!marker && !allowInit) {
      throw new Error(
        `部署目录 ${targetDir} 非空且没有 ${BUILD_MARKER_FILENAME} 标记，可能不是自动同步管理的站点。` +
          `请确认路径无误后，先执行一次 AUTO_SYNC_DEPLOY_INIT=1 npm run sync 完成接管。`,
      );
    }
  }

  const backupPath = createBackup(targetDir, backupRoot);
  if (backupPath) {
    log(`已备份当前站点到 ${backupPath}`);
  }

  try {
    mirrorDirectory(sourceDir, targetDir);
    if (!isTargetCurrent({ targetDir, expectedSignature, items })) {
      throw new Error('部署后本地校验失败：文件不完整或文章签名不一致');
    }
    log(`已部署到 ${targetDir} 并通过本地校验`);

    if (verifyUrl) {
      await verifyLiveSite(verifyUrl, { items });
      log(`线上地址校验通过：${verifyUrl}`);
    }

    pruneBackups(backupRoot, keepBackups);
    return { backupPath };
  } catch (error) {
    const details = error instanceof Error ? error.message : String(error);

    if (backupPath) {
      log(`部署或校验失败（${details}），正在回滚到上一版本...`);
      try {
        mirrorDirectory(backupPath, targetDir);
        log('已回滚到上一版本');
      } catch (rollbackError) {
        const rollbackMessage =
          rollbackError instanceof Error ? rollbackError.message : String(rollbackError);
        throw new Error(`${details}；回滚也失败：${rollbackMessage}`);
      }
    } else if (!hadContent) {
      // 目标目录此前不存在或为空：清理这次未完成的首次部署文件，让下次从头重试
      if (targetExisted) {
        for (const name of readdirSync(targetDir)) {
          rmSync(path.join(targetDir, name), { recursive: true, force: true });
        }
      } else {
        rmSync(targetDir, { recursive: true, force: true });
      }
      log('首次部署失败，已清理未完成的文件');
    } else {
      log(`部署失败且没有可回滚的旧版本快照：${details}`);
    }

    throw error;
  }
}
