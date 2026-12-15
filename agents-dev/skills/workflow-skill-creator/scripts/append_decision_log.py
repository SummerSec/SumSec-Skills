#!/usr/bin/env python3
"""
向只追加（append-only）TSV 决策轨迹写入一行标准记录。

设计参考 cursor/plugins pstack show-me-your-work（MIT）：
- 6 列固定表头：ts, phase, decision, why, evidence, result
- 清理制表符、回车与换行，保证每条记录严格单行
- 对以 =, +, -, @ 开头的单元格添加前置单引号，防止表格软件将其解析为公式注入
- 始终使用追加模式写入，不覆盖历史行
"""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
from pathlib import Path
import sys

HEADER = "ts\tphase\tdecision\twhy\tevidence\tresult\n"
FORMULA_PREFIXES = ("=", "+", "-", "@")


def sanitize_cell(value: str) -> str:
    """将控制空白替换为空格，并对潜在公式前缀做安全转义。"""
    cleaned = value.replace("\t", " ").replace("\r", " ").replace("\n", " ").strip()
    if cleaned.startswith(FORMULA_PREFIXES):
        return f"'{cleaned}"
    return cleaned


def append_row(
    logfile: Path,
    phase: str,
    decision: str,
    why: str,
    evidence: str,
    result: str,
) -> str:
    logfile.parent.mkdir(parents=True, exist_ok=True)
    need_header = (not logfile.exists()) or logfile.stat().st_size == 0
    ts = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    cells = [
        ts,
        sanitize_cell(phase),
        sanitize_cell(decision),
        sanitize_cell(why),
        sanitize_cell(evidence),
        sanitize_cell(result),
    ]
    row = "\t".join(cells) + "\n"
    with logfile.open("a", encoding="utf-8", newline="\n") as fh:
        if need_header:
            fh.write(HEADER)
        fh.write(row)
    return row


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="向只追加 TSV 决策轨迹文件写入一条单行记录（自动防表格公式注入）。"
    )
    parser.add_argument("logfile", type=Path, help="目标 TSV 文件路径，如 decisions.tsv")
    parser.add_argument("phase", help="阶段名；跨会话续跑首行请使用 start")
    parser.add_argument("decision", help="本次选择或动作（单行简述）")
    parser.add_argument("why", help="决策原因（具体事实，不写套话）")
    parser.add_argument("evidence", help="可定位证据指针（提交号、路径:行号、命令或产物路径）")
    parser.add_argument("result", help="结果或门禁状态（如 tests green、reverted、open）")
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    row = append_row(
        logfile=args.logfile,
        phase=args.phase,
        decision=args.decision,
        why=args.why,
        evidence=args.evidence,
        result=args.result,
    )
    sys.stdout.write(row)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
