#!/usr/bin/env node
// Put a one-page site into a single HTML file the user can open on a phone.  bundle.mjs <site-dir> <out.html>
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'

const [site, out] = process.argv.slice(2)
if (!site || !out) { console.error('Usage: bundle.mjs <site-dir> <out.html>'); process.exit(2) }
const MIME = { '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.avif': 'image/avif', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm' }
const missing = []
const data = (path) => {
  const file = join(site, path)
  if (!MIME[extname(path)] || !existsSync(file)) { missing.push(path); return path }
  return `data:${MIME[extname(path)]};base64,${readFileSync(file, 'base64')}`
}
const text = (path) => readFileSync(join(site, path), 'utf8')
const html = readFileSync(join(site, 'index.html'), 'utf8')
  .replace(/<link rel="preload"[^>]*>\n?/g, '')
  .replace(/<link rel="stylesheet" href="(\/[^"]+)">/g, (_, p) => `<style>${text(p).replace(/url\("?(\/[^)"]+)"?\)/g, (_, u) => `url(${data(u)})`)}</style>`)
  .replace(/<script src="(\/[^"]+)"[^>]*><\/script>/g, (_, p) => `<script>${text(p).replaceAll('</script', '<\\/script')}</script>`)
  .replace(/(src|href|poster)="(\/[^"#?]+\.\w+)"/g, (_, a, p) => `${a}="${data(p)}"`)
writeFileSync(out, html)
console.log(`${out} ${Math.round(html.length / 1024)} KB`)
if (missing.length) { console.error('Not included:', [...new Set(missing)].join(', ')); process.exit(1) }
