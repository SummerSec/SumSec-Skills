import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PLUGIN_SKILL_ROOTS } from "./plugin-skill-roots.mjs";
import {
  EXTRA_JSON_FILES,
  INDEPENDENT_PLUGIN_MANIFESTS,
  INLINE_VERSION_FILES,
  MARKETPLACE_MANIFESTS,
  REPO_INTERNAL_SKILL_ROOTS,
  SYNCED_JSON_MANIFESTS,
} from "./manifest-targets.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

function fail(message) {
  errors.push(message);
}

function readJson(relPath) {
  const fullPath = path.join(root, relPath);
  if (!fs.existsSync(fullPath)) {
    fail(`${relPath}: 缺少文件`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(fullPath, "utf8"));
  } catch (err) {
    fail(`${relPath}: JSON 解析失败 (${err.message})`);
    return null;
  }
}

function stripFencedAndInlineCode(markdown) {
  // 去掉围栏代码块与行内代码，避免示例代码里的占位链接触发误报
  return markdown
    .replace(/^```[\s\S]*?^```/gm, "")
    .replace(/`[^`\n]+`/g, "");
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const block = match[1];
  const nameMatch = block.match(/^name:\s*(.+)$/m);
  const descMatch = block.match(/^description:\s*(.+)$/m);
  return {
    name: nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, "") : null,
    hasDescription: Boolean(descMatch),
  };
}

// 1. 读取根 package.json 作为版本单一真相源
const pkg = readJson("package.json");
const rootVersion = pkg?.version;
if (!rootVersion) {
  fail("package.json: 缺少有效 version 字段");
}

// 2. 校验同步 JSON 清单版本号与语法
for (const relPath of SYNCED_JSON_MANIFESTS) {
  const data = readJson(relPath);
  if (!data) continue;
  if (rootVersion && data.version !== rootVersion) {
    fail(
      `${relPath}: version 为 ${data.version}，与 package.json (${rootVersion}) 不一致；请运行 npm run bump-version`,
    );
  }
}

// 3. 校验独立版本插件（如 semantic-linter）各平台 manifest 版本一致
const independentVersions = new Map();
for (const [pluginName, manifestPaths] of Object.entries(INDEPENDENT_PLUGIN_MANIFESTS)) {
  let expected = null;
  for (const relPath of manifestPaths) {
    const data = readJson(relPath);
    if (!data) continue;
    if (!data.version) {
      fail(`${relPath}: 缺少 version 字段`);
      continue;
    }
    if (expected === null) {
      expected = data.version;
    } else if (data.version !== expected) {
      fail(`${relPath}: version 为 ${data.version}，与 ${manifestPaths[0]} (${expected}) 不一致`);
    }
  }
  if (expected) {
    independentVersions.set(pluginName, expected);
  }
}

// 4. 校验 marketplace 条目版本、source 语法与目标目录存在性
for (const { path: relPath, sourceStyle } of MARKETPLACE_MANIFESTS) {
  const data = readJson(relPath);
  if (!data) continue;
  if (!Array.isArray(data.plugins) || data.plugins.length === 0) {
    fail(`${relPath}: plugins 数组为空或缺失`);
    continue;
  }
  for (const entry of data.plugins) {
    const pluginName = entry?.name;
    if (!pluginName) {
      fail(`${relPath}: 存在缺少 name 的插件条目`);
      continue;
    }
    const expectedVersion = independentVersions.get(pluginName) ?? rootVersion;
    if (expectedVersion && entry.version !== expectedVersion) {
      fail(
        `${relPath}: 条目 ${pluginName} 的 version 为 ${entry.version}，预期 ${expectedVersion}；请运行 npm run bump-version`,
      );
    }
    let pluginRelDir = null;
    if (sourceStyle === "string") {
      if (typeof entry.source !== "string") {
        fail(`${relPath}: 条目 ${pluginName} 的 source 必须为相对路径字符串`);
      } else {
        pluginRelDir = entry.source;
      }
    } else if (sourceStyle === "codex-local") {
      if (entry.source?.source !== "local" || typeof entry.source?.path !== "string") {
        fail(`${relPath}: Codex 条目 ${pluginName} 的 source 必须为 { source: "local", path: "./<plugin>" }`);
      } else {
        pluginRelDir = entry.source.path;
      }
    }
    if (pluginRelDir) {
      const pluginAbsDir = path.resolve(root, pluginRelDir);
      if (!fs.existsSync(pluginAbsDir) || !fs.statSync(pluginAbsDir).isDirectory()) {
        fail(`${relPath}: 条目 ${pluginName} 指向的目录不存在 (${pluginRelDir})`);
      }
    }
  }
}

// 5. 校验非 JSON 入口内联版本
for (const { path: relPath, pattern } of INLINE_VERSION_FILES) {
  const fullPath = path.join(root, relPath);
  if (!fs.existsSync(fullPath)) {
    fail(`${relPath}: 缺少文件`);
    continue;
  }
  const content = fs.readFileSync(fullPath, "utf8");
  const match = content.match(pattern);
  if (!match) {
    fail(`${relPath}: 未匹配到内联 version 声明`);
  } else if (rootVersion && match[2] !== rootVersion) {
    fail(
      `${relPath}: 内联 version 为 ${match[2]}，与 package.json (${rootVersion}) 不一致；请运行 npm run bump-version`,
    );
  }
}

// 6. 校验额外 JSON 文件可解析
for (const relPath of EXTRA_JSON_FILES) {
  readJson(relPath);
}

// 7. 校验 AGENTS.md -> CLAUDE.md 软链接
const agentsPath = path.join(root, "AGENTS.md");
if (!fs.existsSync(agentsPath)) {
  fail("AGENTS.md: 缺少文件或软链接目标无效");
} else {
  const stat = fs.lstatSync(agentsPath);
  if (!stat.isSymbolicLink()) {
    fail("AGENTS.md: 必须是指向 CLAUDE.md 的软链接，不得提交普通副本");
  } else {
    const linkTarget = fs.readlinkSync(agentsPath);
    if (linkTarget !== "CLAUDE.md") {
      fail(`AGENTS.md: 软链接目标为 ${linkTarget}，预期 CLAUDE.md`);
    }
  }
}

// 8. 校验根 skills/ 聚合目录软链接无断链
const rootSkillsDir = path.join(root, "skills");
let symlinkCount = 0;
if (fs.existsSync(rootSkillsDir)) {
  for (const entry of fs.readdirSync(rootSkillsDir)) {
    if (entry.startsWith(".")) continue;
    const entryPath = path.join(rootSkillsDir, entry);
    const lstat = fs.lstatSync(entryPath);
    if (!lstat.isSymbolicLink()) {
      fail(`skills/${entry}: 根 skills/ 聚合入口必须使用软链接指向插件目录`);
      continue;
    }
    symlinkCount += 1;
    if (!fs.existsSync(entryPath) || !fs.statSync(entryPath).isDirectory()) {
      fail(`skills/${entry}: 软链接断链 (${fs.readlinkSync(entryPath)})`);
      continue;
    }
    if (!fs.existsSync(path.join(entryPath, "SKILL.md"))) {
      fail(`skills/${entry}: 软链接目标缺少 SKILL.md`);
    }
  }
}

// 9. 校验全部 SKILL.md 的 frontmatter、相对链接与本机绝对路径泄露
const SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MD_LINK_RE = /\[[^\]]*\]\(([^)\s]+)\)/g;
const LOCAL_ABS_PATH_RE = /(\/Users\/|\/home\/|[A-Z]:\\Users\\)/;
let skillCount = 0;

for (const skillRoot of [...PLUGIN_SKILL_ROOTS, ...REPO_INTERNAL_SKILL_ROOTS]) {
  const absRoot = path.join(root, skillRoot);
  if (!fs.existsSync(absRoot)) {
    fail(`${skillRoot}: Skill 根目录不存在`);
    continue;
  }
  for (const entry of fs.readdirSync(absRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const skillDir = path.join(absRoot, entry.name);
    const skillFile = path.join(skillDir, "SKILL.md");
    const relSkillFile = path.relative(root, skillFile);
    if (!fs.existsSync(skillFile)) {
      fail(`${skillRoot}/${entry.name}: 目录缺少 SKILL.md`);
      continue;
    }
    skillCount += 1;
    const content = fs.readFileSync(skillFile, "utf8");
    const fm = parseFrontmatter(content);
    if (!fm) {
      fail(`${relSkillFile}: 缺少 YAML frontmatter`);
    } else {
      if (!fm.name) {
        fail(`${relSkillFile}: frontmatter 缺少 name 字段`);
      } else {
        if (!SKILL_NAME_RE.test(fm.name)) {
          fail(`${relSkillFile}: name (${fm.name}) 必须使用小写 kebab-case`);
        }
        if (fm.name !== entry.name) {
          fail(`${relSkillFile}: frontmatter name (${fm.name}) 与目录名 (${entry.name}) 不一致`);
        }
      }
      if (!fm.hasDescription) {
        fail(`${relSkillFile}: frontmatter 缺少 description 字段`);
      }
    }

    // 检查正文相对链接是否有效
    const body = stripFencedAndInlineCode(content);
    for (const match of body.matchAll(MD_LINK_RE)) {
      const rawTarget = match[1];
      if (/^(https?:\/\/|mailto:|#|file:\/\/)/.test(rawTarget)) continue;
      let targetPath = rawTarget.split("#", 1)[0];
      if (!targetPath) continue;
      if (targetPath.startsWith("${CLAUDE_SKILL_DIR}/")) {
        targetPath = targetPath.slice("${CLAUDE_SKILL_DIR}/".length);
      }
      const resolved = path.resolve(skillDir, targetPath);
      if (!fs.existsSync(resolved)) {
        fail(`${relSkillFile}: 相对链接目标不存在 (${rawTarget})`);
      }
    }

    // 检查本机绝对路径泄露
    const lines = content.split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (LOCAL_ABS_PATH_RE.test(line)) {
        fail(`${relSkillFile}:${idx + 1}: 包含本机绝对路径，请改用 \${CLAUDE_SKILL_DIR} 或相对路径`);
      }
    });
  }
}

if (errors.length > 0) {
  console.error(`manifest validation failed (${errors.length} issues):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `manifest validation ok: version ${rootVersion}, ${SYNCED_JSON_MANIFESTS.length} synced manifests, ${MARKETPLACE_MANIFESTS.length} marketplaces, ${symlinkCount} root symlinks, ${skillCount} skills`,
);
