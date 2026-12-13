---
name: sync-skills
description: "管理本仓 git submodule 的第三方 skill 与插件同步：添加/删除映射、检查 upstream 更新、运行同步脚本。触发词：sync skills、sync plugins、skill-map.json、--add-plugin、从 submodule 导入。"
---

# Sync Skills — Submodule Skill 与插件同步管理

本仓库从 git submodule（`claude-plugins-official`、`context7`、`semantic-linter-upstream`）引用第三方 skill 与插件，通过**复制同步**落盘到目标插件目录并提交到 git。

脚本与映射表位于 `${CLAUDE_SKILL_DIR}/scripts/`（仓库根相对路径 `.claude/skills/sync-skills/scripts/`，它是本 skill 唯一源）：

| 文件 | 说明 |
|------|------|
| `${CLAUDE_SKILL_DIR}/scripts/sync-skills.py` | 同步脚本（Python 3 标准库，无额外依赖） |
| `${CLAUDE_SKILL_DIR}/scripts/skill-map.json` | 工作映射表（`source → target`），**唯一可编辑入口** |
| `${CLAUDE_SKILL_DIR}/scripts/skill-map.default.json` | 默认模板，`skill-map.json` 缺失时用于初始化 |

## 核心规则

1. **版本与内容分治**：镜像插件遵循「**版本号以本仓为准、内容以 submodule upstream 为准**」。
   - 不得手改镜像目录下的 `SKILL.md` / `scripts` / `references`（如 `claude-md-management/skills/*`、`semantic-linter/skills/*`），下次同步会被 upstream 覆盖；需要修改时应改 upstream 或新建本仓原创 skill。
   - `<mirror>/.claude-plugin/plugin.json` 由 `sync-skills.py` 的 `PLUGIN_LEVEL_IGNORES` 自动保留，手改本仓 `version` 字段安全。
2. **同步产物必须提交，不再加入 `.gitignore`**：marketplace 条目指向同步后的真实目录（如 `./claude-md-management`、`./semantic-linter`），忽略会导致远端安装为空。不要在 `.gitignore` 中屏蔽镜像插件目录。
3. **默认走插件级镜像，不自动聚合到 `agents-dev`**：仅当用户明确要求「聚合到 X 插件」或目标插件含本仓自定义代码时，才使用组件级映射。
4. **先初始化 submodule 再同步**：同步前确保执行过 `git submodule update --init --recursive`。

## 常用操作

### 1. 添加映射并同步

组件级（同步单个 skill/hooks/lib 子目录）：

```bash
python3 "${CLAUDE_SKILL_DIR}/scripts/sync-skills.py" --add "<source_relative_path>" "<target_relative_path>"
# 源可能不存在时追加 --optional
python3 "${CLAUDE_SKILL_DIR}/scripts/sync-skills.py"
```

插件级（纯镜像完整插件，自动清除旧散装映射）：

```bash
python3 "${CLAUDE_SKILL_DIR}/scripts/sync-skills.py" --add-plugin <plugin_name>
python3 "${CLAUDE_SKILL_DIR}/scripts/sync-skills.py"
```

> 若目标目录先前已有手写提交文件，切换插件级映射前先核对 diff 或按需清理旧文件。

### 2. 检查与升级 Upstream

```bash
# 只检查是否落后 upstream（不改动工作区；exit 0=最新，2=落后）
python3 "${CLAUDE_SKILL_DIR}/scripts/sync-skills.py" --check-upstream

# 拉取 upstream HEAD 并同步到镜像目录（不自动 commit）
python3 "${CLAUDE_SKILL_DIR}/scripts/sync-skills.py" --update

# 仅拉取 submodule HEAD / 仅执行本地复制
python3 "${CLAUDE_SKILL_DIR}/scripts/sync-skills.py" --pull-upstream
python3 "${CLAUDE_SKILL_DIR}/scripts/sync-skills.py" --dry-run   # 预览
python3 "${CLAUDE_SKILL_DIR}/scripts/sync-skills.py" --clean     # 清空后重拷
python3 "${CLAUDE_SKILL_DIR}/scripts/sync-skills.py" --list      # 查看全部映射
```

升级后核对 `git status --short` 与 `git diff`，确认无误再提交；若影响对外可见能力，按 `multi-platform-plugin-guide` 对齐版本号。

### 3. 自动 Hook 与新机初始化

- `.claude/settings.json` 已注册：
  - `SessionStart`：`--check-upstream --quiet` 自动提示 upstream 更新。
  - `PreToolUse`：`git commit` 前自动同步锁定的 submodule 并运行 `sync-skills.py`（不自动追 upstream 最新）。
- 新机器初始化：
  ```bash
  git clone --recurse-submodules https://github.com/SummerSec/SumSec-Skills.git
  cd SumSec-Skills
  python3 .claude/skills/sync-skills/scripts/sync-skills.py
  ```

## `skill-map.json` 条目格式

| 字段 | 必填 | 说明 |
|------|------|------|
| `source` | 是 | 相对仓库根的源路径（子目录或完整插件，如 `claude-plugins-official/plugins/claude-md-management`） |
| `target` | 是 | 相对仓库根的目标路径（如 `claude-md-management` 或 `agents-dev/skills/skill-creator`） |
| `optional` | 否 | `true` 时源不存在跳过而不报错，默认 `false` |
