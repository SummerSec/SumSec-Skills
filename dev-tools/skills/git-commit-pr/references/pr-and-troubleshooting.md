# PR / MR 模板、平台链接与排错速查

本文件由 `git-commit-pr` 按需加载（工具调用路径：`${CLAUDE_SKILL_DIR}/references/pr-and-troubleshooting.md`）。仅在需要创建 PR/MR、生成手动建 PR 链接或排查 Git/推送异常时读取。

## 1. PR / MR 默认描述模板（一分钟审阅简报）

优先读取目标仓库的 `.github/pull_request_template.md`。若不存在，按一分钟审阅简报编写正文：控制在 40 行以内，按顺序保留有内容的章节、直接删除空节；长日志、完整提交列表或指标表改用链接或附件，不粘贴进正文。

```markdown
## Why
- 背景目标与要解决的具体问题

## What changed
- 按模块列出关键改动（写具体文件或符号）

## Scope
- 本次覆盖范围与明确不做的内容

## Tradeoffs
- 审阅者可能会追问的被否决方案及取舍原因（无则删节）

## Blast Radius
- 可能受影响的下游模块、兼容面或回滚方式（无则删节）

## Verification
- 已运行的真实命令与通过结果；未执行的检查明确标「未验证」及原因
```

## 2. 备选：手动创建 PR / MR 链接格式

当 `gh` 未安装、未登录或目标平台不受 `gh` 支持时，解析 `git remote get-url <remote>` 生成对应链接：

| 平台 | 链接格式 |
|------|----------|
| GitHub | `https://github.com/<owner>/<repo>/pull/new/<branch>` |
| GitLab | `https://<host>/<owner>/<repo>/-/merge_requests/new?merge_request[source_branch]=<branch>` |
| Gitee | `https://gitee.com/<owner>/<repo>/pull/new/<branch>` |
| Codeup | `https://codeup.aliyun.com/<owner>/<repo>/merge_requests/new?source_branch=<branch>` |

## 3. 错误处理速查表

| 场景 | 处理方式 |
|------|----------|
| 不是 Git 仓库 | 提示用户 `git init` 或切换到正确目录 |
| 没有远程仓库 | 提示添加 remote，例如 `git remote add origin <url>` |
| 无有效提交者身份且无历史提交 | 停止提交并向用户索要 `user.name` 与 `user.email`，不得回退到主机名身份 |
| 工作区干净且无新增提交 | 不创建空 commit，也不创建空 PR |
| 暂存区包含无关文件 | 只暂存本次任务相关文件，避免混入无关改动 |
| 疑似敏感文件被纳入变更 | 中断自动提交，先向用户提示风险并等待确认 |
| pre-commit hook 修改文件 | 重新查看 diff、重新暂存后再提交 |
| pre-commit hook 失败 | 展示错误并优先修复；仅在用户明确允许时才跳过 hook |
| 推送被拒绝（非 fast-forward） | 提示先 `git pull --rebase`，或经用户确认后再 `--force-with-lease` |
| 推送权限或认证失败 | 提示检查仓库权限、SSH key 或 token |
| 本地 / 远程分支名冲突 | 提示切换已有分支或更换分支名，不擅自覆盖 |
| `gh` 未登录 | 提示 `gh auth login`，或降级输出手动建 PR 链接 |
| 分支相对基线无差异 | 停止创建 PR，说明无可合并内容 |

## 4. 典型交互示例

### 示例 A：维护性提交并推送（遵循仓库约定）

1. 检查 `git status --short --branch`、`git branch --show-current`、`git log -n 15`。
2. 解析提交身份：当前电脑已配置 `user.name` 与 `user.email`，直接使用；若未配置，则从 `git log` 提取真实作者并通过 `git -c` 注入。
3. 若仓库 `AGENTS.md` 规定维护性改动直推 `master`，留在 `master`；按模块分批 `git add <files>` 与 `git commit`（详尽 body、无 AI 署名）。
4. 执行 `git push origin master`，汇报 commit hash、分支、所用身份与推送结果。

### 示例 B：功能开发并创建 PR

1. 当前在 `master`，按功能新建分支 `feat/<description>`（禁用 `codex/`、`cursor/`、`claude/` 前缀）。
2. 分批暂存并提交，推送分支 `git push -u origin feat/<description>`。
3. 核对 `git diff master...HEAD --stat` 非空后，调用 `gh pr create --title "<title>" --body "<body>" --base master`；`gh` 不可用时输出对应平台创建链接。
