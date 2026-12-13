---
name: multi-platform-plugin-guide
description: "用于维护 SumSec-Skills 多平台插件元数据、版本号与发布清单：package.json、plugin.json、Claude/Cursor/Codex/DSH/Pi/OpenClaw/OpenCode/Hermes manifest、marketplace JSON 与安装文档。"
---

# 多平台插件元数据与发布清单（SumSec-Skills）

用于同步本仓库的多平台插件注册清单、版本号、关键词与安装文档。各平台详细字段规范与官方文档索引见 [多平台规范明细](references/platform-specs.md)（工具路径：`${CLAUDE_SKILL_DIR}/references/platform-specs.md`）。

## 何时使用

- 新增/删除插件目录、调整插件对外名称/描述/关键词，或准备 bump 仓库版本。
- 修改 `.claude-plugin/`、`.cursor-plugin/`、`.codex-plugin/`、`.agents/plugins/marketplace.json`、`package.json`、`plugin.json`。
- 修改 DSH（`dsh/cordis.patch.yml`、`scripts/validate-dsh.mjs`）、Pi（`package.json` 的 `pi.skills`、`.pi/settings.json`、`scripts/validate-pi.mjs`）、OpenClaw、OpenCode 或 Hermes 入口。

## SumSec-Skills 发布清单（必查全表）

多插件仓发布或增删插件时，**marketplace 条目 `version` 必须与对应子插件 manifest `version` 完全一致**，不得只改根 manifest：

1. `package.json`（根 `version`、`pi.skills`、`dsh.bundle.patch`）
2. `plugin.json`（根 `version`、`description`、`keywords`）
3. `.claude-plugin/plugin.json`
4. `.claude-plugin/marketplace.json` → 每个 `plugins[].version` 与条目列表
5. `.cursor-plugin/plugin.json`
6. `.cursor-plugin/marketplace.json` → 每个 `plugins[].version` 与条目列表
7. `.codex-plugin/plugin.json`
8. `.agents/plugins/marketplace.json` → 每个 Codex 插件条目 `version` 与 `path`
9. `writing-zh/.claude-plugin/plugin.json`、`writing-zh/.codex-plugin/plugin.json`
10. `dev-tools/.claude-plugin/plugin.json`、`dev-tools/.codex-plugin/plugin.json`
11. `agents-dev/.claude-plugin/plugin.json`、`agents-dev/.codex-plugin/plugin.json`
12. `claude-md-management/.claude-plugin/plugin.json`、`claude-md-management/.codex-plugin/plugin.json`
13. `semantic-linter/.claude-plugin/plugin.json`、`semantic-linter/.codex-plugin/plugin.json`、`semantic-linter/.cursor-plugin/plugin.json`（版本号跟随上游，不随本仓强行改写）
14. `openclaw.plugin.json`、`openclaw/index.js`（inline `version`）、`openclaw/skills/sumsec-skills/SKILL.md`
15. `opencode/plugins/sumsec-skills.mjs`（`SKILL_DIRS` 与 inline `version`）、`opencode/sumsec-skills-rules.md`
16. `hermes/skills/sumsec-skills/SKILL.md`（inline `version`）

## 插件根增删联动清单（DSH + Pi + 文档）

新增或删除插件目录时，额外同步以下 6 处（与 `scripts/plugin-skill-roots.mjs` 保持单一真相源）：

1. `scripts/plugin-skill-roots.mjs`（`PLUGIN_SKILL_ROOTS`）
2. `package.json` 的 `pi.skills`
3. `dsh/cordis.patch.yml` 的 `customSkillDirs`
4. `dsh/README.md` 与 `pi/README.md` 中的插件根数量说明
5. 根 `README.md` 与 `CLAUDE.md`（布局树、安装命令、插件一览表）
6. 上方第 14–16 项的 OpenClaw / OpenCode / Hermes 入口

## 发布前验证门禁

每次改动 manifest、插件根或版本后，执行以下验证：

```bash
# 1. JSON 解析检查（覆盖根、marketplace 与全量子插件 manifest）
node -e "const fs=require('fs'); for (const f of ['package.json','plugin.json','.claude-plugin/plugin.json','.claude-plugin/marketplace.json','.cursor-plugin/plugin.json','.cursor-plugin/marketplace.json','.codex-plugin/plugin.json','.agents/plugins/marketplace.json','openclaw.plugin.json','.pi/settings.json']) JSON.parse(fs.readFileSync(f,'utf8')); console.log('json ok')"

# 2. DSH 与 Pi 根校验
npm run validate:dsh
npm run validate:pi

# 3. 旧版本号残留检查（按目标前序版本替换正则）
rg --hidden -n "1\.0\.4[0-9]" package.json plugin.json .claude-plugin .cursor-plugin .codex-plugin .agents/plugins writing-zh/.claude-plugin writing-zh/.codex-plugin dev-tools/.claude-plugin dev-tools/.codex-plugin agents-dev/.claude-plugin agents-dev/.codex-plugin claude-md-management/.claude-plugin claude-md-management/.codex-plugin openclaw.plugin.json openclaw/index.js opencode/plugins/sumsec-skills.mjs hermes/skills/sumsec-skills/SKILL.md

# 4. 空白、冲突标记与 AGENTS.md 软链接检查
git diff --check
git ls-files -s AGENTS.md CLAUDE.md
```

若改动涉及 DSH patch contract 或分发文件列表，补充检查 `npm pack --dry-run --ignore-scripts --json`，以及在独立临时 `DSH_HOME` 中验证 `npx --yes @deepseek-ai/dsh@0.1.0-rc.6 --profile headless --patch ./dsh/cordis.patch.yml --dump-config`（测试后清理临时目录，不改动用户真实 profile）。

## 关键避坑提醒

- **Codex vs Cursor**：Codex `.agents/plugins/marketplace.json` 用 `source: { "source": "local", "path": "./<plugin>" }`；Cursor `.cursor-plugin/marketplace.json` 用字符串 `source: "./<plugin>"` + 条目级 `repository`，不得混用语法。
- **Pi `pi.skills`**：必须写 `<plugin>/skills` 真实目录，不得写根 `skills/` symlink 目录；`.pi/settings.json` 必须写 `[".."]`。
- **DSH `cordis.patch.yml`**：整行替换 `skill-filesystem`，必须保留 `includeDefaultRoots: true` 与全部 `customSkillDirs`，不得只写增量目录。

完整平台细则与官方链接按需读 `${CLAUDE_SKILL_DIR}/references/platform-specs.md`。
