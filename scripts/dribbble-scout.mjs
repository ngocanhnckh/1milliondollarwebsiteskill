#!/usr/bin/env node
// dribbble-scout: collect trending and searched Dribbble shots for a moodboard.
// Dribbble bot-blocks plain fetch (empty 202), so this drives a real headless Chrome.
//
//   npm i -D playwright-core
//   CHROME=/usr/bin/google-chrome node dribbble-scout.mjs --out research/moodboard/refs \
//     --feed web-design --q "editorial landing page" --q "fintech website" --shots 12
//
// Writes <out>/index.json (all collected shots + the shortlist), <out>/<id>.png (the shot's main media),
// <out>/<id>-page.png (page screenshot) and <out>/<id>-full.<ext> (original file for image shots; video shots keep the URL). Prints a markdown list to paste into trends.md.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.join(process.cwd(), 'noop.js'));
let chromium;
try { ({ chromium } = require('playwright-core')); } catch { try { ({ chromium } = require('playwright')); } catch { console.error('Install playwright-core in this project: npm i -D playwright-core'); process.exit(1); } }

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const all = k => args.flatMap((a, i) => a === '--' + k ? [args[i + 1]] : []);
const OUT = opt('out', 'research/moodboard/refs');
const FEEDS = all('feed').length ? all('feed') : ['web-design'];
const QUERIES = all('q');
const SHOTS = +opt('shots', 12);
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => fs.existsSync(p));
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--disable-blink-features=AutomationControlled'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36' });

// Dribbble and flaky networks drop navigations now and then: retry each page load a few times.
async function go(url) {
  for (let k = 1; ; k++) {
    try { return await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 }); }
    catch (e) { if (k >= 4) throw e; console.error(`  retry ${k} ${url} (${e.message.split('\n')[0].slice(0, 80)})`); await page.waitForTimeout(2500 * k); }
  }
}
const cleanTitle = t => (t || '').replace(/^View\s+/i, '').trim();
const seen = new Map();
async function collect(url, source) {
  try {
    await go(url);
    await page.waitForTimeout(5000);
    for (let i = 0; i < 3; i++) { await page.mouse.wheel(0, 2500); await page.waitForTimeout(1200); }
    const items = await page.$$eval('li[id^="screenshot-"], li.shot-thumbnail, [data-thumbnail-target]', lis => lis.map(li => {
      const a = li.querySelector('a[href*="/shots/"]'); const img = li.querySelector('img');
      const by = li.querySelector('.user-information .display-name, [data-user-name], .display-name');
      return a && { url: a.href.split('?')[0], title: (a.textContent || img?.alt || '').trim().replace(/\s+/g, ' '), by: by?.textContent?.trim() || '', thumb: img?.currentSrc || img?.src || '' };
    }).filter(Boolean));
    // fallback when list markup changes: any shot link
    const links = items.length ? items : await page.$$eval('a[href*="/shots/"]', as => as.map(a => ({ url: a.href.split('?')[0], title: (a.getAttribute('aria-label') || a.textContent || '').trim(), by: '', thumb: '' })));
    let n = 0;
    for (const it of links) { const m = it.url.match(/\/shots\/(\d+)/); if (!m || seen.has(m[1])) continue; seen.set(m[1], { id: m[1], source, ...it, title: cleanTitle(it.title) || it.url.split('/').pop().replace(/^\d+-/, '').replace(/-/g, ' ') }); n++; }
    console.error(`${source}: ${n} new shots`);
  } catch (e) { console.error(`${source}: failed (${e.message.split('\n')[0]})`); }
}

for (const f of FEEDS) await collect(`https://dribbble.com/shots/popular/${encodeURIComponent(f)}`, `popular/${f}`);
for (const q of QUERIES) await collect(`https://dribbble.com/search/${encodeURIComponent(q.trim().replace(/\s+/g, '-'))}`, `search:${q}`);

// shortlist: round-robin across sources so every search is represented
const bySrc = {}; for (const s of seen.values()) (bySrc[s.source] ||= []).push(s);
const short = []; const srcs = Object.values(bySrc);
for (let i = 0; short.length < SHOTS && srcs.some(l => l[i]); i++) for (const l of srcs) if (l[i] && short.length < SHOTS) short.push(l[i]);

for (const s of short) {
  try {
    await go(s.url); await page.waitForTimeout(3500);
    await page.screenshot({ path: path.join(OUT, `${s.id}-page.png`) });
    s.page = `${s.id}-page.png`;
    const meta = await page.evaluate(() => {
      // Shot media lives under /userupload/ (image or video). Avatars live under /users/<id>/avatars/, so skip them.
      const els = [...document.querySelectorAll('img, video')];
      const media = els.map((e, i) => {
        const src = e.tagName === 'VIDEO' ? (e.currentSrc || e.querySelector('source')?.src || e.src) : (e.currentSrc || e.src);
        const r = e.getBoundingClientRect();
        return { i, tag: e.tagName, src, area: r.width * r.height };
      }).filter(m => /\/userupload\//.test(m.src || '')).sort((a, b) => b.area - a.area);
      if (media[0]) els[media[0].i].setAttribute('data-scout', '1');
      const by = document.querySelector('[data-user-name], .shot-user-link, a[rel="author"], .user-name')?.textContent?.trim();
      return { media: media[0], by, h1: document.querySelector('h1')?.textContent?.trim() };
    });
    if (meta.h1) s.title = cleanTitle(meta.h1); if (meta.by) s.by = meta.by;
    const el = await page.$('[data-scout="1"]');
    if (el) {
      await el.scrollIntoViewIfNeeded(); await page.waitForTimeout(800);
      await el.screenshot({ path: path.join(OUT, `${s.id}.png`) }); s.screenshot = `${s.id}.png`; // clean reference, works for video shots too
      s.media = meta.media.src; s.kind = meta.media.tag === 'VIDEO' ? 'video' : 'image';
      if (s.kind === 'image') {
        const r = await page.request.get(meta.media.src.replace(/\?.*$/, ''));
        const ext = ((r.headers()['content-type'] || '').split('/')[1] || 'png').replace('jpeg', 'jpg');
        if (r.ok()) { fs.writeFileSync(path.join(OUT, `${s.id}-full.${ext}`), await r.body()); s.image = `${s.id}-full.${ext}`; }
      }
    } else s.screenshot = s.page;
    console.error(`saved ${s.id} ${s.title}`);
  } catch (e) { console.error(`shot ${s.id}: ${e.message.split('\n')[0]}`); }
}
await browser.close();

fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ date: new Date().toISOString().slice(0, 10), feeds: FEEDS, queries: QUERIES, shortlist: short, all: [...seen.values()] }, null, 2));
console.log(short.map(s => `- [${s.title}](${s.url})${s.by ? ` by ${s.by}` : ''} (${s.source}): TAKE: … AVOID: …`).join('\n'));
console.error(`\n${seen.size} shots collected, ${short.length} shortlisted → ${OUT}/index.json`);
