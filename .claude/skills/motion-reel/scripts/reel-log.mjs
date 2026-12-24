import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const LOG = path.join(os.homedir(), '.claude', 'motion-reel', 'log.json');
const AXES = ['reference', 'palette', 'type', 'motion', 'transitions', 'camera', 'texture', 'structure'];
const WINDOW = 8;
const MAX_SHARED = 2;
const DEFAULT_TYPE = ['inter', 'montserrat', 'poppins', 'bebas neue', 'roboto', 'open sans', 'geist', 'geist mono', 'space grotesk'];

const readLog = () => (fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : []);
const readTreatment = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const list = (value) => (Array.isArray(value) ? value : [value]).filter(Boolean).map((v) => String(v).toLowerCase().trim());
const words = (value) => new Set(list(value).flatMap((v) => v.split(/[^a-z0-9]+/).filter((w) => w.length > 2)));

const overlap = (a, b) => {
  const inter = [...a].filter((x) => b.has(x)).length;
  const union = new Set([...a, ...b]).size;
  return union === 0 ? 0 : inter / union;
};

const rgb = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
};

const closePalettes = (a, b) => {
  const pa = list(a).filter((h) => /^#?[0-9a-f]{3,8}$/.test(h)).map(rgb);
  const pb = list(b).filter((h) => /^#?[0-9a-f]{3,8}$/.test(h)).map(rgb);
  if (!pa.length || !pb.length) return false;
  const near = pa.filter((x) => pb.some((y) => Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) < 48)).length;
  return near >= Math.ceil(Math.min(pa.length, pb.length) / 2);
};

const sameAxis = (axis, a, b) => {
  if (axis === 'palette') return closePalettes(a, b);
  if (axis === 'type') return list(a).some((family) => list(b).includes(family));
  return overlap(words(a), words(b)) >= 0.4;
};

const summary = (entry) => `${entry.date?.slice(0, 10) ?? '?'}  ${entry.title}\n  ${AXES.map((axis) => `${axis}: ${list(entry[axis]).join(', ')}`).join('\n  ')}`;

const check = (file, allowed) => {
  const treatment = readTreatment(file);
  const missing = ['title', ...AXES].filter((key) => !list(treatment[key]).length);
  if (missing.length) {
    console.log(`missing fields: ${missing.join(', ')}`);
    process.exit(1);
  }
  let failed = false;
  const defaults = list(treatment.type).filter((family) => DEFAULT_TYPE.includes(family) && !allowed.includes(family));
  if (defaults.length) {
    console.log(`default typeface without a brief requirement: ${defaults.join(', ')} (pass --allow-type "<family>" only when the brief or brand requires it)`);
    failed = true;
  }
  const brand = list(treatment.brand)[0];
  for (const entry of readLog().slice(-WINDOW)) {
    const axes = brand && brand === list(entry.brand)[0] ? AXES.filter((axis) => axis !== 'palette' && axis !== 'type') : AXES;
    const shared = axes.filter((axis) => sameAxis(axis, treatment[axis], entry[axis]));
    if (shared.length > MAX_SHARED) {
      console.log(`too close to "${entry.title}" (${entry.date?.slice(0, 10)}): shares ${shared.join(', ')}`);
      failed = true;
    }
  }
  console.log(failed ? 'check failed' : 'check passed');
  process.exit(failed ? 1 : 0);
};

const add = (file, output) => {
  const entries = readLog();
  entries.push({ date: new Date().toISOString(), output, ...readTreatment(file) });
  fs.mkdirSync(path.dirname(LOG), { recursive: true });
  fs.writeFileSync(LOG, JSON.stringify(entries, null, 2));
  console.log(`logged "${entries.at(-1).title}" (${entries.length} reels in ${LOG})`);
};

const [command, file, ...rest] = process.argv.slice(2);
const flag = (name) => rest.flatMap((arg, i) => (arg === name ? [rest[i + 1]] : [])).filter(Boolean);

if (command === 'recent') {
  const entries = readLog().slice(-WINDOW);
  console.log(entries.length ? entries.map(summary).join('\n\n') : 'no reels logged yet');
} else if (command === 'check' && file) {
  check(file, flag('--allow-type').map((t) => t.toLowerCase()));
} else if (command === 'add' && file) {
  add(file, flag('--output')[0] ?? null);
} else {
  console.log('usage: reel-log.mjs recent | check <treatment.json> [--allow-type <family>] | add <treatment.json> --output <file>');
  process.exit(2);
}
