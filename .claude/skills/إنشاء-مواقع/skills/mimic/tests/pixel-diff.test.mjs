import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pixelDiff } from '../scripts/lib/pixel-diff.mjs';

const d = mkdtempSync(join(tmpdir(), 'mimic-')), f = (n) => join(d, n);
const make = (n, size, c) => { spawnSync('convert', ['-size', size, `xc:${c}`, f(n)]); return f(n); };
const white = make('w.png', '1440x900', 'white'), black = make('b.png', '1440x900', 'black'), short = make('s.png', '1440x500', 'white');

test('identical images: 0', () => assert.equal(pixelDiff(white, white, f('d.png')).ratio, 0));
test('opposite images: 1, not a pass', () => assert.equal(pixelDiff(white, black, f('d.png')).ratio, 1));
test('different size is an error', () => assert.match(pixelDiff(white, short, f('d.png')).error, /size differs/));
test('missing reference is an error', () => assert.match(pixelDiff(white, f('none.png'), f('d.png')).error, /cannot read/));
