---
name: sumsec-illustrations
description: "为 SumSec / sumsec.me 中文技术文章设计或生成 16:9 手绘正文配图、shot list、插图 prompt、参考图提取人物特征、角色设定图 prompt 与去标题/改图建议；默认使用 SumSec Observer 原创安全研究员形象（纯白手绘、深炭线稿、低饱和局部上色）。"
---

# SumSec Observer 正文配图

## 核心定位

为 `sumsec.me` 风格中文文章设计和生成 16:9 横版正文配图，或输出单图 prompt / 改图建议。目标是把安全研究、AI Agent、Skill 仓库与工程实践里的关键判断、流程、结构或隐喻，转成清爽、冷幽默、可读但不像说明书的白纸手绘解释图。

默认角色为 **SumSec Observer**（作者在白纸工程草图里的原创分身，而非品牌吉祥物）。**硬性门槛**：所有实际生图、重生成或局部改图输出，都必须参考 `${CLAUDE_SKILL_DIR}/assets/sumsec-observer-target.png` 锁定人物一致性；工具支持参考图输入时优先一并传入，不支持时按 `${CLAUDE_SKILL_DIR}/references/sumsec-observer.md` 的锚点写作约束。

## 按需读取的参考资源

不要一次全部读入；工具调用一律以 `${CLAUDE_SKILL_DIR}` 定位：

- [风格 DNA](references/style-dna.md)（`${CLAUDE_SKILL_DIR}/references/style-dna.md`）— 白纸线稿、色彩比例、标注文字与风格禁忌。
- [SumSec Observer 角色规范](references/sumsec-observer.md)（`${CLAUDE_SKILL_DIR}/references/sumsec-observer.md`）— 完整稳定外观锚点、服装物件、色值参考、中英文角色 prompt 骨架、设定图 prompt 与动作禁忌（生成/改图/提取人物特征必读）。
- [构图与隐喻模式](references/composition-patterns.md)（`${CLAUDE_SKILL_DIR}/references/composition-patterns.md`）— 结构类型、原创隐喻方法与反复刻规则。
- [单图 Prompt 模板](references/prompt-template.md)（`${CLAUDE_SKILL_DIR}/references/prompt-template.md`）— 单张生图 prompt 组装模板。
- [交付质检清单](references/qa-checklist.md)（`${CLAUDE_SKILL_DIR}/references/qa-checklist.md`）— 生成后检查与迭代修图标准。
- `${CLAUDE_SKILL_DIR}/assets/sumsec-observer-target.png` — 人物生成形象模板图（最高优先级视觉基准）。不要依赖旧案例图生成角色。

## 工作流

### 1. 消化正文与选点

读取用户提供的正文、链接、Markdown 或截图，提炼核心观点与认知转折点。不要平均配图；优先选核心判断、断点、闭环、分流、前后对比、承接路径或常见坑。默认 4–8 张，短文 1–3 张，长文不超过 9 张。

### 2. 分流输出类型

- **要策略 / shot list**（「分析怎么配图 / 哪些地方需要配图」）：只输出配图策略，不生图。每张图注明：放置段落后、主题、核心意思、结构类型、SumSec Observer 动作与 SummerSec 徽记角色、建议元素、建议中文标注词。
- **要 prompt / 角色设定图**（「给我 prompt / 优化个人形象 / 提取这张图的提示词」）：读 `${CLAUDE_SKILL_DIR}/references/sumsec-observer.md` 与 `${CLAUDE_SKILL_DIR}/references/prompt-template.md` 输出对应 prompt；基于设定图反推时须注明为画面反推版本，不声称原始 prompt。
- **给参考图做增量**（「提取人物特征 / 基于这个角色 / 增加铭牌」）：提取可复用人物锚点并写局部增量，不照搬参考图里的标题或排版说明。
- **要直接出图**（「生成 / 输出 / 做图 / 帮我生成」）：不停下来等确认，进入第 3 步逐张生成。
- **要改已有图**（「去标题 / 改图 / 更像 SumSec」）：优先保持原构图，输出局部编辑或重生成 prompt。

### 3. 单张生成与核心约束

使用内置 `image_gen` 逐张单独生成（不拼图），每张图只讲一个核心结构。开始前先核对 `${CLAUDE_SKILL_DIR}/assets/sumsec-observer-target.png` 与 `${CLAUDE_SKILL_DIR}/references/sumsec-observer.md`，确保 prompt 覆盖以下不可让步约束：

- **画幅与画风**：16:9 横版、纯白背景、大量留白、深炭干净轮廓线（无密集排线）、少量青蓝/红橙中文手写批注；禁止 PPT、商业扁平插画、左上角类型标题（如「流程图/常见坑」）。
- **人物身份锚点**：年轻成人（late 20s–early 30s）、干净下颌（无胡子/胡茬）、自然挺直姿态（不驼背）、深墨凌乱短发、细框眼镜、清醒低情绪的工作中微疲惫神态（不阳光大笑、不吉祥物、不黑客反派）。
- **固定服装与低饱和局部色彩**：浅冷灰高领连帽夹克、暗青蓝内衬/拉绳/胸前斜挎包带、浅暖肤色、灰褐工具包与日志夹板、胸前小工作证式 `SummerSec` 铭牌、手指两枚低调青蓝 S 戒指与黑色 S 工具芯片（水彩/marker 淡涂，非纯黑白也非厚重全彩）。
- **动作与反复刻**：人物必须承担核心动作且手势简单自然（扶镜、握夹板、夹证据纸、写字、贴标签、指向日志）；禁止插线、扭腕或复杂交叠手势。每次从当前文章发明新隐喻，不复刻过往构图。

### 4. 质检与迭代

对照 `${CLAUDE_SKILL_DIR}/references/qa-checklist.md` 核查。若角色沦为角落装饰、像吉祥物/儿童卡通、画面太满、像 PPT、出现左上角标题、中文错字严重或背景发灰，立即局部编辑或重生成。

### 5. 保存与交付口径

在 workspace 内工作时，保留原图并按序复制到 `assets/<article-slug>-illustrations/01-topic-name.png`、`02-topic-name.png`（不覆盖已有资产，除非用户明确要求替换）。

交付汇报保持简短：列出生成张数、每张用途、保存路径、最稳成图与可选图，不长篇解释风格理论。
