---
name: sumsec-skills
description: "SummerSec personal Agent Skills collection: writing-zh, dev-tools, agents-dev, cloudflare-email, semantic-linter."
version: "1.0.49"
category: skills-collection
tags:
  - skills
  - plugins
  - agent-capabilities
source: "https://github.com/SummerSec/SumSec-Skills.git"
---

# SumSec-Skills (Hermes)

Reusable Agent Skills organized by plugin category. Each skill lives at `<plugin>/skills/<name>/SKILL.md`.

- **writing-zh/**: humanizer-zh, eli5-zh, ste-zh, sumsec-illustrations
- **dev-tools/**: git-commit-pr, context7-cli/mcp/find-docs, frontend-design
- **agents-dev/**: skill-creator, skill-optimizer, multi-platform-plugin-guide
- **cloudflare-email/**: cf-temp-mail-agent-mail
- **semantic-linter/**: detect wide-boundary wording in Skill/Prompt/Agent instructions; lexicon and rules install helpers

Load a skill's SKILL.md when the task matches its `description` frontmatter.
