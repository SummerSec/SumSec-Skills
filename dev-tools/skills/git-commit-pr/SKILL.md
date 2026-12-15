---
name: git-commit-pr
description: "用于安全执行 Git 提交、推送或创建 PR/MR。触发词：提交代码、推送分支、创建 PR、创建 MR、提交PR、提交MR、发MR、commit and PR、commit and push。"
---

# Git Commit & PR 自动化助手

用于在真实 Git 仓库中安全完成 `commit`、`push` 与 `PR/MR`。先检查仓库、分支、远端与提交身份状态，再按路径执行。

## 核心规则（必须先遵守）

### 1. 提交身份解析（禁止回退到主机默认身份）

提交前必须显式核查提交者身份，**禁止**在未配置 Git 身份时让 Git 自动拼接主机用户名与主机名（如 `user@MacBook-Pro.local`、`root@hostname`）。

按以下优先级确定本次提交身份：

1. **用户本次指令显式指定**（用户直接给出 `Name <email>`）。
2. **当前仓库本地配置**：执行 `git config --local --get user.name` 与 `git config --local --get user.email`，两项均非空且有效时直接使用。
3. **当前电脑全局配置**：执行 `git config --global --get user.name` 与 `git config --global --get user.email`，两项均非空且非主机占位值（排除空值、`localhost`、`*.local`、`root@*` 等系统默认拼接）时直接使用。
4. **仓库历史提交身份**：当电脑与仓库均未配置有效身份时，读取仓库近期提交历史：
   ```bash
   git log -n 20 --no-merges --format="%an <%ae>"
   ```
   排除机器人账号（名称或邮箱含 `[bot]`、`-bot@`、`dependabot`、`renovate`；保留正常的 `users.noreply.github.com` 个人隐私邮箱），取最近或最高频的真实作者身份，通过单次命令注入：
   ```bash
   git -c user.name="<name>" -c user.email="<email>" commit -m ...
   ```
   不擅自修改全局 `git config`。
5. **空仓库无身份兜底**：既无有效配置又无历史提交时，停止提交并向用户索要 `user.name` 与 `user.email`。
6. **严禁 AI 署名**：不附加任何 AI agent 的 `Co-Authored-By`、`Signed-off-by` 或类似署名。

### 2. 安全红线

- 只在用户明确要求「提交 / 推送 / 创建 PR/MR」时执行写操作。
- 不默认执行 `git add .`；仅暂存本次任务相关文件。若存在无关脏改动，拆分或先确认范围。
- 不提交疑似敏感文件（`.env`、密钥、凭证、tokens、私钥等）；发现时先中断并提醒风险。
- 不擅自改全局 `git config`；不默认使用 `--force`、`--force-with-lease`、`--amend`、`--no-verify`（除非用户明确同意）。
- **分支命名禁令**：禁止使用 `codex`、`cursor`、`claude` 等 AI 工具名作为分支前缀或名称。

## 入口判断

按用户意图选择目标：

1. **仅提交**：只做 `commit`，不自动推送或建 PR。
2. **提交并推送**：完成 `commit` 并推送对应分支。
3. **仅创建 PR/MR**：工作区干净且当前分支相对基线已有提交，直接推送并建 PR/MR。
4. **提交并创建 PR/MR**：从分支/暂存一路完成到远程 PR/MR。

意图不清时，只问一句：「只提交，还是连同 push / PR 一起执行？」

## 执行前快照

操作前执行检查：

```bash
git status --short --branch
git branch --show-current
git remote -v
git config --show-origin --get-all user.name
git config --show-origin --get-all user.email
git log --pretty=format:"%h | %an <%ae> | %s" -n 15
```

若需要创建 PR，补充检查 `git remote show origin`、`gh auth status` 与 `git diff <base-branch>...HEAD --stat`。

## 标准工作流

### Step 1：前置与远端状态核查

- 确认当前目录在 Git 仓库内且目标远端明确；多远端（如 `origin` / `upstream`）时先确认推送目标。
- 若当前分支落后远端（如 `[behind N]`），先提醒或同步基线再提交，避免强推或无谓冲突。
- 完成「提交身份解析」，明确本次提交将使用的 `Name <email>`。

### Step 2：分支策略

- 先遵循当前仓库 `AGENTS.md` / `CLAUDE.md` 的默认分支规则（例如维护性改动规定直推 `master` 时，留在 `master`）。
- 仓库无特殊规定、且当前处于 `master` / `main` 进行功能开发或准备发 PR 时，先新建分支：
  - 推荐命名：`feat/<desc>`、`fix/<desc>`、`docs/<desc>`、`refactor/<desc>`、`chore/<desc>`。
  - 禁止使用 `codex/*`、`cursor/*`、`claude/*` 等 AI 名称。
- 当前已在功能分支上时，沿用当前分支。

### Step 3：Commit Message 与拆分提交

- **风格跟随**：优先遵循 `git log -n 15` 观察到的仓库主流风格；风格不明显时使用约定式提交（`type(scope): summary`）。
- **subject**：单行、不加句号、动词前置，准确概括核心变更。
- **body 必须详尽**（使用 heredoc 避免转义问题）：
  - 列出所有改动文件、模块或函数
  - 说明每处具体变更与原因
  - 涉及行为、配置或依赖变化时说明影响范围
  ```bash
  git commit -m "$(cat <<'EOF'
  <subject>

  - <改动点 1：文件/模块 + 具体变更与原因>
  - <改动点 2：文件/模块 + 具体变更与原因>
  EOF
  )"
  ```
- **按文件/模块拆分提交**：满足以下任一条件时，按「基础设施 → 核心逻辑/配置 → 文档」顺序拆分为多次原子提交：
  - 变更文件数 ≥ 3 且各文件改动目的独立
  - 跨多个无关模块或功能领域
  - 单次提交 body 超过 15 行
  - 用户明确要求拆分
- **不拆分的情况**：多文件服务于同一原子目的（如重命名同步引用）、拆分会导致中间状态无法运行/校验失败，或用户明确要求单次提交。

### Step 4：验证、提交与推送

- 提交前执行仓库最小必要验证（如 lint、单测、校验脚本）；验证失败时先汇报原因，不假装成功。
- 逐批 `git add -- <files>` 并提交；提交后核查 `git status --short`。若无 staged 变更，不创建空提交。
- 推送：已跟踪远程用 `git push`；未跟踪用 `git push -u <remote> <branch>`。

### Step 5：创建 PR / MR（仅用户要求时）

- 确认当前分支非基线分支、已推送至远端，且 `git diff <base-branch>...HEAD --stat` 非空。
- 优先使用 `gh pr create --title "<title>" --body "<body>" --base <base-branch>`；仓库无自定义 PR 模板时，使用不超过 40 行的一分钟审阅简报模板（`Why` / `What changed` / `Scope` / `Tradeoffs` / `Blast Radius` / `Verification`，空节省略）。
- PR 模板、各平台手动创建链接格式与失败降级方案见 [PR 模板与排错速查](references/pr-and-troubleshooting.md)（工具路径：`${CLAUDE_SKILL_DIR}/references/pr-and-troubleshooting.md`）。

## 交付输出

完成后简明汇报：

- 本次使用的提交身份（`Name <email>` 及来源：本地配置 / 全局配置 / 仓库历史）
- 提交号与 commit subject（多次提交逐条列出）
- 推送目标分支与结果
- PR / MR 链接（若创建）或失败原因
