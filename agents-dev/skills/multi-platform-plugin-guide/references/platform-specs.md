# 多平台插件规范明细与官方入口

本文件由 `multi-platform-plugin-guide` 按需加载（工具路径：`${CLAUDE_SKILL_DIR}/references/platform-specs.md`）。仅在修改特定平台的 manifest、hooks、marketplace 语法或排查平台兼容行为时读取对应小节。

## 1. 官方文档索引

开发或审查平台适配前，优先对照对应平台最新官方文档：

| 平台 | 官方开发指南 |
|------|--------------|
| Claude Code | [Plugins reference](https://code.claude.com/docs/en/plugins-reference) |
| Codex | [Build plugins](https://developers.openai.com/codex/plugins/build) |
| Cursor | [Plugins Reference](https://cursor.com/docs/reference/plugins) |
| OpenClaw | [Building plugins](https://docs.openclaw.ai/plugins/building-plugins)、[Skills](https://docs.openclaw.ai/tools/skills) |
| OpenCode | [Plugins](https://open-code.ai/en/docs/plugins) |
| Hermes Agent | [Plugins](https://hermes-agent.nousresearch.com/docs/user-guide/features/plugins)、[Skills System](https://hermes-agent.nousresearch.com/docs/user-guide/features/skills) |
| DeepSeek Harness | [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness)、[`@deepseek-ai/dsh`](https://www.npmjs.com/package/@deepseek-ai/dsh)（本仓按 `0.1.0-rc.6` 验证，prerelease 升级前须复核 contract） |
| Pi | [Pi Packages](https://pi.dev/docs/latest/packages)、[Skills](https://github.com/earendil-works/pi/blob/main/packages/coding-agent/docs/skills.md) |

## 2. Claude Code

- `.claude-plugin/` 下只放 manifest；组件目录留在插件根目录（`skills/`、`commands/`、`agents/`、`hooks/hooks.json`、`.mcp.json` 等）。
- 自定义路径必须相对插件根、以 `./` 开头、不得使用 `..`。
- Hook 命令引用插件内文件用 `${CLAUDE_PLUGIN_ROOT}`；可变状态只写 `${CLAUDE_PLUGIN_DATA}`。
- 每次发布必须同时 bump 根 `.claude-plugin/marketplace.json` 中各条目 `version` 与子插件 `.claude-plugin/plugin.json`。

## 3. Codex

- 插件 manifest 为 `.codex-plugin/plugin.json`；组件留在插件根目录，路径以 `./` 开头且不越界。
- 仓库级 marketplace 为 `.agents/plugins/marketplace.json`；本仓各子插件条目使用 `source: { "source": "local", "path": "./<plugin>" }`，`path` 相对 marketplace 根目录解析。
- Git 安装 marketplace 使用 `codex plugin marketplace add SummerSec/SumSec-Skills --ref master`；若未来单条插件需指向远端 Git 源，官方支持 `source: "url"`（仓库根）或 `source: "git-subdir"`（仓库子目录）配合 `url`、`ref` / `sha`。
- Codex hooks 从 `.codex/hooks.json` 或 `.codex/config.toml` 发现，事件名使用官方大小写：`SessionStart`、`PreToolUse`、`PermissionRequest`、`PostToolUse`、`PreCompact`、`PostCompact`、`UserPromptSubmit`、`SubagentStart`、`SubagentStop`、`Stop`。
- repo-local hook 命令优先从 git root 定位脚本；非托管 hook 变更后须在 Codex 重新 review/trust。

## 4. Cursor

- Manifest：`.cursor-plugin/plugin.json`、`.cursor-plugin/marketplace.json`；可选规则在 `.cursor/rules/*.mdc`（保留 `description` 与 `alwaysApply: true`）。
- 官方 schema 中条目 `source` 表示 Git 检出副本内的相对路径（如 `./writing-zh`），**不存在** Codex 的 `source: { "source": "url" | "git-subdir" }` 嵌套结构；在条目上补齐 `repository` 与 `homepage` 标明规范 Git URL。
- Cursor hook 事件名为小写（`sessionStart`、`postToolUse`、`stop`），输出顶层 `{ "additional_context": "..." }`；不要用 `preToolUse` 注入上下文。

## 5. OpenClaw / OpenCode / Hermes

- **OpenClaw**：`openclaw.plugin.json`（`id`、`version`、`main`、`description`、`skills`）、`openclaw/index.js`（对齐 `version`）、`openclaw/skills/sumsec-skills/SKILL.md`（保持 AgentSkills 兼容）。插件 skills 优先级低于 workspace/personal skill。
- **OpenCode**：`opencode/plugins/sumsec-skills.mjs`（维护 `SKILL_DIRS` 与 inline `version`）与静态规则 `opencode/sumsec-skills-rules.md`。
- **Hermes**：`hermes/skills/sumsec-skills/SKILL.md`（保留 `version`、`category`、`tags` frontmatter）与 `hermes/hermes.md`。不假设 Hermes 支持 JS hook 模型。

## 6. DeepSeek Harness (DSH)

- 根 `package.json` 用 `dsh.bundle.patch` 声明 `./dsh/cordis.patch.yml`（Cordis patch list）。
- `dsh/cordis.patch.yml` 按 `id: skill-filesystem` 整行覆盖 base 配置（Cordis 不做局部 merge），必须完整保留 `providerName: filesystem`、`includeDefaultRoots: true` 与全部 `customSkillDirs`（通过 `baseUrl` 指向真实 `<plugin>/skills/`）。
- filesystem provider 只发现 custom root 下一层的 `<skill>/SKILL.md`；插件根增删时必须同步更新 `scripts/plugin-skill-roots.mjs`、`dsh/cordis.patch.yml`、`dsh/README.md` 与根 `README.md`。
- `--patch` 仅作单次 overlay；持久启用分两步：`dsh plugin --profile <profile> add --workspace-root --ignore-scripts <package>` 安装依赖，再把 `sumsec-skills` 追加到 `$DSH_HOME/profiles/<profile>/package.json` 的 `dsh.profile.bundles`。

## 7. Pi Coding Agent

- 根 `package.json` 用 `pi.skills` 列出真实 `<plugin>/skills/` 目录并带 `pi-package` keyword；不要把根 `skills/` symlink 聚合入口写入 `pi.skills`（Pi glob 不穿越 symlink）。
- 本仓 `.pi/settings.json` 的 `packages` 必须为 `[".."]`（相对 `.pi/settings.json` 解析到仓库根，不得写 `"."`）。
- 外部项目安装：`pi install git:github.com/SummerSec/SumSec-Skills` 或 `pi install -l <绝对路径>`；临时试加载：`pi -e git:github.com/SummerSec/SumSec-Skills`。
- `scripts/postinstall.mjs` 在 `PI_CODING_AGENT=true` / `AI_AGENT=pi` 或 submodule 未初始化时跳过同步。
- 插件根增删时同步更新 `scripts/plugin-skill-roots.mjs`、根 `package.json` 的 `pi.skills`、`pi/README.md`，与 DSH mount 保持同一组根。
