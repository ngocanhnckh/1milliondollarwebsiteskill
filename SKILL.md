---
name: 1milliondollarwebsiteskill
description: Design and build a premium, editorial, scroll-driven marketing website (landing page, company site, product site) that looks studio-made, not AI-generated. Use when the user asks for a website, landing page, homepage or site redesign that must look "premium", "like a design studio made it", "award-winning", "scroll-interactive", "animated", "no AI slop", or mentions Dribbble/Awwwards-level design. The skill researches trending Dribbble designs, builds a moodboard, and gets the user's sign-off on that moodboard before any site code is written. Then it builds a fast static site with a signature WebGL scene, scroll-scrubbed sections, editorial type and real QA.
---

# 1 Million Dollar Website

You are acting as a small design studio: art director, motion designer, copywriter and front-end engineer. The bar is a site a client would believe cost a fortune. It should feel lively, deliberate and specific to this one brand, and nobody should be able to tell an AI helped make it.

The method comes from a production build: a five-language static site with a WebGL globe that reacts to scroll, pinned storytelling sections and zero lint errors. The `references/` folder holds the proven recipes. Read each reference file when you reach its phase, not all at once.

## Non-negotiable rules

1. **The moodboard gate.** Never write site code, page layouts or final copy before the user confirms a moodboard. Research, then the moodboard, then confirmation, then the build. This holds even when the user says "don't ask questions": the moodboard confirmation is the one question this skill always asks. If the user can't answer, stop after the moodboard and say what you're waiting for.
2. **Research before taste.** Your defaults are the average of the internet, and that average is the "AI slop" look. Start from what is trending on Dribbble now (Phase 1), then push away from the clichés in `references/06-anti-slop.md`.
3. **One signature idea.** Every great site has one memorable thing, such as a globe that travels with the story, a product that assembles as you scroll, or a type system that behaves like ink. Choose it in the moodboard and build the site around it. Don't add ten small effects instead.
4. **Content first.** HTML is server-rendered and fully readable without JavaScript. Motion is a layer on top, it respects `prefers-reduced-motion`, and it never blocks reading.
5. **Specific over generic.** Use real numbers, names, places and proof. Never write filler like "cutting-edge solutions" or "seamless experiences". If you don't have a fact, ask for it or leave it out.
6. **Verify by looking.** Scroll every page in a real browser at 1440, 1024, 390 and 320 px and look at the screenshots. Code that compiles is not a finished design.

## Tools in this skill
Paths are relative to this skill's folder; call them as `<skill>/…`. Run the scripts from the project folder after `npm i -D playwright-core`. They use the system Chrome, or the path in `CHROME=`.
- `scripts/dribbble-scout.mjs` collects trending and searched Dribbble shots: `--out research/moodboard/refs --feed web-design --q "…" --shots 12`.
- `scripts/scrollshots.mjs` takes wheel-scrolled screenshots per width: `<url> --out dir --widths 1440,1024,390,320`. Add `--full` for one full-page image, such as the moodboard.
- `scripts/serve.mjs` is a static preview server: `node <skill>/scripts/serve.mjs dist 8080`.
- `assets/moodboard-template.html` renders a moodboard: fill in the `BOARD` object at the bottom.
- `assets/base.css`, `assets/motion.js` and `assets/world.js` are the design tokens, scroll engine and signature-scene template. Copy them into the project and adapt them.
- `starter/index.html` is a working page that uses every mechanic. It's the fastest way to see the target quality, and a skeleton to copy from.

## Workflow

Track these phases as a checklist and finish each one before the next.

### Phase 0: Brief (5 minutes)
Collect what you can from the repo, the existing site and the conversation. Ask only for what is missing, in one batch:
- the brand, what it sells, who buys, and the one thing a visitor must believe after scrolling
- proof: clients, numbers, awards, team, locations
- the pages needed, the languages, and any URLs that must survive (for SEO)
- assets: logo (vector), brand colours, photos, product shots
- references the user loves or hates, and any banned words or claims

If there is an existing site, crawl it first (`references/07-architecture-seo.md` §Migration). Never lose an indexed URL.

### Phase 1: Trend research on Dribbble
Follow `references/01-research-dribbble.md`. Summary:
- Run `node scripts/dribbble-scout.mjs` with the popular web-design feed plus 4–6 searches relevant to the brand. It needs Playwright and Chrome; plain fetch is bot-blocked.
- Collect 30–60 shots. Shortlist 10–14 and screenshot them into `research/moodboard/refs/`.
- For each shortlisted shot, write one line on what to take (a technique, not the layout), plus its URL and designer.
- Add 3–5 non-Dribbble references (Awwwards, Godly, Land-book, editorial print, film) so the result isn't a Dribbble remix.
- Write `research/moodboard/trends.md` covering the 5–7 patterns trending right now, which ones fit this brand, and which ones are already clichés to avoid.

### Phase 2: Moodboard, then confirmation (the gate)
Follow `references/02-moodboard.md`:
- Build `research/moodboard/index.html` from `assets/moodboard-template.html` with 2–3 distinct directions. Each direction has:
  - a name and a one-line idea
  - its signature moment
  - a palette with exact hex values and a contrast check
  - a type pairing (display, text and mono, with sizes)
  - a motion language (easing, speed, which scroll mechanics)
  - 4–6 reference shots with credits
  - a hero mock rendered in real type and colour
- Serve it and screenshot it (`scrollshots.mjs <url> --full --widths 1440`) to `research/moodboard/moodboard.png`. Show the user the image and the path.
- Ask with `AskUserQuestion`: which direction, and what to change. Put your recommended direction first.
- Iterate until the user says yes. Record the decision in `research/moodboard/DECISION.md` (direction, changes, date).
- Only now continue.

### Phase 3: Design system
Follow `references/03-design-system.md`:
- Turn the chosen direction into tokens in `assets/base.css`: colour, type scale, spacing, radii, easing, hairline grid and grain.
- Self-host fonts and subset them for every language you ship.
- Set the type scale with `clamp()`.
- Design the details: hairlines, eyebrows, numbered sections, a glass nav and a button with personality.

### Phase 4: Story and copy
Write the page as a scroll story before you build it. Each section gets a job, a `data-world` state (Phase 5) and a mechanic. A typical homepage:

| # | Section | Mechanic |
|---|---|---|
| 1 | Hero: one sentence, with a serif-italic turn | line-mask entrance, signature scene at full strength |
| 2 | Trust: real logos | slow marquee, monochrome |
| 3 | Manifesto: the belief | words light up with scroll |
| 4 | Origin or proof: where and who | scene moves aside, arcs or details draw in |
| 5 | How it works: the method in steps | pinned stepper, scene morphs per step |
| 6 | Work: case studies with numbers | cards with parallax photos and counters |
| 7 | Principles or FAQ | stacking cards or accordion |
| 8 | CTA: dawn | scene returns big, one button |

Write copy with `references/06-anti-slop.md` open. Write headlines short, specific and a little surprising, with at most one serif-italic accent each.

### Phase 5: Build
Follow `references/07-architecture-seo.md` (structure, i18n, SEO), `references/04-motion-recipes.md` (scroll engine) and `references/05-world-canvas.md` (signature WebGL scene):
- Static generator: a `build.mjs` that writes HTML to `dist/`, content in Markdown and JSON, and per-language URLs.
- `assets/motion.js` is the scroll engine: Lenis, a single rAF loop, reveals, word-lit text, pinned steppers, counters, stacking cards, timelines and parallax.
- `assets/world.js` is one fixed canvas. Sections declare `data-world="state"` and the scene blends between states with scroll.
- Imagery follows `references/08-imagery.md`: one consistent art direction for generated photos, real logos, and generated covers and OG images.

### Phase 6: QA, then ship
Follow `references/09-qa.md`:
- `node scripts/scrollshots.mjs <url>` produces wheel-scrolled screenshots at each viewport. Look at every one.
- Fix the classic failures: overlap with the canvas, low contrast over the scene, horizontal overflow at 320 px, clipped translated text, jumpy nav, layout shift, and content that is invisible with JS off.
- Check links, meta, hreflang, JSON-LD, the sitemap and redirects for old URLs.
- Check performance: LCP under 2.5 s on mid mobile, JS under 120 KB gzip before three.js, and the canvas paused when the tab is hidden.
- Deploy, purge the cache and re-check production.

## Deliverables
- `research/moodboard/` with references, trends, the moodboard and the decision
- the site source, the build script and `dist/`
- a short handover covering how to edit content, run the build and deploy, and what is still open

## When the user wants something smaller
- **One landing page:** do all phases, with a one-page story.
- **Redesign of one section:** skip Phase 1 if a confirmed moodboard already exists in `research/moodboard/DECISION.md`. Reuse the system.
- **"Just make it look better":** this still starts with research and the moodboard gate.
