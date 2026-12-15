/**
 * 多平台插件清单与内联版本目标（单一真相源）。
 * 供 scripts/validate-manifests.mjs 与 scripts/bump-version.mjs 共享。
 */

/** 随根 package.json 版本同步的独立 JSON 清单 */
export const SYNCED_JSON_MANIFESTS = [
  "plugin.json",
  ".claude-plugin/plugin.json",
  ".cursor-plugin/plugin.json",
  ".codex-plugin/plugin.json",
  "writing-zh/.claude-plugin/plugin.json",
  "writing-zh/.codex-plugin/plugin.json",
  "dev-tools/.claude-plugin/plugin.json",
  "dev-tools/.codex-plugin/plugin.json",
  "agents-dev/.claude-plugin/plugin.json",
  "agents-dev/.codex-plugin/plugin.json",
  "claude-md-management/.claude-plugin/plugin.json",
  "claude-md-management/.codex-plugin/plugin.json",
  "openclaw.plugin.json",
];

/** 独立版本插件（版本号跟随上游，但各平台 manifest 与 marketplace 条目必须一致） */
export const INDEPENDENT_PLUGIN_MANIFESTS = {
  "semantic-linter": [
    "semantic-linter/.claude-plugin/plugin.json",
    "semantic-linter/.codex-plugin/plugin.json",
    "semantic-linter/.cursor-plugin/plugin.json",
  ],
};

/** Marketplace 清单及其 source 字段语法类型 */
export const MARKETPLACE_MANIFESTS = [
  { path: ".claude-plugin/marketplace.json", sourceStyle: "string" },
  { path: ".cursor-plugin/marketplace.json", sourceStyle: "string" },
  { path: ".agents/plugins/marketplace.json", sourceStyle: "codex-local" },
];

/** 随根 package.json 版本同步的非 JSON 内联版本入口 */
export const INLINE_VERSION_FILES = [
  {
    path: "openclaw/index.js",
    pattern: /(version:\s*")([^"]+)(")/,
  },
  {
    path: "opencode/plugins/sumsec-skills.mjs",
    pattern: /(version:\s*")([^"]+)(")/,
  },
  {
    path: "hermes/skills/sumsec-skills/SKILL.md",
    pattern: /(^version:\s*")([^"]+)(")/m,
  },
];

/** 校验时额外解析但不随版本字段同步的 JSON 文件 */
export const EXTRA_JSON_FILES = [".pi/settings.json"];

/** 校验 skill 完整性时扫描的根目录（分发插件 + 仓库内工具 skill） */
export const REPO_INTERNAL_SKILL_ROOTS = [".claude/skills"];
