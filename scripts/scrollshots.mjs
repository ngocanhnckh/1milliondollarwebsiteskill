#!/usr/bin/env node
// scrollshots: screenshot a page at each viewport-height step while wheel-scrolling, like a real visitor,
// so smooth scroll, sticky/pinned sections and scroll-driven scenes behave as they do for users.
//
//   node scrollshots.mjs http://localhost:8080/ [more urls] --out /tmp/shots --widths 1440,1024,390,320 [--step 0.85] [--reduced]
//   node scrollshots.mjs http://localhost:8080/research/moodboard/ --full --widths 1440   (one full-page image, e.g. the moodboard)
//
// Output: <out>/<slug>-<width>-<nn>.png, plus a note when the page scrolls sideways.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.join(process.cwd(), 'noop.js'));
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { try { ({ chromium } = require('playwright')); } catch { console.error('Install playwright-core in this project: npm i -D playwright-core'); process.exit(1); } }

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const urls = args.filter((a, i) => /^https?:/.test(a) && !/^--/.test(args[i - 1] || ''));
const OUT = opt('out', '/tmp/shots');
const WIDTHS = opt('widths', '1440,1024,390,320').split(',').map(Number);
const STEP = +opt('step', 0.85);
const REDUCED = args.includes('--reduced');
const FULL = args.includes('--full');
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => fs.existsSync(p));
if (!urls.length) { console.error('usage: scrollshots.mjs <url...> [--out dir] [--widths 1440,390] [--step .85] [--reduced]'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });

// SwiftShader keeps WebGL working in headless environments without a GPU.
const browser = await chromium.launch({ executablePath: CHROME, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const url of urls) {
  const slug = (new URL(url).pathname.replace(/^\/|\/$/g, '').replace(/[^\w-]+/g, '_') || 'home');
  for (const w of WIDTHS) {
    const h = w < 700 ? 844 : w < 1100 ? 1366 * (w / 1024) | 0 : 900;
    const ctx = await browser.newContext({ viewport: { width: w, height: Math.min(h, 1100) }, deviceScaleFactor: 1, reducedMotion: REDUCED ? 'reduce' : 'no-preference', hasTouch: w < 700 });
    const p = await ctx.newPage();
    const errors = []; p.on('pageerror', e => errors.push(e.message));
    await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(1800);
    if (FULL) {
      await p.screenshot({ path: path.join(OUT, `${slug}-${w}-full.png`), fullPage: true });
      console.log(`${slug} @${w}: full page${errors.length ? `, JS errors: ${errors.slice(0, 3).join(' | ')}` : ''}`);
      await ctx.close(); continue;
    }
    const vh = p.viewportSize().height;
    let i = 0, last = -1;
    await p.mouse.move(w / 2, vh / 2);
    while (i < 80) {
      await p.screenshot({ path: path.join(OUT, `${slug}-${w}-${String(i).padStart(2, '0')}.png`) });
      const y = await p.evaluate(() => scrollY);
      if (y === last) break; last = y;
      for (let k = 0; k < 4; k++) { await p.mouse.wheel(0, (vh * STEP) / 4); await p.waitForTimeout(90); }
      await p.waitForTimeout(900); i++;
    }
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log(`${slug} @${w}: ${i + 1} shots${over > 0 ? `, HORIZONTAL OVERFLOW ${over}px` : ''}${errors.length ? `, JS errors: ${errors.slice(0, 3).join(' | ')}` : ''}`);
    await ctx.close();
  }
}
await browser.close();
console.log(`→ ${OUT}  (open them and look: overlap with the scene, contrast, clipping, overflow, jumpy nav)`);
