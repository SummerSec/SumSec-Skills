import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  INDEPENDENT_PLUGIN_MANIFESTS,
  INLINE_VERSION_FILES,
  MARKETPLACE_MANIFESTS,
  SYNCED_JSON_MANIFESTS,
} from "./manifest-targets.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const INDEPENDENT_NAMES = new Set(Object.keys(INDEPENDENT_PLUGIN_MANIFESTS));

function parseArgs(argv) {
  let dryRun = false;
  let targetVersion = null;
  for (const arg of argv) {
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--sync") {
      // 从 package.json 读取当前版本并同步到其余清单
    } else if (arg === "-h" || arg === "--help") {
      console.log(
        [
          "用法:",
          "  node scripts/bump-version.mjs <new-version> [--dry-run]  升级全仓版本号并同步全部多平台清单",
          "  node scripts/bump-version.mjs [--sync] [--dry-run]       以 package.json 当前版本同步其余清单",
          "",
          "说明: semantic-linter 版本跟随上游，本脚本保留其独立版本不覆盖。",
        ].join("\n"),
      );
      process.exit(0);
    } else if (arg.startsWith("-")) {
      console.error(`未知参数: ${arg}`);
      process.exit(1);
    } else if (!targetVersion) {
      targetVersion = arg;
    } else {
      console.error(`多余的位置参数: ${arg}`);
      process.exit(1);
    }
  }
  return { dryRun, targetVersion };
}

function detectIndent(raw) {
  const match = raw.match(/\n([ \t]+)"/);
  return match ? match[1] : "  ";
}

function writeJsonPreservingStyle(fullPath, rawBefore, data, dryRun) {
  const indent = detectIndent(rawBefore);
  const trailingNewline = rawBefore.endsWith("\n") ? "\n" : "";
  const nextRaw = `${JSON.stringify(data, null, indent)}${trailingNewline}`;
  if (nextRaw === rawBefore) return false;
  if (!dryRun) {
    fs.writeFileSync(fullPath, nextRaw, "utf8");
  }
  return true;
}

const { dryRun, targetVersion } = parseArgs(process.argv.slice(2));
const pkgPath = path.join(root, "package.json");
const pkgRaw = fs.readFileSync(pkgPath, "utf8");
const pkgData = JSON.parse(pkgRaw);
const version = targetVersion ?? pkgData.version;

if (!SEMVER_RE.test(version)) {
  console.error(`版本号格式无效: ${version}（预期如 1.0.52）`);
  process.exit(1);
}

const changed = [];

// 1. 同步 package.json
if (pkgData.version !== version) {
  const prev = pkgData.version;
  pkgData.version = version;
  if (writeJsonPreservingStyle(pkgPath, pkgRaw, pkgData, dryRun)) {
    changed.push(`package.json: ${prev} -> ${version}`);
  }
}

// 2. 同步单版本 JSON 清单
for (const relPath of SYNCED_JSON_MANIFESTS) {
  const fullPath = path.join(root, relPath);
  const raw = fs.readFileSync(fullPath, "utf8");
  const data = JSON.parse(raw);
  if (data.version !== version) {
    const prev = data.version;
    data.version = version;
    if (writeJsonPreservingStyle(fullPath, raw, data, dryRun)) {
      changed.push(`${relPath}: ${prev} -> ${version}`);
    }
  }
}

// 3. 同步 marketplace 中非独立版本插件的条目版本
for (const { path: relPath } of MARKETPLACE_MANIFESTS) {
  const fullPath = path.join(root, relPath);
  const raw = fs.readFileSync(fullPath, "utf8");
  const data = JSON.parse(raw);
  const updates = [];
  for (const entry of data.plugins ?? []) {
    if (INDEPENDENT_NAMES.has(entry.name)) continue;
    if (entry.version !== version) {
      updates.push(`${entry.name}(${entry.version}->${version})`);
      entry.version = version;
    }
  }
  if (updates.length > 0 && writeJsonPreservingStyle(fullPath, raw, data, dryRun)) {
    changed.push(`${relPath}: ${updates.join(", ")}`);
  }
}

// 4. 同步非 JSON 内联版本入口
for (const { path: relPath, pattern } of INLINE_VERSION_FILES) {
  const fullPath = path.join(root, relPath);
  const raw = fs.readFileSync(fullPath, "utf8");
  const match = raw.match(pattern);
  if (!match) {
    console.error(`${relPath}: 未找到内联 version 声明`);
    process.exit(1);
  }
  if (match[2] !== version) {
    const prev = match[2];
    const nextRaw = raw.replace(pattern, `$1${version}$3`);
    if (!dryRun) {
      fs.writeFileSync(fullPath, nextRaw, "utf8");
    }
    changed.push(`${relPath}: ${prev} -> ${version}`);
  }
}

if (changed.length === 0) {
  console.log(`所有多平台清单已是 ${version}，无需修改。`);
} else {
  const prefix = dryRun ? "[dry-run] 将更新" : "已更新";
  console.log(`${prefix} ${changed.length} 个文件至 ${version}:`);
  for (const item of changed) {
    console.log(`  - ${item}`);
  }
}
