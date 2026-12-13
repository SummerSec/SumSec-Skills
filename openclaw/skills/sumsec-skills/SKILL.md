---
name: sumsec-skills
description: "SummerSec personal Agent Skills collection. Contains reusable SKILL.md files organized by category. Use when you need skills from writing-zh, dev-tools, agents-dev, or semantic-linter plugins."
source: "https://github.com/SummerSec/SumSec-Skills.git"
---

# SumSec-Skills (OpenClaw)

A collection of reusable Agent Skills organized into plugin directories:

- **writing-zh/**: Chinese writing: humanizer-zh, eli5-zh, ste-zh, sumsec-illustrations
- **dev-tools/**: Developer tools: git-commit-pr, context7-cli/find-docs, frontend-design
- **agents-dev/**: Agent ecosystem: skill-creator, skill-optimizer, multi-platform-plugin-guide
- **semantic-linter/**: detect wide-boundary wording in Skill/Prompt/Agent instructions; lexicon and rules install helpers

## Usage

Each skill lives at `<plugin>/skills/<name>/SKILL.md`. When a task matches a skill's `description` frontmatter, load it and follow its workflow instructions.
