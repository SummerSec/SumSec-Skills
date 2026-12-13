# Hero Spatial Directions & Pre-Delivery Visual Critique

Loaded on demand by `frontend-design` (tool path: `${CLAUDE_SKILL_DIR}/references/hero-patterns-and-checklist.md`). Read when designing a hero-led landing page or running the pre-delivery visual review.

## 1. Sample Hero Spatial Directions

Adapt, combine, or invent freely instead of defaulting to a 50/50 split template:

- **Centered monumental headline + wide interactive stage**: A wide centered `<h1>` spanning `70%–92%` of the viewport (optionally setting a cutout portrait, live visual tile, or animated token inline between words), 1–2 concise lines + one action, above an `80%–100%` interactive workbench or full-bleed lower stage visible above the fold.
- **Full-bleed photographic or living-canvas takeover**: Edge-to-edge (`width: 100%`, `min-height: 100dvh`) photography, portrait, or interactive canvas from `top: 0` behind a borderless header, with display type and CTA anchored in a high-contrast clearing.
- **Layered depth & foreground occlusion**: Monumental edge-to-edge display lettering *behind* a central cutout subject, sculptural product, or interactive object (`z-index` layering), with title and primary action along the lower horizon.
- **Wall-to-wall poster or corner-to-corner choreography**: Tightly stacked poster typography over bold chromatic color-blocking, painterly top-edge gradients, graphic shapes bleeding off viewport edges, or diagonal corner-to-corner tension.

## 2. Pre-Delivery Checklist

- [ ] **Opening format fit**: Utility/content formats open directly into live content; hero-led pages use a bold non-split composition bleeding to `y = 0` with `<= 25` words of supporting copy, one primary action, and no bottom KPI/spec strip.
- [ ] **Typography discipline**: `<= 2` font families (`tabular-nums` instead of a 3rd monospace font unless code/docs/terminal), `<= 3` body size steps below the hero (`4` only for requested dense dashboards/tables), consistent body paragraph/list scale, sentence-case UI labels, zero `< 13px` text above the fold.
- [ ] **Zero decorative clutter**: Direct `<h1>`/`<h2>` starts (no eyebrows), zero decorative non-interactive chips/badges/tags, zero decorative `01`/`02`/Roman prefixes or fake `"LIVE"`/`"SCROLL"` cues, `<= 1` primary CTA per content section, non-button controls for mode/filter/size choices, zero nested card-in-card boxes.
- [ ] **Copy & transition hygiene**: Benefit-led headings, whole headlines without `<br><em>` splits, zero em-dashes or spaced en-dashes in generated copy, explicit CSS transition properties (never `transition: all` / `transition-all`), and `prefers-reduced-motion` honored.

## 3. Visual Inspection Protocol

When browser or screenshot tools are available:
1. Run a local server so web fonts and assets load cleanly.
2. Capture **both desktop (opening viewport AND scrolled below-the-fold sections) and `390x844` mobile views**, and inspect the screenshots directly.
3. Verify single-line desktop nav, clean scrolled header separation, zero text/visual collisions, sustained craft and 3-size hierarchy down to the footer, and zero horizontal overflow or clipped display words.
4. Remove one unnecessary element if anything feels crowded, and apply fixes in a single focused pass.
