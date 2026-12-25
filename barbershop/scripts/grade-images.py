"""One grade for every photo: warm blacks, calm colour, tinted monochrome.
Usage: python3 scripts/grade-images.py <folder with originals named <unsplash-number>.jpg>"""
import sys, json, numpy as np
from pathlib import Path
from PIL import Image

SRC = Path(sys.argv[1]); OUT = Path(__file__).parent.parent / "public/images"
# name: (source, crop box as fractions or None, saturation, exposure)
P = {
 "hero-shave": ("1596728325488", None, .92, 1.0),
 "visit-talk": ("1622286342621", (.12,0,.88,1), .5, .72),
 "visit-cut": ("1520338661084", (.1,0,.85,1), .8, 1.12),
 "visit-shave": ("1532710093739", (.15,0,.95,1), 0, .85),
 "visit-mirror": ("1599011176306", (0,.12,1,.95), .7, .72),
 "craft-shears": ("1517832606299", (0,.12,1,1), 0, 1.0),
 "room-wide": ("1585747860715", None, .8, .85),
 "room-row": ("1536520002442", None, .75, .8),
 "room-tools": ("1587909209111", (0,.14,1,1), .75, .7),
 "room-chair": ("1512690459411", None, .85, .95),
 "gallery-parlour": ("1592647420148", None, .9, 1.25),
 "gallery-recline": ("1503951914875", (0,0,.78,1), .8, 1.25),
 "gallery-comb": ("1533245270348", None, .55, .75),
 "gallery-clipper": ("1635273051839", None, .7, .8),
 "gallery-profile": ("1578390432942", None, 0, .7),
 "gallery-texture": ("1567894340315", None, .6, .72),
 "gallery-beard": ("1630827020718", None, .25, .72),
 "gallery-line": ("1599351431202", None, .6, .72),
}
meta = {}
for name,(src,box,sat,exp) in P.items():
    im = Image.open(SRC/f"{src}.jpg").convert("RGB")
    if box:
        w,h = im.size; im = im.crop((int(box[0]*w),int(box[1]*h),int(box[2]*w),int(box[3]*h)))
    a = np.asarray(im, np.float32)/255
    if name == "gallery-parlour":   # red leather -> cognac, so it sits in the palette
        r,g,b = a[...,0],a[...,1],a[...,2]
        m = np.clip((r-1.9*np.maximum(g,b))*6,0,1)[...,None]
        l = (.5*r+.35*g+.15*b)[...,None]
        a = a*(1-m) + m*np.concatenate([l*1.25,l*.72,l*.38],-1)
    l = (a@np.array([.3,.59,.11],np.float32))[...,None]
    a = l+(a-l)*sat
    a = np.clip(a*exp,0,1)
    a = a**np.array([1.02,1.06,1.16],np.float32)          # warm split
    a = a*np.array([1.0,.965,.90],np.float32)
    black = np.array([14,12,10],np.float32)/255
    a = black+(1-black)*a                                 # blacks land on the page colour
    im = Image.fromarray((np.clip(a,0,1)*255).astype("uint8"))
    w,h = im.size
    for tw in ((720,1200,1800,2400) if name in("hero-shave","room-wide") else (480,800,1280)):
        im.resize((tw,round(h*tw/w)),Image.LANCZOS).save(OUT/f"{name}-{tw}.webp",quality=74,method=6)
    meta[name]={"w":w,"h":h}
print(json.dumps(meta))
