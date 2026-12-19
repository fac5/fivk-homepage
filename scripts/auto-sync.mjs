#!/usr/bin/env node
/**
 * RSS 自动同步脚本（定时任务入口）
 * ------------------------------------------------------------------
 * 一次完整流程：
 *   RSS 抓取 → 与本地 posts.json 比较签名 → 有变化才构建 → 可选部署到站点目录 → 校验（失败回滚）
 *
 * 常用环境变量：
 *  - AUTO_SYNC_DEPLOY_DIR   站点静态文件目录（Nginx root）；不配置则只更新本地 dist，不部署
 *  - AUTO_SYNC_VERIFY_URL   部署后校验的线上地址，默认不校验；设为 off 也可关闭
 *  - AUTO_SYNC_DEPLOY_INIT  设为 1 时允许首次接管一个非空且没有标记的部署目录
 *  - AUTO_SYNC_FORCE        设为 1 时忽略“无变化”判断，强制执行构建与部署
 *  - AUTO_SYNC_KEEP_BACKUPS 保留的备份数量，默认 5
 *  - AUTO_SYNC_STATE_DIR    状态目录（锁、日志、备份），默认项目下的 .sync
 *  - RSS_FEED_URL           临时覆盖 RSS 订阅源地址
 *
 * 退出码：0 成功或无变化；1 抓取/构建/部署/校验失败（失败时不会破坏当前线上版本）。
 */
import { spawnSync } from 'node:child_process';
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_FEED_URL,
  fetchLatestPosts,
  itemsSignature,
  readPostsData,
  writePostsData,
} from './lib/rss.mjs';
import {
  deployBuild,
  isTargetCurrent,
  validateBuildOutput,
} from './lib/deploy.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POSTS_PATH = path.join(ROOT_DIR, 'src', 'data', 'posts.json');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const STATE_DIR = process.env.AUTO_SYNC_STATE_DIR
  ? path.resolve(process.env.AUTO_SYNC_STATE_DIR)
  : path.join(ROOT_DIR, '.sync');
const LOCK_DIR = path.join(STATE_DIR, 'auto-sync.lock');
const LOG_FILE = path.join(STATE_DIR, 'auto-sync.log');
const LOCK_STALE_MS = 10 * 60 * 1000;
const LOG_MAX_BYTES = 1024 * 1024;

function prepareLogger() {
  mkdirSync(STATE_DIR, { recursive: true });
  try {
    if (statSync(LOG_FILE).size > LOG_MAX_BYTES) {
      const rotated = `${LOG_FILE}.1`;
      rmSync(rotated, { force: true });
      renameSync(LOG_FILE, rotated);
    }
  } catch {
    // 日志文件不存在时无需轮转
  }

  return (message) => {
    const line = `[${new Date().toISOString()}] [auto-sync] ${message}`;
    console.log(line);
    try {
      appendFileSync(LOG_FILE, `${line}\n`, 'utf8');
    } catch {
      // 写日志失败不影响同步主流程
    }
  };
}

function createLock() {
  mkdirSync(LOCK_DIR);
  writeFileSync(
    path.join(LOCK_DIR, 'owner.json'),
    `${JSON.stringify({ pid: process.pid, startedAt: new Date().toISOString() })}\n`,
    'utf8',
  );
}

function acquireLock(log) {
  mkdirSync(STATE_DIR, { recursive: true });
  try {
    createLock();
    return true;
  } catch (error) {
    if (error?.code !== 'EEXIST') throw error;
  }

  let ageMs = 0;
  try {
    ageMs = Date.now() - statSync(LOCK_DIR).mtimeMs;
  } catch {
    ageMs = LOCK_STALE_MS + 1;
  }

  if (ageMs > LOCK_STALE_MS) {
    log('发现超过 10 分钟的过期锁文件，自动清理后重试');
    rmSync(LOCK_DIR, { recursive: true, force: true });
    try {
      createLock();
      return true;
    } catch (error) {
      if (error?.code === 'EEXIST') return false;
      throw error;
    }
  }

  return false;
}

function releaseLock() {
  try {
    const ownerFile = path.join(LOCK_DIR, 'owner.json');
    const owner = existsSync(ownerFile) ? JSON.parse(readFileSync(ownerFile, 'utf8')) : null;
    if (owner?.pid === process.pid) {
      rmSync(LOCK_DIR, { recursive: true, force: true });
    }
  } catch {
    // 释放锁失败不覆盖主流程结果，过期锁会在下次运行时被清理
  }
}

function resolveDeployDir() {
  const raw = (process.env.AUTO_SYNC_DEPLOY_DIR ?? '').trim();
  if (!raw) return null;

  const resolved = path.resolve(raw);
  if (resolved === path.parse(resolved).root) {
    throw new Error('AUTO_SYNC_DEPLOY_DIR 不能是磁盘根目录');
  }
  if (resolved === ROOT_DIR) {
    throw new Error('AUTO_SYNC_DEPLOY_DIR 不能是项目根目录');
  }
  return resolved;
}

function runBuild(log) {
  const windows = process.platform === 'win32';
  const result = spawnSync(
    windows ? 'npm run build' : 'npm',
    windows ? [] : ['run', 'build'],
    {
      cwd: ROOT_DIR,
      env: { ...process.env, SKIP_RSS_FETCH: '1' },
      stdio: 'inherit',
      shell: windows,
    },
  );

  if (result.error) {
    log(`无法启动构建命令：${result.error.message}`);
    return false;
  }
  if (result.status !== 0) {
    log(`构建失败（退出码 ${result.status ?? '未知'}）`);
    return false;
  }
  return true;
}

function localBuildCurrent({ signature, items }) {
  try {
    return isTargetCurrent({ targetDir: DIST_DIR, expectedSignature: signature, items });
  } catch {
    return false;
  }
}

function targetDeployCurrent({ deployDir, signature, items }) {
  try {
    return isTargetCurrent({ targetDir: deployDir, expectedSignature: signature, items });
  } catch {
    return false;
  }
}

async function runSync(log) {
  const feedUrl = process.env.RSS_FEED_URL || DEFAULT_FEED_URL;
  const force = process.env.AUTO_SYNC_FORCE === '1';

  let items;
  try {
    items = await fetchLatestPosts({ feedUrl });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log(`RSS 抓取失败：${message}；本次不更新站点，线上保持上一版本`);
    return 1;
  }

  const signature = itemsSignature(items);
  const previous = await readPostsData(POSTS_PATH);
  const previousSignature = previous ? itemsSignature(previous.items) : null;
  const postsChanged = previousSignature !== signature;

  log(
    `RSS 最新 ${items.length} 篇，签名 ${signature}` +
      `（本地数据签名 ${previousSignature ?? '无'}）`,
  );
  for (const item of items) {
    log(`  - ${item.date}  ${item.title}`);
  }

  if (postsChanged) {
    await writePostsData(POSTS_PATH, {
      source: feedUrl,
      updatedAt: new Date().toISOString(),
      items,
    });
    log('最新文章发生变化，已更新 src/data/posts.json');
  } else {
    log('最新文章与本地数据一致，无需改写 src/data/posts.json');
  }

  const buildCurrent = localBuildCurrent({ signature, items });
  let built = false;

  if (force || postsChanged || !buildCurrent) {
    log('开始构建并预渲染首页...');
    if (!runBuild(log)) {
      log('构建未完成，本次不部署，线上保持上一版本');
      return 1;
    }
    validateBuildOutput({ sourceDir: DIST_DIR, expectedSignature: signature, items });
    built = true;
    log('本地构建完成并通过完整性与签名校验');
  } else {
    log('本地 dist 已是最新，跳过构建');
  }

  const deployDir = resolveDeployDir();
  if (!deployDir) {
    log(
      built
        ? '未配置 AUTO_SYNC_DEPLOY_DIR：仅更新了本地 dist，没有部署到线上目录'
        : '没有需要更新的内容（未配置 AUTO_SYNC_DEPLOY_DIR，不执行部署）',
    );
    return 0;
  }

  const deployCurrent = targetDeployCurrent({ deployDir, signature, items });
  if (deployCurrent && !force) {
    log(`部署目录已是最新（${deployDir}），无需重复部署`);
    return 0;
  }

  const rawVerifyUrl = (process.env.AUTO_SYNC_VERIFY_URL ?? '').trim();
  const verifyUrl = rawVerifyUrl.toLowerCase() === 'off' ? '' : rawVerifyUrl;
  const parsedKeep = Number.parseInt(process.env.AUTO_SYNC_KEEP_BACKUPS ?? '5', 10);
  const keepBackups = Number.isFinite(parsedKeep) && parsedKeep > 0 ? parsedKeep : 5;
  const allowInit = process.env.AUTO_SYNC_DEPLOY_INIT === '1';

  log(`开始部署到 ${deployDir}${verifyUrl ? `，部署后校验 ${verifyUrl}` : ''}`);
  const result = await deployBuild({
    sourceDir: DIST_DIR,
    targetDir: deployDir,
    backupRoot: path.join(STATE_DIR, 'backups'),
    expectedSignature: signature,
    items,
    allowInit,
    verifyUrl,
    keepBackups,
    log,
  });

  log(
    `同步完成：最新文章已上线${result.backupPath ? `，旧版本备份在 ${result.backupPath}` : '（首次部署）'}`,
  );
  return 0;
}

async function main() {
  const log = prepareLogger();

  if (!acquireLock(log)) {
    log('已有同步任务正在运行，跳过本次检查');
    return 0;
  }

  try {
    return await runSync(log);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log(`同步失败：${message}`);
    return 1;
  } finally {
    releaseLock();
  }
}

process.exitCode = await main();
