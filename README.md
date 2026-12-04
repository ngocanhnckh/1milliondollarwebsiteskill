# 1milliondollarwebsiteskill

An agent skill (Claude Code and other agents that read `SKILL.md`) for building websites that look studio-made: editorial, scroll-driven, alive with motion, and with **no AI slop**.

The method comes from a production build: a five-language company site with a WebGL globe that follows the story as you scroll, pinned storytelling sections, generated editorial photography, zero lint errors, and every old URL kept for SEO.

## What the agent does

1. **Brief.** Collects the facts, proof, pages, languages and URLs that must survive.
2. **Trend research on Dribbble.** A headless-Chrome scout collects the trending web-design feed plus targeted searches, shortlists shots and saves references with credits. The agent then writes up which patterns fit, and which are clichés to avoid.
3. **Moodboard, then confirmation.** Builds 2–3 real directions (palette with contrast checks, live type, signature idea, motion language, hero mock, references) and **asks the user to confirm before writing any site code**.
4. **Design system.** Tokens, an editorial type scale, hairline grid, grain, a glass nav and buttons with personality.
5. **Story and copy.** Each section gets a job, a scene state and a scroll mechanic. Copy follows a strict anti-slop word list.
6. **Build.** A static generator, server-rendered HTML, and a scroll engine (Lenis plus one rAF loop): line-mask hero, word-lit manifesto, pinned steppers, counters, timelines, stacking cards and parallax. One fixed WebGL scene blends between per-section states.
7. **QA.** Wheel-scrolled screenshots at 1440, 1024, 390 and 320 px, plus checks for contrast, overflow, links, SEO, Lighthouse, no-JS and reduced motion. Then ship.

## Install

```bash
# Claude Code (personal skills)
git clone https://github.com/ngocanhnckh/1milliondollarwebsiteskill ~/.claude/skills/1milliondollarwebsiteskill
```
Or clone it into a project's `.claude/skills/`. Then ask for a site: *"Build our company website, premium, scroll-animated, no AI slop."* The skill activates and starts with research.

## Contents

```
SKILL.md                      the workflow and rules the agent follows
references/
  01-research-dribbble.md     how to research trends (and what to take vs avoid)
  02-moodboard.md             moodboard format and the confirmation gate
  03-design-system.md         tokens, type, grid, texture, components
  04-motion-recipes.md        the scroll engine: every mechanic and its markup
  05-world-canvas.md          one WebGL canvas, many section states
  06-anti-slop.md             visual and copy clichés, banned words, final check
  07-architecture-seo.md      static generator, i18n, SEO, migrations
  08-imagery.md               one art direction for photos, covers, logos
  09-qa.md                    look, measure, ship
assets/
  base.css                    design tokens and core components (replace the values)
  motion.js                   scroll engine (needs lenis)
  world.js                    signature scene template with a state machine (needs three)
  moodboard-template.html     fill one JS object and it renders the moodboard
scripts/
  dribbble-scout.mjs          collect and shortlist Dribbble shots (Playwright + Chrome)
  scrollshots.mjs             wheel-scrolled screenshots per viewport, or --full page
  serve.mjs                   tiny static server for previews and QA
starter/                      a working page that uses every mechanic
```

## Try the starter

```bash
cd starter && npm i && npm run build
node ../scripts/serve.mjs .. 8080      # open http://localhost:8080/starter/
node ../scripts/scrollshots.mjs http://localhost:8080/starter/ --out /tmp/shots --widths 1440,390
```

## Requirements
- Node 18 or newer.
- `playwright-core` installed in the project you run the scripts from, plus Chrome or Chromium. Set `CHROME=/path/to/chrome` if it isn't found automatically.
- three.js and Lenis for the site itself.

## Credits and licence
MIT. Dribbble references collected by the scout belong to their designers. Use them for research and credit them in the moodboard; never copy them into a site.
