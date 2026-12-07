const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = __dirname; const types = { '.js': 'text/javascript', '.html': 'text/html', '.png': 'image/png', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8765);
(async () => {
  const [outDir, mode, arg] = process.argv.slice(2); fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => console.log('page:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/index.html'); await p.evaluate(() => window.ready);
  const times = mode === 'times' ? arg.split(',').map(Number) : null;
  const frames = times ? times.map((t, i) => [t, `p_${t}.jpg`]) : Array.from({ length: +arg }, (_, i) => [i / 30, `f${String(i).padStart(5, '0')}.jpg`]);
  const t0 = Date.now();
  for (const [t, name] of frames) {
    const url = await p.evaluate(t => window.renderAt(t), t);
    fs.writeFileSync(path.join(outDir, name), Buffer.from(url.split(',')[1], 'base64'));
    if (!times && name.endsWith('00.jpg') && +name.slice(1, 6) % 100 === 0) console.log(name, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  await b.close(); srv.close();
})();
