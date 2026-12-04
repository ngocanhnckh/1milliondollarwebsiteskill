# Phase 2: Moodboard, then confirmation (the gate)

The moodboard is a contract. It turns taste into decisions the user can say yes or no to before any build time is spent.

## Build it
1. Copy `assets/moodboard-template.html` to `research/moodboard/index.html`.
2. Fill in 2–3 directions. They must really differ: change at least the palette and the signature idea, not only the accent colour. A good set:
   - **A, the recommended one:** the strongest fit for the brand and the trends research.
   - **B, the bolder one:** more risk, such as an unexpected palette or type-only.
   - **C, optional, the quieter one:** more classic or corporate-safe, for conservative clients.
3. Each direction card contains:
   - **Name and one-line idea**, e.g. "Spectral Dawn: a warm-black world where a planet's horizon glows like sunrise."
   - **Signature moment:** the one thing people will remember, with the sections it drives.
   - **Palette:** 5–7 swatches with hex values, role labels (bg, ink, muted, accent, gradient) and the contrast ratio of ink and muted on bg. Body text needs 4.5:1 or more; muted labels need 3:1 or more.
   - **Type:** a display face, a text face and a mono or label face, rendered live (load from Google Fonts or Fontsource in the moodboard only). Show the hero headline at real size with its italic accent.
   - **Motion language:** easing curve, typical durations, and which mechanics (line-mask entrance, word-lit manifesto, pinned stepper, stacking cards, scene morph). Name what will not move.
   - **Imagery:** the art direction for photos (lighting, lens, grade), illustrations or 3D, and logo treatment.
   - **References:** 4–6 thumbnails from `refs/` with credits and links.
   - **Hero mock:** an HTML block at 1440×800 in this direction's tokens, with a CSS-only stand-in for the signature scene.
4. Screenshot the page to `research/moodboard/moodboard.png` (full page) and `moodboard-hero-A.png` and so on (one per direction) with Playwright.

## Present it
- Show the screenshots, give the path to `index.html` so the user can open it, and summarise each direction in two lines.
- Ask with `AskUserQuestion`:
  - Q1 "Which direction should we build?" Options are A (Recommended), B and C. Put the screenshot path in each option's description.
  - Q2, multi-select, optional: "Anything to change?" Options: palette warmer or cooler, type more classic or more modern, motion calmer or bolder, other.
- If the user picks "Other" or asks for changes, revise the moodboard, re-screenshot it and ask again. Don't build on a "maybe".

## Record it
Write `research/moodboard/DECISION.md`:
```
Direction: A, Spectral Dawn (with change: violet less saturated)
Signature: WebGL globe whose state follows the story (hero horizon → origin arcs → factory flow → dawn CTA)
Confirmed by: user, 2026-12-04
Tokens: see assets/base.css
```
Every later phase follows this file. If a later request conflicts with it, point that out and ask.
