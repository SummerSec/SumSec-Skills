# Humanizer-zh：CLI 参数、评分量表与质量自评表

本文件由 `humanizer-zh` 按需加载（工具路径：`${CLAUDE_SKILL_DIR}/references/cli-and-scoring.md`）。仅在使用本地 Python CLI 查参数/分档，或需要输出 50 分质量评分表时读取。

## 1. 本地 CLI 评分量表（`detect_cn.py`）

| 分数 | 等级 | 含义 |
|------|------|------|
| 0–24 | LOW | 基本像人写的 |
| 25–49 | MEDIUM | 有些 AI 痕迹 |
| 50–74 | HIGH | 大概率 AI 生成 |
| 75–100 | VERY HIGH | 几乎确定是 AI |

## 2. CLI 常用参数

| 参数 | 说明 |
|------|------|
| `-v` | 详细模式，列出最可疑句子 |
| `-s` | 仅输出评分 |
| `-j` | JSON 输出 |
| `-o` | 输出文件 |
| `-a` | 激进模式 |
| `--seed N` | 固定随机种子，保证可复现 |
| `--scene` | `general` / `social` / `tech` / `formal` / `chat` |
| `--style` | `casual` / `zhihu` / `xiaohongshu` / `wechat` / `academic` / `literary` / `weibo` |
| `--compare` | 改写前后对照（学术脚本） |

## 3. CLI 推荐流水线与辅助资源

```bash
python "${CLAUDE_SKILL_DIR}/scripts/detect_cn.py" document.txt -v
python "${CLAUDE_SKILL_DIR}/scripts/compare_cn.py" document.txt -a -o clean.txt
python "${CLAUDE_SKILL_DIR}/scripts/detect_cn.py" clean.txt -s
python "${CLAUDE_SKILL_DIR}/scripts/style_cn.py" clean.txt --style zhihu -o final.txt   # 可选
```

- 规则与词库位于 `${CLAUDE_SKILL_DIR}/scripts/patterns_cn.json`（修改前先备份）。
- 斜杠命令模板位于 `${CLAUDE_SKILL_DIR}/claude-code/`，复制到业务仓 `.claude/commands/` 后可使用 `/detect`、`/humanize` 等快捷命令说明。

## 4. 改写后 50 分质量自评表（可选）

| 维度 | 评估标准 | 得分 |
|------|----------|------|
| **直接性** | 直接陈述事实还是绕圈宣告（10 分：直截了当；1 分：充满铺垫） | /10 |
| **节奏** | 句子长度是否自然变化（10 分：自然交错；1 分：机械重复） | /10 |
| **信任度** | 是否尊重读者智慧（10 分：简洁明了；1 分：过度解释） | /10 |
| **真实性** | 听起来像真人说话（10 分：自然流畅；1 分：机械生硬） | /10 |
| **精炼度** | 还有无冗余废话（10 分：无冗余；1 分：大量废话） | /10 |
| **总分** |  | **/50** |

标准：45–50 分优秀；35–44 分良好；低于 35 分须重新修订。
