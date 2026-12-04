/* motion.js: scroll engine for editorial, scroll-driven sites.
   Progressive: every effect is opt-in through a class or data-attribute, and content is server-rendered.
   Needs: npm i lenis. Bundle with esbuild. See references/04-motion-recipes.md. */
import Lenis from 'lenis';

const html = document.documentElement;
html.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const EASE = 'cubic-bezier(.2,.7,.1,1)';
const lang = html.lang || 'en';
const fmt = (n, d = 0) => n.toLocaleString(lang, { maximumFractionDigits: d, minimumFractionDigits: d });

/* ---------- smooth scroll ---------- */
export let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true, syncTouch: false });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const el = document.getElementById(id.slice(1)); if (!el) return;
    e.preventDefault(); lenis.scrollTo(el, { offset: -20, duration: 1.6 });
  }));
}

/* ---------- signature scene: only where the page asks for it ---------- */
if ($('#world')) import('./world.js');

/* ---------- nav: fixed, never hidden on scroll (hide-on-scroll jitters with smooth scroll) ---------- */
const toggle = $('.nav__toggle');
toggle?.addEventListener('click', () => { const o = html.classList.toggle('nav-open'); toggle.setAttribute('aria-expanded', o); });
$$('.nav__links a').forEach(a => a.addEventListener('click', () => html.classList.remove('nav-open')));

/* ---------- one rAF loop for all scroll-linked effects ---------- */
const scrollers = [];
const onFrame = () => { for (const f of scrollers) f(); requestAnimationFrame(onFrame); };
requestAnimationFrame(onFrame);
/** 0 when the section's top hits the viewport top, 1 when its bottom reaches the viewport bottom */
export const progressOf = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

/* ---------- reveal: .rv (+ .rv-d1..3) ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
$$('.rv').forEach(el => io.observe(el));

/* ---------- hero entrance: h1 .line > span, [data-fade] ---------- */
if ($('.hero') && !reduce) {
  $$('.hero h1 .line > span').forEach((s, i) => s.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 1300, delay: 150 + i * 110, easing: EASE, fill: 'backwards' }));
  $$('.hero [data-fade]').forEach((s, i) => s.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 1200, delay: 550 + i * 120, easing: EASE, fill: 'backwards' }));
}

/* ---------- counters: [data-count] [data-dec] [data-pre] [data-suf] ---------- */
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cio.unobserve(e.target);
  const el = e.target, to = parseFloat(el.dataset.count), d = +(el.dataset.dec || 0), pre = el.dataset.pre || '', suf = el.dataset.suf || '';
  if (reduce) { el.textContent = pre + fmt(to, d) + suf; return; }
  const t0 = performance.now(), dur = 1600 + Math.min(1400, to / 2);
  const step = t => { const k = clamp((t - t0) / dur); el.textContent = pre + fmt(to * (1 - Math.pow(1 - k, 4)), d) + suf; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: 0.4 });
$$('[data-count]').forEach(el => cio.observe(el));

/* ---------- before -> after: [data-fromto="30.8,10.7"] ---------- */
const ftio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; ftio.unobserve(e.target);
  const el = e.target, [a, b] = el.dataset.fromto.split(',').map(Number), d = +(el.dataset.dec || 0), suf = el.dataset.suf || '';
  if (reduce) { el.textContent = fmt(b, d) + suf; return; }
  const t0 = performance.now();
  const step = t => { const k = clamp((t - t0) / 1800); el.textContent = fmt(a + (b - a) * (1 - Math.pow(1 - k, 4)), d) + suf; if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: 0.5 });
$$('[data-fromto]').forEach(el => ftio.observe(el));

/* ---------- word-lit text: p[data-words] ---------- */
$$('[data-words]').forEach(p => {
  const walk = node => {
    if (node.nodeType === 3) {
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) frag.appendChild(document.createTextNode(t)); else { const s = document.createElement('span'); s.className = 'w'; s.textContent = t; frag.appendChild(s); } });
      node.replaceWith(frag);
    } else if (node.nodeType === 1) Array.from(node.childNodes).forEach(walk);
  };
  Array.from(p.childNodes).forEach(walk);
  const words = $$('.w', p);
  if (reduce) { words.forEach(w => w.classList.add('on')); return; }
  scrollers.push(() => {
    const r = p.getBoundingClientRect();
    const n = Math.round(clamp((innerHeight * 0.82 - r.top) / (r.height + innerHeight * 0.35)) * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  });
});

/* ---------- pinned stepper: section[data-stepper] > .step-card + .step (rail) + [data-meter] ---------- */
$$('[data-stepper]').forEach(sec => {
  const cards = $$('.step-card', sec), rail = $$('.step', sec), meters = $$('[data-meter]', sec);
  let cur = -1;
  const set = i => {
    if (i === cur) return; cur = i;
    cards.forEach((c, k) => c.classList.toggle('on', k === i));
    rail.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('done', k < i); });
  };
  set(0);
  if (reduce || matchMedia('(max-width: 900px)').matches) { // unpinned: show every card and final meter values
    cards.forEach(c => c.classList.add('on'));
    meters.forEach(m => { m.textContent = fmt(+m.dataset.meter) + (m.dataset.suf || ''); });
    return;
  }
  scrollers.push(() => {
    const p = progressOf(sec);
    set(Math.min(cards.length - 1, Math.floor(p * cards.length * 0.999)));
    meters.forEach(m => { m.textContent = fmt(Math.round(+m.dataset.meter * clamp(0.18 + p * 1.1))) + (m.dataset.suf || ''); });
  });
});

/* ---------- cycle ring: section[data-cyc] .cyc__ring (--cp), .cyc__node, .cyc__steps li, .cyc__big + .cyc__word ---------- */
$$('[data-cyc]').forEach(sec => {
  const steps = $$('.cyc__steps li', sec), nodes = $$('.cyc__node', sec), big = $('.cyc__big', sec), words = $$('.cyc__word', sec).map(w => w.textContent), ring = $('.cyc__ring', sec);
  let cur = -1;
  const set = (i, p) => {
    ring?.style.setProperty('--cp', p.toFixed(4));
    if (i === cur) return; cur = i;
    [steps, nodes].forEach(list => list.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('done', k < i); }));
    if (big && words[i]) { big.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: EASE }); big.textContent = words[i]; }
  };
  if (reduce || matchMedia('(max-width: 900px)').matches) { set(0, 1); return; }
  scrollers.push(() => { const p = progressOf(sec); set(Math.min(steps.length - 1, Math.floor(p * steps.length * 0.999)), clamp(p * 1.04)); });
});

/* ---------- timeline fill: ol[data-tl] > .tl__item ---------- */
$$('[data-tl]').forEach(tl => {
  const items = $$('.tl__item', tl);
  if (reduce) { tl.style.setProperty('--p', 1); items.forEach(i => i.classList.add('on')); return; }
  scrollers.push(() => {
    const r = tl.getBoundingClientRect(), line = innerHeight * 0.62;
    tl.style.setProperty('--p', clamp((line - r.top) / Math.max(1, r.height)).toFixed(4));
    items.forEach(i => i.classList.toggle('on', i.getBoundingClientRect().top < line));
  });
});

/* ---------- stacking cards: .pstack__card (sticky, style="--i:n") ---------- */
const pcards = $$('.pstack__card');
if (pcards.length && !reduce) scrollers.push(() => pcards.forEach((c, k) => {
  const next = pcards[k + 1]; if (!next) return;
  const d = clamp((c.getBoundingClientRect().bottom - next.getBoundingClientRect().top) / Math.max(1, c.offsetHeight));
  c.style.transform = `scale(${1 - d * 0.05})`; c.style.opacity = String(1 - d * 0.45);
}));

/* ---------- parallax photos: [data-parallax] img ---------- */
const par = $$('[data-parallax] img');
if (par.length && !reduce) scrollers.push(() => par.forEach(img => {
  const r = img.parentElement.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  img.style.transform = `scale(1.12) translateY(${((r.top + r.height / 2 - innerHeight / 2) / innerHeight) * -5}%)`;
}));

/* ---------- bars that grow when seen: .bars i ---------- */
const bio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; bio.unobserve(e.target); if (reduce) return; $$('i', e.target).forEach((i, k) => i.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1400, delay: k * 220, easing: EASE, fill: 'backwards' })); }), { threshold: 0.5 });
$$('.bars').forEach(v => bio.observe(v));

/* ---------- signs of life: [data-tz="Asia/Ho_Chi_Minh"] .clock__time, [data-ticker=1200][data-step=3] ---------- */
const clocks = $$('[data-tz]');
if (clocks.length) {
  const tick = () => clocks.forEach(c => { const t = $('.clock__time', c); if (t) t.textContent = new Intl.DateTimeFormat(lang, { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: c.dataset.tz }).format(new Date()); });
  tick(); setInterval(tick, 15000);
}
$$('[data-ticker]').forEach(el => { let v = +el.dataset.ticker; const s = +(el.dataset.step || 1); if (!reduce) setInterval(() => { v += Math.round(Math.random() * s); el.textContent = fmt(v); }, 2200); });

/* ---------- table of contents highlight: .toc a[href="#id"] ---------- */
const toc = $$('.toc a');
if (toc.length) {
  const heads = toc.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1)))).filter(Boolean);
  scrollers.push(() => { let k = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 160) k = i; }); toc.forEach((a, i) => a.classList.toggle('on', i === k)); });
}
