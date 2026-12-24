#!/usr/bin/env python3
"""Read a brand from its logo or photos: main colours, and optionally a transparent logo.

identity.py palette IMAGE [IMAGE ...]
identity.py cutout LOGO --out logo.webp [--width 720]   (logo on one flat background colour)
"""
import argparse
from PIL import Image, ImageChops, ImageFilter

hexa = lambda c: '#%02X%02X%02X' % tuple(c[:3])

def luminance(c):
    v = [x / 255 for x in c[:3]]
    v = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v]
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]

def palette(path):
    im = Image.open(path).convert('RGB')
    im.thumbnail((400, 400))
    total = im.width * im.height
    def show(pixels, share):
        kept = []
        strip = Image.new('RGB', (len(pixels), 1)); strip.putdata(pixels)
        q = strip.quantize(16, method=Image.Quantize.MEDIANCUT); p = q.getpalette()
        for n, i in sorted(q.getcolors(), reverse=True):
            c = p[i * 3:i * 3 + 3]
            near = next((k for k in kept if sum((x - y) ** 2 for x, y in zip(k[0], c)) < 2500), None)
            if near: near[1] += n
            else: kept.append([c, n])
        for c, n in kept[:7]:
            if n / total < share: continue
            white = 1.05 / (luminance(c) + .05)
            print(f'  {hexa(c)}  {n / total:6.2%}  contrast with white {white:.1f}, with black {21 / white:.1f}')
    data = [im.getpixel((x, y)) for y in range(im.height) for x in range(im.width)]
    print(path + '\n main colours'); show(data, .01)
    # Accents cover little of a logo, so they are looked for separately
    vivid = [c for c in data if max(c) > 80 and (max(c) - min(c)) / max(c) > .45]
    print(' vivid colours' + ('' if len(vivid) / total > .001 else ': none'))
    if len(vivid) / total > .001: show(vivid, .0008)

def cutout(path, out, width):
    im = Image.open(path)
    if im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getextrema()[3][0] < 250:
        im = im.convert('RGBA')
    else:
        im = im.convert('RGB')
        w, h = im.size
        corners = [im.getpixel(p) for p in ((2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3))]
        bg = tuple(sorted(c[i] for c in corners)[1] for i in range(3))
        if max(abs(c[i] - bg[i]) for c in corners for i in range(3)) > 24:
            raise SystemExit('Background is not one flat colour: ask for the original logo file, or show the logo on its own background.')
        scale = max(1, round(width * 2 / w))
        if scale > 1: im = im.resize((w * scale, h * scale), Image.LANCZOS).filter(ImageFilter.GaussianBlur(scale * .35))
        r, g, b = ImageChops.difference(im, Image.new('RGB', im.size, bg)).split()
        def ramp(v):
            x = min(1, max(0, (v - 28) / 90))
            return round(255 * x * x * (3 - 2 * x))
        im.putalpha(ImageChops.lighter(ImageChops.lighter(r, g), b).point(ramp))
        print('background', hexa(bg))
    im = im.crop(im.getchannel('A').getbbox())
    im.thumbnail((width, width * 2), Image.LANCZOS)
    im.save(out, quality=90)
    print(out, im.size, '- look at it on the real background; use it no larger than it stays sharp')

a = argparse.ArgumentParser()
s = a.add_subparsers(dest='cmd', required=True)
p = s.add_parser('palette'); p.add_argument('images', nargs='+')
p = s.add_parser('cutout'); p.add_argument('logo'); p.add_argument('--out', required=True); p.add_argument('--width', type=int, default=720)
o = a.parse_args()
if o.cmd == 'palette': [palette(i) for i in o.images]
else: cutout(o.logo, o.out, o.width)
