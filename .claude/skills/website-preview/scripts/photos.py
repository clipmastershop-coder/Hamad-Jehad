#!/usr/bin/env python3
"""Find real, freely licensed photos on Burst and prepare them for the site.

photos.py search "florist" --out DIR     writes DIR/sheet.jpg (numbered) and DIR/list.txt
photos.py get SLUG FILE.webp [--width 1800] [--ratio 4:5] [--focus 0.5,0.3]
One request at a time. If the site refuses, stop and try later or use another source; do not work around it.
"""
import argparse, io, os, re, sys, time, urllib.error, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageOps

SITE, CDN = 'https://www.shopify.com/stock-photos/photos/', 'https://burst.shopifycdn.com/photos/'

def fetch(url):
    try:
        return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read()
    except urllib.error.HTTPError as e:
        sys.exit(f'{e.code} from {url}: ' + ('too many requests, wait some minutes before trying again' if e.code == 429 else 'refused or missing'))

def picture(slug, width):
    return ImageOps.exif_transpose(Image.open(io.BytesIO(fetch(f'{CDN}{slug}.jpg?width={width}&format=pjpg')))).convert('RGB')

def search(query, out):
    os.makedirs(out, exist_ok=True)
    page = fetch(SITE + 'search?q=' + urllib.parse.quote(query)).decode()
    slugs = list(dict.fromkeys(re.findall(r'burst\.shopifycdn\.com/photos/([a-z0-9-]+)', page)))[:30]
    if not slugs: sys.exit('No photos found; try a simpler word.')
    sheet = Image.new('RGB', (6 * 260, -(-len(slugs) // 6) * 220), 'white')
    for i, s in enumerate(slugs):
        im = picture(s, 400); im.thumbnail((252, 194))
        x, y = i % 6 * 260, i // 6 * 220
        sheet.paste(im, (x, y + 18)); ImageDraw.Draw(sheet).text((x + 2, y + 3), f'{i} {s[:38]}', fill='black')
        time.sleep(.05)
    sheet.save(out + '/sheet.jpg')
    open(out + '/list.txt', 'w').write('\n'.join(f'{i} {s}' for i, s in enumerate(slugs)))
    print(out + '/sheet.jpg', len(slugs))

def get(slug, file, width, ratio, focus):
    page = fetch(SITE + slug).decode()
    licence = re.search(r'licenses/([a-z0-9-]+)', page)
    author = re.search(r'Photo by:?\s*(?:<[^>]+>\s*)*([^<]+)', page)
    im = picture(slug, max(width, 1200) if not ratio else 2400)
    if ratio:
        w, h = map(int, ratio.split(':'))
        im = ImageOps.fit(im, (width, round(width * h / w)), Image.LANCZOS, centering=tuple(map(float, focus.split(','))))
    elif im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(file, quality=80, method=6)
    print(file, im.size, os.path.getsize(file) // 1024, 'KB | licence:', licence[1] if licence else 'NOT FOUND, read the page', '| by:', author[1].strip() if author else 'see page', '|', SITE + slug)

a = argparse.ArgumentParser(); s = a.add_subparsers(dest='cmd', required=True)
p = s.add_parser('search'); p.add_argument('query'); p.add_argument('--out', required=True)
p = s.add_parser('get'); p.add_argument('slug'); p.add_argument('file'); p.add_argument('--width', type=int, default=1800); p.add_argument('--ratio'); p.add_argument('--focus', default='0.5,0.5')
o = a.parse_args()
search(o.query, o.out) if o.cmd == 'search' else get(o.slug, o.file, o.width, o.ratio, o.focus)
