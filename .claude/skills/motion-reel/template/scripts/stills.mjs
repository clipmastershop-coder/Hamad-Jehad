import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';

const cues = JSON.parse(fs.readFileSync(path.resolve('src/cues.json'), 'utf8'));
const [scaleArg, ...frameArgs] = process.argv.slice(2);
const scale = Number(scaleArg);

const auto = () => {
  const picks = cues.sections.flatMap((s) => [s.start + 2, Math.round((s.start + s.end) / 2)]);
  const strongest = [...cues.hits.strong].sort((a, b) => (cues.energy[b] ?? 0) - (cues.energy[a] ?? 0)).slice(0, 6);
  return [...picks, ...strongest.map((f) => f + 3), cues.frames - 2];
};

const expand = (arg) => {
  if (arg === 'auto') return auto();
  const [from, to, step] = arg.split(':').map(Number);
  return to === undefined ? [from] : Array.from({ length: Math.floor((to - from) / (step || 1)) + 1 }, (_, i) => from + i * (step || 1));
};

const frames = [...new Set(frameArgs.flatMap(expand))].filter((f) => f >= 0 && f < cues.frames).sort((a, b) => a - b);
if (!scale || !frames.length) {
  console.log('usage: node scripts/stills.mjs <scale> auto | <frame> | <from:to:step> ...');
  process.exit(2);
}

fs.rmSync(path.resolve('out/stills'), { recursive: true, force: true });
const gl = process.platform === 'win32' ? 'angle' : 'swangle';
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const browser = await openBrowser('chrome', { chromiumOptions: { gl } });
const composition = await selectComposition({ serveUrl, id: 'Reel', puppeteerInstance: browser });
for (const frame of frames) {
  await renderStill({ serveUrl, composition, frame, scale, output: path.resolve(`out/stills/f${String(frame).padStart(5, '0')}.png`), puppeteerInstance: browser, overwrite: true });
  process.stdout.write(`${frame} `);
}
await browser.close({ silent: true });
console.log(`\n${frames.length} stills in out/stills`);
