// Share of differing pixels between two PNGs, through ImageMagick `compare`.
// Anything that cannot be compared is an error, never a pass.
import { spawnSync } from 'node:child_process';
const size = (f) => (spawnSync('identify', ['-format', '%w %h', f], { encoding: 'utf8' }).stdout || '').trim();

export function pixelDiff(got, ref, out) {
  const a = size(got), b = size(ref);
  if (!a || !b) return { ratio: 1, error: `cannot read ${a ? ref : got}` };
  if (a !== b) return { ratio: 1, error: `size differs: build ${a}, reference ${b}` };
  const run = spawnSync('compare', ['-metric', 'AE', '-fuzz', '4%', got, ref, out], { encoding: 'utf8' });
  const count = parseFloat((run.stderr || '').trim()); // large counts arrive as 1.296e+06
  if (run.error || run.status > 1 || !Number.isFinite(count)) return { ratio: 1, error: `compare failed: ${(run.stderr || run.error || '').toString().trim().slice(0, 120)}` };
  const [w, h] = a.split(' ').map(Number);
  return { ratio: count / (w * h), error: null };
}
