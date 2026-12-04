# Phase 5a: Motion recipes (the scroll engine)

All of this is in `assets/motion.js` (about 200 lines, plus Lenis). Each mechanic is opt-in through a class or data attribute, so the HTML stays semantic and readable without JS.

## Principles
- **One easing everywhere:** `cubic-bezier(.2,.7,.1,1)` (fast out, long settle). Durations: 1.1–1.3 s for entrances, 0.25–0.5 s for state changes.
- **Scroll-scrubbed beats time-based.** The user controls the pace. Time-based animation is only for entrances and small ambient life such as a pulse or a ticker.
- **One `requestAnimationFrame` loop** runs every scroll-linked effect (`scrollers.push(fn)`). Never attach scroll listeners per element.
- **Animate `transform` and `opacity` only.** Use CSS variables (`--p`) for progress so CSS draws the result.
- **`prefers-reduced-motion`:** show the final state, no smooth scroll, no pinning on small screens.
- **Pinning on mobile:** keep it short (3–4 viewports at most), or unpin to a plain stacked layout under 900 px.

## Recipes

| Mechanic | Markup | What it does |
|---|---|---|
| Smooth scroll | (global) | Lenis `lerp .085`; anchor links scroll with `lenis.scrollTo(el, {offset:-20, duration:1.6})` |
| Reveal | `.rv` (+ `.rv-d1..3` delays) | IntersectionObserver adds `.in`, moving from 28 px down and transparent to rest |
| Hero line mask | `h1 .line > span` | each line slides up from `translateY(105%)` inside `overflow:hidden`, staggered by 110 ms |
| Hero fade | `[data-fade]` | the lead and CTAs fade up after the lines |
| Word-lit manifesto | `p[data-words]` | splits text nodes into `.w` spans (keeping `<em>`); words go from 16% to 100% opacity as the paragraph crosses the viewport |
| Counters | `[data-count=42][data-suf=%][data-dec=1]` | eases out (quartic) when visible; locale-formatted |
| From → to | `[data-fromto="30.8,10.7"]` | animates a before value to an after value |
| Pinned stepper | `.pin` section with `height: N×100vh` and a sticky inner | `progressOf(section)` (0–1) picks the active step; `.on` and `.done` classes; meters scale with progress |
| Cycle ring | `[data-cyc]` + SVG circle using `stroke-dasharray` | `--cp` fills the ring; the node and step for the current index light up; the centre word swaps |
| Timeline fill | `ol[data-tl]` | `--p` drives a gradient line's `scaleY`; items get `.on` when they cross 62% of the viewport |
| Stacking cards | `.pstack__card` with `position: sticky; top: calc(120px + var(--i)*26px)` | each card scales to 95% and fades to 55% as the next one slides over it |
| Parallax photo | `[data-parallax] img` | `scale(1.12) translateY(k*-5%)` while on screen |
| Logo marquee | `.marquee` | a CSS keyframe loop on a duplicated track, paused on hover, masked edges |
| Live details | `[data-tz]` clocks, `[data-ticker]` | small signs of life: local time in each office, a ticking metric |
| TOC highlight | `.toc a` | the active heading in long posts |

`progressOf(el)` is the key helper. It returns 0 when the section top hits the viewport top, and 1 when its bottom reaches the viewport bottom:
```js
const progressOf = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
```

## Pinned section skeleton
```html
<section class="steps pin" data-world="factory" style="height:520vh">
  <div class="steps__sticky">            <!-- position: sticky; top:0; height:100svh; overflow:hidden -->
    <h2>…</h2>
    <ol class="steps__rail"><li class="station">Intake</li>…</ol>
    <article class="station-card">…</article> × N   <!-- absolutely stacked; .on is visible -->
  </div>
</section>
```
Under 900 px, set `.steps { height: auto }` and `.steps__sticky { position: relative; height: auto }`, and show every card stacked. Readable beats clever on phones.

## Section choreography
Plan motion per section in the story table (SKILL.md Phase 4). Rhythm matters more than any single effect: alternate a big pinned moment with quiet reading sections (reveal only). Never put two pinned sections back to back without a breather between them.

## Pitfalls already paid for
- **Hide-on-scroll navs bounce with smooth scroll.** Keep the nav fixed.
- **Opacity-only states for text fail contrast checks.** Use colour states (`--muted` to `--ink`) for the active and inactive text in steppers.
- **Translated text is 20–40% longer.** Test the longest language at 320 px; let buttons wrap below 420 px.
- **`overflow-x: clip`** on `body`, not `hidden`, or sticky elements break.
- **Use `100svh` for sticky panes** so mobile URL-bar resizes don't jump.
