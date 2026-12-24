#!/usr/bin/env node
// Check a preview on phone and desktop: every internal route, images, links, overflow, notice, noindex.
// Then the front page at ten screen sizes: overflow, cut-off text, main button in view, small touch targets, contrast.
// Usage: node check.mjs <site-dir | https://url> --name "Business" --out <dir> [--phone ..] [--email ..]
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { extname, join, resolve, sep } from 'node:path'
import { createRequire } from 'node:module'
import { parseArgs } from 'node:util'

const { chromium } = createRequire(import.meta.url)('playwright')
const { values: opt, positionals: [target] } = parseArgs({
  allowPositionals: true,
  options: { name: { type: 'string' }, out: { type: 'string' }, phone: { type: 'string' }, email: { type: 'string' } },
})
if (!target || !opt.name || !opt.out) { console.error('Usage: check.mjs <site-dir|url> --name NAME --out DIR'); process.exit(2) }
mkdirSync(opt.out, { recursive: true })

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.txt': 'text/plain' }
let base = target.replace(/\/$/, ''), server
if (!/^https?:/.test(target)) {
  const root = resolve(target)
  server = createServer((req, res) => { // same fallback to index.html as vercel.json
    let file = resolve(join(root, decodeURIComponent(req.url.split('?')[0])))
    if (!(file + sep).startsWith(root + sep) || !existsSync(file) || statSync(file).isDirectory()) file = join(root, 'index.html')
    res.setHeader('Content-Type', MIME[extname(file)] || 'application/octet-stream')
    res.end(readFileSync(file))
  })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  base = `http://127.0.0.1:${server.address().port}`
}

const hints = new Set(), problems = new Set(), checked = new Set()
const browser = await chromium.launch()
await Promise.all([['phone', { width: 390, height: 844 }], ['desktop', { width: 1440, height: 900 }]].map(async ([device, viewport]) => {
  const routes = new Set(['/'])
  const context = await browser.newContext({ viewport, isMobile: device === 'phone', hasTouch: device === 'phone', deviceScaleFactor: 2 })
  const page = await context.newPage()
  page.on('pageerror', (e) => problems.add(`${device}: script error: ${e.message}`))
  page.on('response', (r) => { if (r.url().startsWith(base) && r.status() >= 400) problems.add(`${r.status()} ${r.url()}`) })
  for (const route of routes) { // grows as links are found
    const at = `${device} ${route}`
    checked.add(route)
    const res = await page.goto(base + route, { waitUntil: 'load' })
    if (!page.url().startsWith(base)) { problems.add(`${at}: redirected to ${new URL(page.url()).host} (login wall?)`); continue }
    if (!res.ok()) continue
    if (!(await page.waitForSelector('main h1', { timeout: 15000 }).catch(() => null))) { problems.add(`${at}: no main heading`); continue }
    await page.waitForTimeout(600)
    if (route === '/') await page.screenshot({ path: join(opt.out, `${device}.png`) })
    const seen = await page.evaluate(async (screen) => { // not innerWidth: phones widen it to fit wide content
      for (const i of document.images) i.loading = 'eager'
      await Promise.all([...document.images].map((i) => i.decode().catch(() => {})))
      return {
        text: document.body.innerText,
        robots: document.querySelector('meta[name=robots]')?.content || '',
        notice: !!document.querySelector('[role=note]')?.innerText.match(/unofficial|inofficiell|inoffiziell|غير رسمي/i),
        overflow: document.documentElement.scrollWidth - screen,
        broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
        links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
      }
    }, viewport.width)
    if (!seen.text.toLowerCase().includes(opt.name.toLowerCase())) problems.add(`${at}: business name missing`)
    if (/\balbert\b|shiney|your (electrical )?company/i.test(seen.text) && !/albert|shiney/i.test(opt.name)) problems.add(`${at}: placeholder or template author's name visible`)
    if (/page not found/i.test(seen.text)) problems.add(`${at}: not-found page`)
    if (!seen.robots.includes('noindex')) problems.add(`${at}: noindex missing`)
    if (!seen.notice) problems.add(`${at}: unofficial-concept notice missing`)
    if (seen.overflow > 1) problems.add(`${at}: scrolls sideways by ${seen.overflow}px`)
    seen.broken.forEach((s) => problems.add(`${at}: broken image ${s}`))
    if (opt.phone && !seen.links.includes('tel:' + opt.phone.replace(/[^+0-9]/g, ''))) problems.add(`${at}: phone link missing`)
    if (opt.email && !seen.links.includes('mailto:' + opt.email)) problems.add(`${at}: email link missing`)
    seen.links.filter((l) => /^\/(?!\/)/.test(l)).forEach((l) => routes.add(l.split('#')[0]))
  }
  await context.close()
}))

// Problems must be fixed; hints need a look, since a wrapped link or text over a photo can be fine.
const SIZES = [[320, 568], [360, 740], [430, 932], [600, 960], [768, 1024], [844, 390], [901, 700], [1024, 768], [1280, 720], [1920, 1080]]
const shots = []
const measure = async ([width, height]) => {
  const at = `${width}x${height}`, touch = width < 1100
  const context = await browser.newContext({ viewport: { width, height }, isMobile: width < 900, hasTouch: touch, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto(base + '/', { waitUntil: 'load' })
  await page.waitForSelector('main h1', { timeout: 15000 }).catch(() => null)
  await page.waitForTimeout(500)
  shots.push({ width, height, first: await page.screenshot({ type: 'jpeg', quality: 80 }) })
  const seen = await page.evaluate(([touch, screen]) => {
    const out = { problems: [], hints: [] }, label = (e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : ''} "${(e.innerText || e.alt || '').trim().replace(/\s+/g, ' ').slice(0, 28)}"`
    const parse = (c) => { const m = c.match(/^rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/); return m && [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] }
    const lum = (c) => c.slice(0, 3).map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0)
    const ground = (e) => { for (; e; e = e.parentElement) { const s = getComputedStyle(e); if (s.backgroundImage !== 'none') return null; const c = parse(s.backgroundColor); if (!c) return null; if (c[3] === 1) return c; if (c[3] > 0) return null } return [255, 255, 255, 1] }
    const fixed = (e) => { for (; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true }
    const clipped = (e) => { for (e = e.parentElement; e && e !== document.body; e = e.parentElement) if (getComputedStyle(e).overflowX !== 'visible') return true }
    if (document.documentElement.scrollWidth - screen > 1) out.problems.push(`scrolls sideways by ${document.documentElement.scrollWidth - screen}px`)
    for (const e of document.querySelectorAll('body *')) {
      if (!e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || fixed(e) || e.closest('svg')) continue
      const box = e.getBoundingClientRect(), style = getComputedStyle(e), text = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())
      if (!box.width || !box.height) continue
      if ((box.right > screen + 1 || box.left < -1) && !clipped(e) && (text || /^(A|BUTTON|SUMMARY|INPUT)$/.test(e.tagName))) out.problems.push(`outside the screen: ${label(e)}`)
      if (text && style.display !== 'inline' && e.scrollWidth > e.clientWidth + 2) out.problems.push(`text wider than its box: ${label(e)}`)
      if (touch && /^(A|BUTTON|SUMMARY)$/.test(e.tagName) && box.height < 40 && !(style.display === 'inline' && e.parentElement.innerText.trim().length > e.innerText.trim().length + 3)) out.hints.push(`small touch target (${Math.round(box.height)}px): ${label(e)}`)
      if (text && parseFloat(style.fontSize) < 13) out.hints.push(`text smaller than 13px: ${label(e)}`)
      if (text) {
        const ink = parse(style.color), back = ground(e)
        if (ink && ink[3] === 1 && back) {
          const [a, b] = [lum(ink), lum(back)].sort((x, y) => y - x), ratio = (a + .05) / (b + .05), big = parseFloat(style.fontSize) >= 24
          if (ratio < (big ? 3 : 4.5)) out.hints.push(`low contrast ${ratio.toFixed(1)}: ${label(e)}`)
        }
      }
    }
    const main = [...document.querySelectorAll('header a, header button, main a, main button')].some((e) => { const b = e.getBoundingClientRect(), c = parse(getComputedStyle(e).backgroundColor); return e.checkVisibility() && b.top >= 0 && b.bottom <= innerHeight && b.height >= 40 && c && c[3] > .5 })
    if (!main) out.hints.push('no filled button in the first screen')
    return out
  }, [touch, width])
  seen.problems.forEach((p) => problems.add(`${at}: ${p}`))
  seen.hints.forEach((h) => hints.add(h))
  await page.screenshot({ path: join(opt.out, `full-${width}.png`), fullPage: true })
  await context.close()
}
for (let i = 0; i < SIZES.length; i += 5) await Promise.all(SIZES.slice(i, i + 5).map(measure))
const sheet = await browser.newPage({ viewport: { width: 1800, height: 900 } })
await sheet.setContent(`<body style="margin:20px;display:flex;flex-wrap:wrap;gap:20px;align-items:flex-start;background:#8b8f94;font:14px sans-serif;color:#fff">${shots.sort((a, b) => a.width - b.width).map((s) => `<div>${s.width}×${s.height}<img style="display:block;height:${s.width < s.height ? 480 : 300}px" src="data:image/jpeg;base64,${s.first.toString('base64')}"></div>`).join('')}`)
await sheet.screenshot({ path: join(opt.out, 'sizes.png'), fullPage: true })
await browser.close()
server?.close()
const report = { target, checked: new Date().toISOString(), routes: [...checked], problems: [...problems], hints: [...hints] }
writeFileSync(join(opt.out, 'check.json'), JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
process.exit(problems.size ? 1 : 0)
