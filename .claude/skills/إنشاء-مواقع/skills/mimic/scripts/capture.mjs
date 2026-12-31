#!/usr/bin/env node
// capture.mjs --url <ref> --out <dir> [--pages 8] [--map map.json] [--full]
// Records a reference site without a browser MCP server: for each public page and viewport it runs
// the lib/*.js payloads and saves a screenshot, then writes
//   report.json                  stack, limits, pages, type/colour/spacing tallies, sections, motion
//   <page>.baseline.json         probes and screenshots for verify.mjs
// --map: {"reference selector": "selector in our build"}; the baseline keeps the build's selector.
// --full: full-page screenshots in the baseline (default: first screen).
// Reads public pages only, one at a time. Downloads no assets.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPlaywright } from './lib/playwright.mjs';
import { settle } from './lib/settle.mjs';

const argv = process.argv.slice(2), opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : argv[i + 1] };
const url = opt('url'), out = opt('out'), limit = +opt('pages', 8), full = argv.includes('--full');
if (!url || !out) { console.error('usage: capture.mjs --url <ref> --out <dir> [--pages 8] [--map map.json] [--full]'); process.exit(2); }
const map = opt('map') ? JSON.parse(await readFile(opt('map'), 'utf8')) : {};
const lib = join(dirname(fileURLToPath(import.meta.url)), 'lib');
const payload = async (n) => (await readFile(join(lib, n), 'utf8')).replace(/^(\s*\/\/.*\n)+/, '').trim();
const [detect, measure, probe, canvas] = await Promise.all(['detect.js', 'measure.js', 'motion-probe.js', 'canvas-capture.js'].map(payload));
const VIEWS = { desktop: [1440, 900], tablet: [810, 1080], mobile: [390, 844] };

// how often each value is used, weighted by visible elements: the design system in numbers
const tally = () => {
  const T = { fontFamily: {}, fontSize: {}, fontWeight: {}, lineHeight: {}, letterSpacing: {}, color: {}, backgroundColor: {}, borderRadius: {}, boxShadow: {}, gap: {}, padding: {}, maxWidth: {}, transition: {} };
  const add = (k, v) => { if (v && !/^(none|normal|0px|auto|rgba\(0, 0, 0, 0\)|all( 0s.*)?|normal normal)$/.test(v)) T[k][v] = (T[k][v] || 0) + 1 };
  for (const e of document.querySelectorAll('body *')) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    const c = getComputedStyle(e), text = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
    if (text) { for (const k of ['fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color']) add(k, c[k]); add('fontFamily', c.fontFamily.split(',')[0].replace(/["']/g, '')) }
    for (const k of ['backgroundColor', 'borderRadius', 'boxShadow', 'gap', 'maxWidth', 'transition']) add(k, c[k]);
    for (const k of ['paddingTop', 'paddingLeft']) add('padding', c[k]);
  }
  const top = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, Object.entries(v).sort((a, b) => b[1] - a[1]).slice(0, 14)]));
  const media = new Set(); for (const s of document.styleSheets) { try { for (const r of s.cssRules) if (r.media) media.add(r.media.mediaText) } catch {} }
  const seen = [...document.querySelectorAll('header,nav,section,footer,main>*,main>div>*')].map((e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return { tag: e.tagName.toLowerCase(), id: e.id || undefined, y: Math.round(r.top + scrollY), h: Math.round(r.height), display: c.display, position: c.position, heading: e.querySelector('h1,h2,h3')?.innerText.trim().slice(0, 80) } }).filter((s) => s.h > 60);
  return { ...top, breakpoints: [...media].slice(0, 40), sections: seen.slice(0, 60) };
};
// inline styles changed by script while scrolling through the whole page (rAF-driven motion)
const sample = async () => {
  const log = [], wait = (ms) => new Promise((r) => setTimeout(r, ms)), t0 = performance.now(), ids = new Map();
  const mo = new MutationObserver((l) => { for (const { target: e } of l) { const s = e.getAttribute('style') || ''; if (log.length < 4000 && /opacity|transform/.test(s)) { if (!ids.has(e)) ids.set(e, ids.size); log.push([ids.get(e), Math.round(performance.now() - t0), s.match(/opacity:\s*([\d.]+)/)?.[1], s.match(/transform:\s*([^;]+)/)?.[1]]) } } });
  mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['style'] });
  const step = Math.max(innerHeight / 5, document.documentElement.scrollHeight / 80);
  for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo(0, y); await wait(60) }
  await wait(500); mo.disconnect(); scrollTo(0, 0); await wait(300);
  return [...ids].slice(0, 60).map(([e, id]) => { const k = log.filter((r) => r[0] === id); return { el: e.tagName.toLowerCase() + ' ' + (e.textContent || '').trim().slice(0, 30), changes: k.length, start: k[0].slice(1), middle: k[k.length >> 1].slice(1), end: k.at(-1).slice(1) } });
};

await mkdir(out, { recursive: true });
const { chromium } = loadPlaywright(), browser = await chromium.launch();
const clean = (u) => { const x = new URL(u); x.hash = ''; x.search = ''; return x.href.replace(/\/$/, '') }, origin = new URL(url).origin;
const queue = [clean(url)], report = { source: url, captured: new Date().toISOString(), pages: [] };
for (let i = 0; i < queue.length && i < limit; i++) {
  const name = new URL(queue[i]).pathname.replace(/^\/|\/$/g, '').replace(/[^\p{L}\p{N}]+/gu, '-') || 'home', entry = { url: queue[i], name, views: {} }, base = { note: 'Captured from the reference.', source: queue[i], viewports: {} };
  for (const [vp, [width, height]] of Object.entries(VIEWS)) {
    const page = await browser.newPage({ viewport: { width, height } });
    try {
      const res = await page.goto(queue[i], { waitUntil: 'load', timeout: 45000 });
      entry.status = res?.status(); if (!res || res.status() >= 400) throw new Error('HTTP ' + res?.status());
      if (vp === 'desktop') {
        entry.detect = await page.evaluate(`(${detect})()`); entry.declaredMotion = await page.evaluate(`(${probe})()`);
        entry.scriptedMotion = await page.evaluate(sample); entry.canvas = await page.evaluate(`(${canvas})()`);
        for (const l of await page.$$eval('a[href]', (a) => a.map((e) => e.href))) { if (!l.startsWith(origin + '/') || /\.(pdf|zip|jpe?g|png|webp|svg|mp4)$/i.test(new URL(l).pathname)) continue; const c = clean(l); if (!queue.includes(c)) queue.push(c) }
      }
      await settle(page);
      const sel = Object.keys(map), m = await page.evaluate(`(${measure})(${JSON.stringify(sel)})`);
      const shot = `${name}-${vp}.png`; await page.screenshot({ path: join(out, shot), fullPage: full });
      if (!full) await page.screenshot({ path: join(out, `${name}-${vp}-full.png`), fullPage: true });
      entry.views[vp] = { doc: m.doc, fonts: m.fonts, ...(await page.evaluate(tally)) };
      base.viewports[vp] = { width, height, fullPage: full, screenshot: shot, probes: m.probes.filter((p) => !p.missing).map((p) => ({ ...p, selector: map[p.selector] || p.selector })) };
    } catch (e) { entry.views[vp] = { error: String(e.message).slice(0, 200) } }
    await page.close();
  }
  report.pages.push(entry); await writeFile(join(out, `${name}.baseline.json`), JSON.stringify(base, null, 1));
  console.log(name, entry.status, Object.entries(entry.views).map(([k, v]) => `${k} ${v.error || v.doc.h + 'px'}`).join(', '));
}
report.notCaptured = queue.slice(limit);
await browser.close(); await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 1));
console.log(`report.json: ${report.pages.length} pages${report.notCaptured.length ? `, ${report.notCaptured.length} more found (raise --pages)` : ''}`);
