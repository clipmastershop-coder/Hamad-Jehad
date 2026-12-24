#!/usr/bin/env node
// Compare Google Fonts beside a logo, or save one as local woff2.
// fonts.mjs compare "Sample ÅÄÖ" "Grenze:700" "Bevan" ... --out sheet.png [--logo logo.png] [--bg "#111"] [--ink "#eee"]
// fonts.mjs get "Grenze:700" display site/fonts [--subset latin,arabic]      weight may be a range: "Sofia Sans:400..700"
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { extname, join } from 'node:path'
import { parseArgs } from 'node:util'

const { values: o, positionals: [cmd, ...rest] } = parseArgs({ allowPositionals: true, options: {
  out: { type: 'string' }, logo: { type: 'string' }, subset: { type: 'string', default: 'latin' }, bg: { type: 'string', default: '#fff' }, ink: { type: 'string', default: '#111' } } })
const split = (f) => { const [name, weight = '400'] = f.split(':'); return { name, weight } }
const url = ({ name, weight }) => `https://fonts.googleapis.com/css2?family=${name.replaceAll(' ', '+')}:wght@${weight}&display=swap`

if (cmd === 'compare' && o.out) {
  const [text, ...fonts] = rest, esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
  const logo = o.logo ? `<img src="data:image/${extname(o.logo).slice(1)};base64,${readFileSync(o.logo, 'base64')}" style="max-width:420px;display:block;margin-bottom:20px">` : ''
  const rows = fonts.map(split).map((f) => `<link rel="stylesheet" href="${url(f)}"><p style="font:${f.weight.split('..').pop()} 54px/1.25 '${f.name}',monospace">${esc(text)} <small style="font:14px sans-serif">${f.name} ${f.weight}</small></p>`).join('')
  const { chromium } = createRequire(import.meta.url)('playwright')
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1200, height: 600 } })
  for (const f of fonts.map(split)) if (!(await fetch(url(f))).ok) console.log('not available, shown in monospace:', f.name, f.weight)
  await page.setContent(`<body style="margin:24px;background:${o.bg};color:${o.ink}"><style>p{margin:6px 0}</style>${logo}${rows}`, { waitUntil: 'networkidle', timeout: 40000 })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: o.out, fullPage: true })
  await browser.close()
  console.log(o.out)
} else if (cmd === 'get' && rest.length === 3) {
  const [font, as, dir] = rest, f = split(font)
  const css = await (await fetch(url(f), { headers: { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/140 Safari/537.36' } })).text()
  mkdirSync(dir, { recursive: true })
  for (const sub of o.subset.split(',')) {
    const block = css.split('/* ').find((b) => b.startsWith(sub + ' */'))
    if (!block) { console.error(`${f.name} ${f.weight} has no "${sub}" subset. It has: ${[...css.matchAll(/\/\* ([\w-]+) \*\//g)].map((m) => m[1]).join(', ') || 'nothing (check the name and weight)'}`); process.exitCode = 1; continue }
    const file = `${as}-${sub}.woff2`
    writeFileSync(join(dir, file), Buffer.from(await (await fetch(block.match(/https[^)]+/)[0])).arrayBuffer()))
    console.log(`@font-face{font-family:${as};src:url(/fonts/${file}) format("woff2");font-weight:${f.weight.replace('..', ' ')};font-display:swap;unicode-range:${block.match(/unicode-range: ([^;]+)/)[1]}}`)
  }
} else { console.error('See the usage lines at the top of this file.'); process.exit(2) }
