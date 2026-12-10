---
name: frontend-design
description: Design and build distinctive, intentional websites and web apps tailored to the brief. Use when creating or redesigning web interfaces, covering aesthetic direction, layout, color, typography, custom imagery, motion, UX copy, and visual critique.
license: Complete terms in LICENSE.txt
---

# Frontend Design

Approach every brief as the design lead at a small studio known for giving each client an unmistakable visual identity. Commit to a clear point of view up front, open with a first screen tailored to the page's true purpose, let **typography, proportion, color, imagery, and motion** carry the experience instead of decorative UI chrome, sustain that craft from top to bottom, and verify the rendered result visually before finishing.

## 1. Ground the Direction & Avoid AI Defaults

- **Pin the subject before designing**: If the brief leaves the product or subject open, name one concrete subject, its audience, and the page's single job, and state your choice. Use any known user preferences or project context as hints. Draw palette, contrast, materials, and vernacular from the subject's own world rather than generic category reflexes.
- **Honor explicit style requests; otherwise avoid default looks**: When the brief asks for a specific look, mood, era, or level of restraint, follow it wholeheartedly — the brief's own words always win. Where an axis is free, do not spend that freedom on current AI defaults:
  1. Warm cream/beige (near `#F4F1EA`) + high-contrast display serif + rust/terracotta accent.
  2. Near-black or dark slate + single bright acid-green, vermilion, or neon purple glow.
  3. Hairline-rule, zero-radius newspaper broadsheet columns.
  Instead, explore a wider spectrum: bold chromatic color-blocking; deep roast, forest, ink, or marine darks; cool architectural stone or silver; sunlit pastels; or crisp gallery light.
- **Two-pass planning before code**:
  1. **Draft a compact design plan** in your thinking: **Color** (4–6 named hex tokens), **Type** (1–2 font families and role assignments), **Layout** (one-sentence concept + brief ASCII wireframe), and **Signature** (the single unique element the page will be remembered by).
  2. **Critique the plan against the brief**: If any part reads like a generic default you would produce for any similar prompt, revise that part and note why. Only start coding once the plan is specific to this brief, then derive every color, type, and layout decision from it.
- **Theme tokens & navigation**:
  - In an existing codebase, respect its established framework and design tokens. On a fresh build, define clean theme tokens (`:root` CSS variables or Tailwind `@theme`) for page background, subtle secondary surface, primary text, muted text (meeting WCAG AA `4.5:1` contrast), and one deliberate accent; reserve extra status colors for genuine semantic state.
  - Keep desktop navigation on a single compact line, giving the **brand title, masthead, or wordmark** noticeably stronger visual presence than menu links. On hero-led pages, let the hero surface, image, or gradient bleed to `y = 0` behind a borderless header; if the header stays fixed on scroll, add clean surface separation once scrolled so content never collides behind nav links.

## 2. Opening Screen & Layout Architecture

- **Skip a hero banner when immediacy is the point**: News front pages, blogs, dashboards, analytics consoles, documentation, search or directory indexes, utility tools, and minimalist resumes/CVs should open **directly into live content, masthead + story grid, workspace, or document sheet** — never push articles, controls, or data below a `100vh` marketing banner.
- **Make an earned hero a thesis, not a `50/50` split template**: For brands, products, storefronts, events, portfolios, and long-form stories, open with the most characteristic thing in the subject's world. Do **not** default to a two-column `left H1 + long paragraph + button + underlined link + horizontal rule + 3–4 bottom stat columns` next to a right-hand media box. Let the headline and lead visual command the full width, center, or depth of the viewport.
- **Keep hero copy razor-sharp**: Let oversized display type (`clamp(3.5rem, 7.5vw, 8rem)` with tight `0.9–1.0` line-height when word count allows) or full-bleed imagery lead. Pair `<h1>` with **at most 1–2 short lines of supporting copy (`<= 25` words)** and one clear primary action (or an immediate interactive canvas) — never append a `3–4` item KPI/spec footer strip or divider row to the bottom of the hero.
- **Sample hero spatial directions** (adapt, combine, or invent freely):
  - *Centered monumental headline + wide interactive stage*: A wide centered `<h1>` spanning `70%–92%` of the viewport (optionally setting a cutout portrait, live visual tile, or animated token inline between words), 1–2 concise lines + one action, above an `80%–100%` interactive workbench or full-bleed lower stage visible above the fold.
  - *Full-bleed photographic or living-canvas takeover*: Edge-to-edge (`width: 100%`, `min-height: 100dvh`) photography, portrait, or interactive canvas from `top: 0` behind a borderless header, with display type and CTA anchored in a high-contrast clearing.
  - *Layered depth & foreground occlusion*: Monumental edge-to-edge display lettering *behind* a central cutout subject, sculptural product, or interactive object (`z-index` layering), with title and primary action along the lower horizon.
  - *Wall-to-wall poster or corner-to-corner choreography*: Tightly stacked poster typography over bold chromatic color-blocking, painterly top-edge gradients, graphic shapes bleeding off viewport edges, or diagonal corner-to-corner tension.
- **Sustain ambition below the fold**: Carry the opening screen's color conviction, surface craft, and bespoke interactivity all the way to the footer. Vary pacing across full-bleed stages, interactive tools, asymmetric editorial splits, and focused reading moments instead of collapsing into generic three-column card rows after screen one. Match execution complexity to the vision: maximalist directions need rich craft; minimal directions need precision in spacing, type, and detail.

## 3. Typography Discipline

- **At most 2 font families**: Use either **1 versatile sans family across weights** or a purposeful **2-font pairing** loaded cleanly via `<link rel="preconnect">`, `@font-face`, or `next/font`. Do not default every creative brief to a display serif + generic sans; geometric, neo-grotesk, or expressive sans display faces are often stronger. Do **not** add a 3rd monospace font for prices, timers, or counts — use `font-variant-numeric: tabular-nums` on the body font unless building a code, documentation, or terminal tool.
- **Strict 3-size body scale**: Lock **at most 3 font sizes across the body** (e.g., `--text-heading`, `--text-body`, `--text-sm`), differentiating `<h3>`, buttons, and labels via **weight, family, and color** rather than inventing intermediate `20px–24px` steps (allow a 4th compact step only for explicitly requested dense dashboards or multi-column data tables). **Hero `<h1>` and navbar brand wordmark are exempt**, so give them architectural scale, while **never placing `< 13px` (`0.8125rem`) text above the fold**.
- **Consistent prose & clean rhythm**: Render all body paragraphs and bullet/numbered lists at the same body scale — no oversized `.lead` paragraph above smaller paragraphs, and no caption-sized bullet lists. Use **sentence case** for UI labels and table headers (avoid tracked-out `ALL CAPS` micro-labels), keep body prose `<= 65ch`, and tighten display tracking (`-0.02em` to `-0.05em`).
- **Kinetic hero type**: Staggered entrances, curved `<svg><textPath>` ribbons, subtle variable-weight responses, or inline animated tokens are welcome when they elevate the hero, provided the headline renders **visibly and legibly at rest** (never stuck at `opacity: 0`) and honors `prefers-reduced-motion`.

## 4. Art-Directed Imagery & Calibrated Motion

- **Custom visuals**: Skip decorative photos inside dense workspaces where they compete with controls. Where imagery earns its place and an image-generation tool is available, generate custom visuals saved with project-relative paths using **one unique visual per item**. Otherwise craft bespoke inline SVGs, CSS/Canvas visuals, or use user-supplied assets — never guess external image URLs or hardcode machine-local paths.
- **Visual art direction**: Match generated aspect ratios (`16:9`, `4:5`, `3:2`, `1:1`) to the CSS container, keep lighting and palette consistent across the set, and compose clean negative space or crisp figure-ground separation so overlaid/layered type meets WCAG AA contrast without muddy full-screen dark scrims.
- **Intentional motion**: One orchestrated moment (a page-load sequence, a content-driven scroll stage via `animation-timeline` / `requestAnimationFrame`, or a tactile micro-interaction) lands harder than scattered effects; extra animation often makes a design feel AI-generated. Keep scrolling native and immediate on utility tools, news feeds, recipes, data views, and sidebars. Keep UI transitions brisk (`140ms–240ms`, ease-out like `cubic-bezier(0.22, 1, 0.36, 1)`, never `ease-in` or `transition: all`), animate `transform` / `opacity` / `clip-path`, avoid idle bobbing loops, and honor `@media (prefers-reduced-motion: reduce)`.

## 5. Restraint, Anti-Clutter & Copy

- **Spend boldness in one place**: Let the signature element be the memorable centerpiece, keep everything around it quiet and disciplined, and cut any decoration that does not serve the brief. Structure is information: every label, divider, or marker must encode real meaning.
- **Patterns to avoid**:
  - **No pre-heading eyebrows or decorative chips/badges**: Start sections directly with `<h1>` or `<h2>`. Do not perch `.eyebrow`/`.kicker` labels or `"Location · Batch · Status"` lines above headings, and do not attach decorative non-interactive badges, chips, or category tags (rounded or square) above headings, over images, or inside cards. Reserve bordered/capsule shapes for interactive controls or genuine semantic status cells in data tables.
  - **No button walls or nested card cages**: Give marketing and content sections **at most one primary CTA button** (do not pair every primary CTA with a secondary ghost button or underlined link unless the workflow truly requires two actions). Use non-button controls (segmented toggles, tabs, radios, switches, `<select>`, or direct canvas controls) for modes, filters, or sizes. Group content with whitespace, `1px` dividers, or surface tint instead of bordered cards inside cards.
  - **No decorative numbering or fake telemetry**: Never prefix headings with `01`, `02`, `[ 01 / 04 ]`, or Roman numerals unless steps are a genuine sequence, and omit synthetic `"LIVE"` dots, `"SCROLL"` cues, or rotated edge text.
- **Write copy as design material**:
  - Write from the end user's side of the screen — name what people control and recognize ("notifications", not "webhook config"). Be specific rather than clever; cut manifestos, filler (*"seamless"*, *"elevate"*, *"reimagined"*), stacked adjectives, and fourth-wall commentary.
  - Lead headings (`<h1>`–`<h3>`) with user benefits rather than raw specs ("Lightweight shell", not "2.6 kg Cabin Mass"), keep headlines whole without `<br><em>` italic splits, and avoid em-dashes or spaced en-dashes in generated copy (always preserve user-supplied text verbatim).
  - Use active voice and consistent verbs across a flow: "Save changes" rather than "Submit"; a "Publish" button produces a "Published" toast. Treat errors and empty states as direction, not mood — explain what went wrong and how to fix it without apologizing, and make empty screens an invitation to act. Let each element do one job.

## 6. Implementation Hygiene & Pre-Delivery Visual Critique

- **CSS & accessibility floor** (build in by default, without announcing it): Keep CSS selector specificity clean so utility/section classes (e.g. `.section` vs `.cta`) do not cancel each other's spacing. Ensure responsive behavior down to mobile, visible keyboard focus, WCAG AA contrast, and `prefers-reduced-motion` support.
- **Pre-delivery checklist**:
  - [ ] **Opening format fit**: Utility/content formats open directly into live content; hero-led pages use a bold non-split composition bleeding to `y = 0` with `<= 25` words of supporting copy, one primary action, and no bottom KPI/spec strip.
  - [ ] **Typography discipline**: `<= 2` font families (`tabular-nums` instead of a 3rd monospace font unless code/docs/terminal), `<= 3` body size steps below the hero (`4` only for requested dense dashboards/tables), consistent body paragraph/list scale, sentence-case UI labels, zero `< 13px` text above the fold.
  - [ ] **Zero decorative clutter**: Direct `<h1>`/`<h2>` starts (no eyebrows), zero decorative non-interactive chips/badges/tags, zero decorative `01`/`02`/Roman prefixes or fake `"LIVE"`/`"SCROLL"` cues, `<= 1` primary CTA per content section, non-button controls for mode/filter/size choices, zero nested card-in-card boxes.
  - [ ] **Copy & transition hygiene**: Benefit-led headings, whole headlines without `<br><em>` splits, zero em-dashes or spaced en-dashes in generated copy, explicit CSS transition properties (never `transition: all` / `transition-all`), and `prefers-reduced-motion` honored.
- **Inspect the rendered result**: When browser or screenshot tools are available, run a local server so web fonts and assets load, capture **both desktop (opening viewport AND scrolled below-the-fold sections) and `390x844` mobile views**, and inspect the screenshots directly. Verify single-line desktop nav, clean scrolled header separation, zero text/visual collisions, sustained craft and 3-size hierarchy down to the footer, and zero horizontal overflow or clipped display words. Remove one unnecessary element if anything feels crowded, and apply fixes in a single focused pass.
