#!/usr/bin/env node
// Check a preview on phone and desktop: every internal route, images, links, overflow, notice, noindex.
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

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.txt': 'text/plain' }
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

const problems = new Set(), checked = new Set()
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
    const seen = await page.evaluate(async () => {
      for (const i of document.images) i.loading = 'eager'
      await Promise.all([...document.images].map((i) => i.decode().catch(() => {})))
      return {
        text: document.body.innerText,
        robots: document.querySelector('meta[name=robots]')?.content || '',
        notice: !!document.querySelector('[role=note]')?.innerText.match(/unofficial|inofficiell|inoffiziell|غير رسمي/i),
        overflow: document.documentElement.scrollWidth - innerWidth,
        broken: [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src),
        links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
      }
    })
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
await browser.close()
server?.close()
const report = { target, checked: new Date().toISOString(), routes: [...checked], problems: [...problems] }
writeFileSync(join(opt.out, 'check.json'), JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
process.exit(problems.size ? 1 : 0)
