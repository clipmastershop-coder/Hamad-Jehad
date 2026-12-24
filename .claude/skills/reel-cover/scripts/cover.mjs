#!/usr/bin/env node
// cover.mjs sheet video --out sheet.png
// cover.mjs make video|image [--at s] --big "كلمة" [--small "سطر"] [--color white|red|blue] [--pos top|bottom] [--focus 50] --out cover.png
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [cmd, src, ...r] = process.argv.slice(2), o = { at: '1', color: 'white', pos: 'bottom', focus: '50', small: '' };
for (let i = 0; i < r.length; i += 2) o[r[i].replace(/^--/, '')] = r[i + 1];
const die = m => { console.error(m); process.exit(1); };
if (!['sheet', 'make'].includes(cmd) || !src || !o.out) die('usage: cover.mjs sheet|make <file> --out x.png (see SKILL.md)');
if (!fs.existsSync(src)) die(`not found: ${src}`);
const ff = a => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: ['ignore', 'pipe', 'inherit'] });
const image = /\.(png|jpe?g|webp)$/i.test(src);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cover-'));
process.on('exit', () => fs.rmSync(tmp, { recursive: true, force: true }));
const uri = (f, m) => `data:${m};base64,${fs.readFileSync(f).toString('base64')}`;
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); }
catch { ({ chromium } = createRequire(execFileSync('npm', ['root', '-g']).toString().trim() + '/x.js')('playwright')); }
const shot = async (html, w, h, out) => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  const info = await p.evaluate(() => window.fit?.()); await p.screenshot({ path: out }); await b.close(); return info;
};
if (cmd === 'sheet') {
  if (image) die('sheet needs a video');
  const d = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]);
  const cells = [...Array(12)].map((_, i) => {
    const t = (d * (i + .5) / 12).toFixed(2), f = `${tmp}/${i}.jpg`;
    ff(['-ss', t, '-i', src, '-frames:v', '1', '-vf', 'scale=270:480:force_original_aspect_ratio=decrease', f]);
    return `<div><img src="${uri(f, 'image/jpeg')}"><b>${t}</b></div>`;
  });
  await shot(`<style>body{margin:0;background:#111;color:#fff;font:22px sans-serif;display:grid;grid-template-columns:repeat(6,280px)}div{height:520px;text-align:center}img{display:block;margin:auto;height:480px;width:270px;object-fit:contain}</style>${cells.join('')}`, 1680, 1040, o.out);
  console.log(o.out);
} else {
  if (!o.big) die('--big is required');
  const fill = { white: '#fff 45%,#c9cbd3 92%', red: '#ff6a60 20%,#e01820 80%', blue: '#fff 30%,#7fabff 88%' }[o.color] ?? die('--color white|red|blue');
  if (!['top', 'bottom'].includes(o.pos)) die('--pos top|bottom');
  const frame = `${tmp}/f.png`;
  ff([...(image ? [] : ['-ss', o.at]), '-i', src, '-frames:v', '1', frame]);
  if (!fs.existsSync(frame)) die(`no frame at ${o.at} s`);
  const fonts = path.join(path.dirname(new URL(import.meta.url).pathname), '../fonts');
  const face = ['arabic', 'latin'].flatMap(s => [300, 700].map(w => `@font-face{font-family:Alexandria;font-weight:${w};src:url(${uri(`${fonts}/alexandria-${s}-${w}-normal.woff2`, 'font/woff2')});${s === 'arabic' ? 'unicode-range:U+0600-06FF,U+0750-077F,U+FB50-FDFF,U+FE70-FEFC' : ''}}`)).join('');
  const top = o.pos === 'top';
  // central 4:5 area is y 285-1635
  const html = `<style>${face}*{box-sizing:border-box}body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#0b0c10;font-family:Alexandria}
img{position:absolute;width:100%;height:100%;object-fit:cover;object-position:${+o.focus}% 50%}
i{position:absolute;inset:0;background:linear-gradient(${top ? 'to bottom' : 'to top'},rgba(8,9,13,.92) 0%,rgba(8,9,13,.78) 32%,rgba(8,9,13,0) 58%)}
#t{position:absolute;left:0;right:0;${top ? 'top:300px' : 'bottom:300px'};text-align:center;color:#fff}
#s{font-weight:300;font-size:64px;line-height:1.5;white-space:nowrap}#s span,#b span{display:inline-block}
#b{font-weight:700;line-height:1.5;white-space:nowrap;margin:-10px 0}#b span{padding:.35em 40px .2em;margin:-.35em 0 -.2em;background:linear-gradient(180deg,${fill});-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 6px 22px rgba(0,0,0,.55))}</style>
<img src="${uri(frame, 'image/png')}"><i></i><div id="t"><div id="s" dir="rtl"><span>${esc(o.small)}</span></div><div id="b" dir="rtl"><span>${esc(o.big)}</span></div></div>
<script>window.fit=()=>{const f=(id,max,min,w)=>{const e=document.getElementById(id),s=e.firstChild;let z=max;do e.style.fontSize=z+'px';while(s.offsetWidth>w&&(z-=4)>min);return z};
const t=document.getElementById('t');const a=f('s',68,40,940),b=f('b',300,110,1040);const q=t.getBoundingClientRect();return{small:a,big:b,top:Math.round(q.top),bottom:Math.round(q.bottom)}}</script>`;
  const info = await shot(html, 1080, 1920, o.out), grid = o.out.replace(/\.png$/i, '') + '.grid.png';
  ff(['-i', o.out, '-vf', 'crop=1080:1440:0:240,scale=270:-1:flags=lanczos', grid]);
  if (info.big <= 114) console.log('WARN the big line is long; use fewer letters');
  console.log(`${o.out}\n${grid}\ntext y ${info.top}-${info.bottom}, big ${info.big}px`);
}
