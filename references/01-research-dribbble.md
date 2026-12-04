# Phase 1: Trend research on Dribbble

Goal: know what is trending in web design this month, then choose on purpose what to borrow and what to avoid.

## Access
Dribbble answers plain `curl` and WebFetch requests with an empty `202` (a bot check). A real headless Chrome through Playwright works. Use the bundled scout:

```bash
npm i -D playwright-core            # once, in the project
CHROME=/usr/bin/google-chrome node <skill>/scripts/dribbble-scout.mjs \
  --out research/moodboard/refs \
  --feed web-design \
  --q "editorial landing page" --q "scroll animation website" --q "<industry> website" --q "dark premium website" \
  --shots 12
```

The scout:
- opens `https://dribbble.com/shots/popular/<feed>` and `https://dribbble.com/search/<query>` for each query
- collects shot URLs, titles and designers into `refs/index.json`
- opens the top N shots, saves a screenshot of each (`refs/<id>.png`) and the largest image (`refs/<id>.webp|png`)
- prints a table to paste into `trends.md`

If Chrome isn't on the machine, set `CHROME` to any Chromium-based browser. If Dribbble still blocks the scout, take manual screenshots with your browser tool, or ask the user to paste 5–10 shots they like.

## Searches that work
Start with these, then adapt them to the brand's industry and tone:
- `popular/web-design` (the trending feed: always include it)
- `editorial website`, `scroll animation website`, `landing page 2026`, `dark website`, `3d website`, `webgl`
- `<industry> website`, e.g. `fintech website`, `AI agency website`, `architecture studio website`, `skincare website`
- `typography website`, `swiss design website`, `brutalist website` for type-led directions

Dribbble shots are often concepts, so sort by what's buildable. A shot that depends on hand-painted 3D renders on every section isn't a website.

## What to extract from each shortlisted shot
Write one line per shot in `trends.md`:

```
- [Title](url) by Designer: TAKE: hairline 12-col grid with numbered sections, huge thin display type with a serif italic accent. AVOID: generic 3D blob.
```

Take techniques, not layouts. Examples of techniques: palette logic, type contrast, grid behaviour, how photos are cropped, how UI cards float over photos, how the hero handles the fold, what moves and how fast. Never copy a shot's composition, illustration or logo. The moodboard credits every reference.

## Trends summary (`trends.md`)
End the research with:
1. **5–7 live patterns.** Examples: "spectral gradient horizons on warm black", "glass UI cards over documentary photography", "oversized thin grotesk with serif italic words", "bento grids", "monochrome logo walls", "big numerals as section markers".
2. **For each pattern: fit for this brand (yes / adapted / no) and why.**
3. **Clichés to avoid this season.** These are patterns already everywhere. Check them against `06-anti-slop.md`.
4. **Gaps.** What nobody in this industry does yet, which is where the signature idea usually comes from.

## Outside Dribbble (3–5 references)
Use one or two sources so the result isn't a Dribbble remix: Awwwards Sites of the Day, Godly, Land-book, Siteinspire, a print magazine, a film title sequence, a museum identity. Look for motion and structure; Dribbble is weak at both.
