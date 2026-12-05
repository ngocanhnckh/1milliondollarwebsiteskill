# Phase 3: Design system

Turn the confirmed moodboard into tokens. `assets/base.css` is the starting point. Replace its values; keep its structure.

## Colour
- **Backgrounds:** never pure `#000` or `#fff`. Tint toward the brand temperature. The reference build uses warm black `#080706`, raised surfaces `#0e0c0b` and `#15120f`, and bone ink `#f4ede4`.
- **Ink steps:** `--ink` for headings, `--ink-2` for body (8:1 or more), `--muted` for labels (4.5:1 or more at their size), `--faint` for decoration only.
- **Lines:** hairlines are ink at 8–16% alpha, never grey hex. Use `--line` and `--line-2`.
- **Accent:** one gradient or one hue family, used rarely. It appears in the button border, one word or the scene; never as a section background.
- **Glass:** `rgba(surface, .5)` with `backdrop-filter: blur(18px) saturate(1.3)`, a 1 px inner hairline and a soft outer shadow tinted by the accent.

## Type
- **Display:** a light weight (300) grotesk, `letter-spacing: -.045em`, `line-height: .96`, sizes set by `clamp()` up to about 9.5rem. Use `text-wrap: balance`.
- **Accent:** a serif italic for one word or phrase per headline, the "turn" of the sentence. Never a whole headline.
- **Body:** 17 px, line-height 1.6, max 40em, `text-wrap: pretty`.
- **Labels:** mono, 12 px, uppercase, `letter-spacing: .16em`, with a short rule before them (`.eyebrow`).
- **Numbers:** big counters in display weight, with units in mono or a smaller size.
- Self-host fonts as WOFF2. Subset per script (Latin, Latin-ext, Vietnamese, Cyrillic and so on) with `unicode-range`. Preload only the display and italic faces used above the fold.

## Space and grid
- `--pad: clamp(20px, 4vw, 56px)`, `--max: 1440px`. Sections: `padding: clamp(96px, 14vw, 200px) 0`.
- **Editorial hairline columns:** a fixed 4-column grid of 3.5%-alpha vertical lines behind everything. It's subtle, and it makes the whole site feel designed.
- Asymmetry: a 12-column grid with copy in 5–6 columns and the scene or space in the rest. Left-align. Avoid centred stacks except in the hero and CTA.
- Numbered sections (`07 · Open source`) give rhythm and help navigation.

## Texture
- **Grain:** a fixed SVG `feTurbulence` layer at 5–6% opacity above the content (`pointer-events: none`). It removes the flat "screen" look.
- **Backdrop:** radial gradients at the bottom edge (the horizon) as the no-WebGL fallback.

## Components with personality
- **Nav:** a floating glass pill, fixed, never hidden on scroll (hide-on-scroll jitters with smooth scrolling). Highlight the active page.
- **Buttons:** a primary "glow" button (light fill with a gradient border and a coloured shadow), a ghost secondary, and an arrow that nudges diagonally on hover.
- **Cards:** a 22–26 px radius, hairline border, glass or solid surface and a lift on hover. No drop shadows on dark themes; use glow or nothing.
- **Logo walls:** monochrome (`filter: brightness(0) invert(.9)`), optically sized (normalise by aspect ratio; see `logoH` in 07), in a grid with hairline cells, at 78% opacity and 100% on hover.
- **Eyebrows and status labels:** mono, uppercase, letter-spaced, with an optional short hairline before them. Never a glowing or pulsing dot (see `06-anti-slop.md`). State is carried by the word and its colour.

## Light mode or light brands
Everything above inverts: warm paper `#f6f1ea`, ink `#14110f`, hairlines at ink 10%, and grain at 4% using `mix-blend-mode: multiply`. If a light-mode logo is needed, invert the dark one. Don't invent a new one.
