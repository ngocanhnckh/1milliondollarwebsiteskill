# Phase 5c: Architecture, i18n and SEO

## Stack (static, fast, boring in the right places)
- **Generator:** one `build.mjs` (Node). It reads `content/` and writes `dist/`. No framework needed. Template literals and small helpers (`page()`, `section()`, `t(lang, key)`) are enough and easy for agents to edit.
- **Content:**
  - `content/i18n/<lang>.json` holds UI and page copy.
  - `content/posts/<slug>.<lang>.md` and `content/projects/<slug>.<lang>.md` hold front matter and Markdown (rendered with `marked` and `js-yaml`).
  - `content/site.json` holds logos, offices and nav.
- **JS:** bundle `assets/motion.js` and `assets/world.js` with esbuild (minified, code-split so three.js loads only with `#world`). Content-hash filenames; long cache on `/assets/*`.
- **Fonts:** Fontsource packages copied to `/assets/fonts`, self-hosted.
- **Hosting:** any static host (Cloudflare Pages, Netlify, Vercel). Forms through a serverless function with Turnstile or hCaptcha, stored server-side and emailed.
- **Translation fallback:** `t(l, k)` falls back to English, so a missing translation never breaks the build.

## Per-page essentials (generate them; never hand-write them)
- `<title>` (≤ 60 characters) and meta description (140–160) for each page and language.
- Canonical URL. `hreflang` alternates for every language plus `x-default`.
- Open Graph and Twitter cards, with a generated 1200×630 OG image per page (see 08).
- JSON-LD:
  - `Organization` and `WebSite` site-wide
  - `Service` and `OfferCatalog` on service pages
  - `Article` or `BlogPosting` on posts
  - `FAQPage` where there's an FAQ
  - `BreadcrumbList` everywhere
- One `h1` per page, logical heading order, and `alt` text on content images (empty `alt` on decoration).
- `sitemap.xml` with every language variant (`xhtml:link` alternates), plus `robots.txt` and `llms.txt` (an AI-readable summary).
- A Markdown twin of each page (`/page.md`, `noindex`) helps agents and LLM crawlers.
- `_headers`: security headers, immutable cache for assets, and correct content types for `.md`, `.txt` and feeds.

## Migration (when replacing an old site)
1. Crawl the old sitemap(s) and every internal link. Store the HTML, text, images and meta in `research/old-site/`.
2. Every old URL must either exist at the same path or 301 to the closest new page (`_redirects`). Keep old upload paths such as `/wp-content/uploads/...` working.
3. Keep the old titles and descriptions where they ranked; improve them where they didn't.
4. After launch, run a link checker over `dist/`, then a crawl of production (status codes, canonicals, hreflang pairs).

## Logo sizing helper (optical balance in logo walls)
```js
// height so wide wordmarks and square marks look equally heavy
const logoH = (aspect, base = 25, k = 1) => Math.round(k * Math.max(18, Math.min(27, base * Math.pow(aspect, -0.22))));
```
Keep a small per-logo multiplier map for marks that still look off. Check them by eye in a screenshot.
