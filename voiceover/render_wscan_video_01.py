import sys, math, subprocess, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import qrcode

SHEET, AUDIO, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
W, H, FPS, DUR = 1080, 1920, 30, 45.0
NAVY = (14, 25, 31); NAVY2 = (22, 40, 52); TURQ = (88, 207, 204)
WHITE = (241, 245, 247); GRAY = (93, 102, 107); YEL = (255, 207, 80)
FB = '/tmp/claude-0/s/998059493088/scratchpad/fonts/ReadexPro-700.ttf'; FL = '/tmp/claude-0/s/998059493088/scratchpad/fonts/ReadexPro-300.ttf'
FS = '/tmp/claude-0/s/998059493088/scratchpad/fonts/ReadexPro-600.ttf'
def font(p, s): return ImageFont.truetype(p, s)
F_TITLE = font(FB, 92); F_MED = font(FS, 46); F_SM = font(FS, 34); F_XS = font(FS, 28); F_SIGN = font(FB, 64)

im = Image.open(SHEET).convert('RGB')
C = {'owner': (95, 10, 335, 605), 'emp': (360, 40, 565, 605), 'cust': (565, 10, 795, 605),
     'fem': (815, 40, 1015, 605), 'h_owner_up': (0, 660, 265, 1024), 'h_owner_pt': (265, 660, 505, 1024),
     'h_emp': (505, 660, 725, 1024), 'h_cust': (985, 660, 1240, 1024), 'logo': (1325, 45, 1505, 280)}
CROP = {k: im.crop(b) for k, b in C.items()}

def card(key, h, radius=36, border=TURQ):
    src = CROP[key]; w = int(src.width * h / src.height)
    img = src.resize((w, h), Image.LANCZOS).convert('RGBA')
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), radius, fill=255)
    img.putalpha(m)
    out = Image.new('RGBA', (w + 12, h + 12), (0, 0, 0, 0))
    ImageDraw.Draw(out).rounded_rectangle((0, 0, w + 11, h + 11), radius + 6, fill=border + (255,))
    out.alpha_composite(img, (6, 6)); return out
CARDS = {}
def getcard(key, h):
    if (key, h) not in CARDS: CARDS[(key, h)] = card(key, h)
    return CARDS[(key, h)]

qr = qrcode.QRCode(border=1, box_size=10); qr.add_data('https://wscan.app/clip-and-cut'); qr.make()
QR = qr.make_image(fill_color=NAVY, back_color='white').convert('RGBA')

def ease(t): t = max(0, min(1, t)); return t * t * (3 - 2 * t)
def seg(t, a, b): return ease((t - a) / (b - a)) if b > a else 1.0
def paste(base, img, x, y, alpha=1.0, scale=1.0):
    if scale != 1.0: img = img.resize((max(1, int(img.width * scale)), max(1, int(img.height * scale))), Image.LANCZOS)
    if alpha < 1.0:
        img = img.copy(); a = img.getchannel('A').point(lambda v: int(v * alpha)); img.putalpha(a)
    base.alpha_composite(img, (int(x - img.width / 2), int(y - img.height / 2)))

def text_c(d, y, s, f, fill, alpha=1.0):
    fill = fill + (int(255 * alpha),)
    tw = d.textlength(s, font=f); d.text(((W - tw) / 2, y), s, font=f, fill=fill)

def caption(base, s, t, color=WHITE, y=1600):
    # pill caption that rises in
    a = seg(t, 0, 0.35); d = ImageDraw.Draw(base)
    sz = 92
    while ImageDraw.Draw(base).textlength(s, font=font(FB, sz)) > W - 180: sz -= 2
    f = font(FB, sz); tw = d.textlength(s, font=f); pad = 44; hh = f.size + 50
    yy = y + 40 * (1 - a)
    ov = Image.new('RGBA', base.size, (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
    od.rounded_rectangle(((W - tw) / 2 - pad, yy, (W + tw) / 2 + pad, yy + hh), 34, fill=NAVY + (int(230 * a),), outline=TURQ + (int(255 * a),), width=4)
    od.text(((W - tw) / 2, yy + 18), s, font=f, fill=color + (int(255 * a),))
    base.alpha_composite(ov)

BG = None
def bg_night(base, t):
    global BG
    if BG is not None:
        base.alpha_composite(BG); return
    BG = Image.new('RGBA', (W, H)); base0 = base; base = BG
    d = ImageDraw.Draw(base)
    for i in range(0, H, 8):
        k = i / H; c = tuple(int(NAVY[j] * (1 - k) + NAVY2[j] * k) for j in range(3)); d.rectangle((0, i, W, i + 8), fill=c)
    random.seed(3)
    for _ in range(40):
        x, y = random.randint(0, W), random.randint(0, 500); r = random.choice([2, 3])
        d.ellipse((x - r, y - r, x + r, y + r), fill=(200, 220, 230, 160))
    base0.alpha_composite(BG)

def storefront(base, x0, x1, y0, y1, name, lit, glow):
    d = ImageDraw.Draw(base)
    d.rectangle((x0, y0, x1, y1), fill=(30, 52, 66))
    d.rectangle((x0 + 30, y0 + 150, x1 - 30, y1 - 20), fill=lit)
    d.rectangle((x0 + 10, y0 + 20, x1 - 10, y0 + 120), fill=NAVY, outline=glow, width=5)
    tw = d.textlength(name, font=F_SM); d.text(((x0 + x1 - tw) / 2, y0 + 48), name, font=F_SM, fill=glow)

def phone(w=520, h=1040):
    p = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(p)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 70, fill=(20, 20, 24))
    d.rounded_rectangle((18, 18, w - 19, h - 19), 56, fill=WHITE)
    d.rounded_rectangle((w / 2 - 70, 34, w / 2 + 70, 66), 16, fill=(20, 20, 24))
    return p

ICON = CROP['logo'].crop((8, 8, 172, 168)).convert('RGBA')
_m = Image.new('L', ICON.size, 0); ImageDraw.Draw(_m).rounded_rectangle((0, 0, ICON.width - 1, ICON.height - 1), 34, fill=255); ICON.putalpha(_m)
def wordmark(h, dark=True):
    f = font(FL, h); sp = int(h * 0.12)
    cols = [TURQ] + [WHITE if dark else NAVY] * 4
    ws = [ImageDraw.Draw(Image.new('L', (1, 1))).textlength(c, font=f) for c in 'WSCAN']
    img = Image.new('RGBA', (int(sum(ws) + sp * 4 + 10), int(h * 1.3)), (0, 0, 0, 0)); d = ImageDraw.Draw(img); x = 0
    for c, col, w in zip('WSCAN', cols, ws):
        d.text((x, 0), c, font=f, fill=col); x += w + sp
    return img
def logo(h, dark=True):
    ic = ICON.resize((h, int(h * 168 / 180)), Image.LANCZOS); wm = wordmark(int(h * 0.62), dark)
    img = Image.new('RGBA', (ic.width + int(h * 0.3) + wm.width, ic.height), (0, 0, 0, 0))
    img.alpha_composite(ic, (0, 0)); img.alpha_composite(wm, (ic.width + int(h * 0.3), int((ic.height - wm.height) / 2 + h * 0.05)))
    return img

def loyalty_card(w, stamps=3):
    h = int(w * 0.66); c = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.rounded_rectangle((0, 0, w - 1, h - 1), 30, fill=NAVY)
    s_ = w / 440
    ic = ICON.resize((int(56 * s_), int(52 * s_))); c.alpha_composite(ic, (int(24 * s_), int(22 * s_)))
    d.text((int(94 * s_), int(22 * s_)), 'CLIP & CUT', font=font(FB, int(30 * s_)), fill=WHITE)
    d.text((int(94 * s_), int(56 * s_)), 'LOYALTY CARD', font=font(FS, int(18 * s_)), fill=TURQ)
    r = int(w / 18); gx = (w - 48 * s_) / 5; top = 108 * s_
    for i in range(10):
        cx = 24 * s_ + gx * (i % 5) + gx / 2; cy = top + r + (i // 5) * (r * 2 + 14 * s_)
        if i < stamps: d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=TURQ)
        else: d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=TURQ, width=max(2, int(4 * s_)))
    y = h - 34 * s_
    d.rounded_rectangle((24 * s_, y, w - 24 * s_, y + 14 * s_), 7, fill=(40, 60, 72))
    d.rounded_rectangle((24 * s_, y, 24 * s_ + (w - 48 * s_) * stamps / 10, y + 14 * s_), 7, fill=YEL)
    return c

# Scene boundaries aligned to the Eva voiceover word timings
# Eva sentences (start, end) in the source take, re-placed with even pauses so speech spans 0.3s-44.2s
SEG = [(0.0, 3.69), (4.156, 6.536), (7.001, 10.786), (11.25, 14.419), (14.826, 21.571),
       (22.036, 26.691), (27.028, 32.159), (32.624, 37.813), (38.103, 42.678)]
_g = (44.2 - 0.3 - sum(e - a for a, e in SEG)) / 8
P = [0.3]
for a, e in SEG[:-1]: P.append(P[-1] + (e - a) + _g)
S = [0.0] + [p - 0.2 for p in P[1:]] + [45.0]

def scene1(b, t, T):
    bg_night(b, t); d = ImageDraw.Draw(b)
    d.rectangle((0, 1180, W, H), fill=(18, 30, 38))
    storefront(b, 40, 520, 520, 1180, 'CLIP & CUT', (40, 70, 86), TURQ)
    storefront(b, 560, 1040, 520, 1180, 'NEXT DOOR', (255, 214, 140), YEL)
    paste(b, getcard('owner', 560), 280, 920 - 20 * seg(t, 0, T), 1.0, 1.0 + 0.04 * seg(t, 0, T))
    fx = 1200 - 400 * seg(t, 0.2, T - 0.3)
    paste(b, getcard('fem', 440), fx, 960, seg(t, 0.1, 0.8))
    text_c(d, 220, 'Why do customers', F_MED, WHITE, seg(t, 0.3, 1))
    text_c(d, 290, 'choose the shop next door?', F_MED, WHITE, seg(t, 0.5, 1.2))
    caption(b, 'LOSING CUSTOMERS?', t)

def scene2(b, t, T):
    bg_night(b, t); d = ImageDraw.Draw(b)
    d.rounded_rectangle((90, 200, 990, 330), 30, fill=NAVY, outline=TURQ, width=6)
    tw = d.textlength('CLIP & CUT', font=F_SIGN); d.text(((W - tw) / 2, 225), 'CLIP & CUT', font=F_SIGN, fill=TURQ)
    # empty waiting chair
    cx, cy = 760, 1170
    d.rounded_rectangle((cx - 120, cy - 220, cx + 120, cy - 20), 30, fill=(60, 80, 92))
    d.rounded_rectangle((cx - 150, cy - 30, cx + 150, cy + 40), 20, fill=(70, 92, 104))
    d.rectangle((cx - 120, cy + 40, cx - 100, cy + 170), fill=(50, 66, 76)); d.rectangle((cx + 100, cy + 40, cx + 120, cy + 170), fill=(50, 66, 76))
    text_c(d, 1380, 'empty chair', F_SM, GRAY, seg(t, 0.5, 1))
    paste(b, getcard('owner', 760), 330 + 30 * seg(t, 0, T), 950, seg(t, 0, 0.5))
    caption(b, 'THEY NEVER CAME BACK', t)

def scene3(b, t, T):
    bg_night(b, t); d = ImageDraw.Draw(b)
    paste(b, getcard('h_owner_pt', 620), 300, 640, seg(t, 0, 0.5))
    paste(b, getcard('h_emp', 620), 780, 900, seg(t, 0.6, 1.2))
    # QR stand
    a = seg(t, 1.6, 2.4)
    st = Image.new('RGBA', (360, 470), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
    sd.rounded_rectangle((0, 0, 359, 400), 30, fill=WHITE, outline=TURQ, width=8)
    st.alpha_composite(QR.resize((280, 280)), (40, 30))
    sd.text((70, 330), 'SCAN ME', font=F_SM, fill=NAVY); sd.rectangle((150, 400, 210, 470), fill=TURQ)
    paste(b, st, 330, 1220, a, 0.8 + 0.2 * a)
    caption(b, 'A SIMPLE SOLUTION', t)

def scene4(b, t, T):
    bg_night(b, t); d = ImageDraw.Draw(b)
    p = phone(); pd = ImageDraw.Draw(p)
    flip = seg(t, 2.1, 2.7)
    if flip < 0.5:
        p.alpha_composite(QR.resize((420, 420)), (50, 260))
        sy = 260 + 420 * ((t * 1.4) % 1)
        pd.rectangle((50, sy, 470, sy + 8), fill=TURQ + (220,))
        pd.text((120, 740), 'Scanning...', font=F_MED, fill=NAVY)
    else:
        p.alpha_composite(loyalty_card(440, 0), (40, 300))
        pd.text((90, 620), 'Card ready!', font=F_MED, fill=NAVY)
    paste(b, p, W / 2 + 100, 850, 1.0, 0.95 + 0.05 * seg(t, 0, T))
    paste(b, getcard('cust', 620), 210, 1080, seg(t, 0, 0.4))
    text_c(d, 220, 'No app download.', F_MED, WHITE, seg(t, 0.2, 0.7))
    text_c(d, 290, 'No phone number needed.', F_MED, WHITE, seg(t, 1.85, 2.35))
    caption(b, 'NO APP. NO PHONE NUMBER.', t)

def scene5(b, t, T):
    bg_night(b, t); d = ImageDraw.Draw(b)
    p = phone(); pd = ImageDraw.Draw(p)
    mv = seg(t, 3.6, 5.0)
    p.alpha_composite(loyalty_card(440, 3), (40, int(200 + 520 * mv)))
    if mv < 0.05:
        press = 1 - 0.08 * math.sin(math.pi * seg(t, 3.1, 3.6))
        bw, bh = 380 * press, 100 * press
        pd.rounded_rectangle((260 - bw / 2, 720 - bh / 2, 260 + bw / 2, 720 + bh / 2), 50, fill=NAVY)
        tw = pd.textlength('ADD TO WALLET', font=F_SM); pd.text((260 - tw / 2, 700), 'ADD TO WALLET', font=F_SM, fill=TURQ)
    pd.rounded_rectangle((30, 880, 490, 1000), 24, fill=(220, 228, 232))
    pd.text((60, 915), 'Wallet', font=F_MED, fill=NAVY)
    if t > 5.0:
        pd.text((300, 925), 'Saved', font=F_SM, fill=TURQ)
    paste(b, p, W / 2 + 140, 860)
    paste(b, getcard('h_cust', 560), 230, 1040, seg(t, 4.4, 5.2))
    caption(b, 'RIGHT IN THEIR PHONE WALLET', t)

def scene6(b, t, T):
    bg_night(b, t); d = ImageDraw.Draw(b)
    d.rectangle((0, 1100, W, 1180), fill=(36, 52, 62))
    storefront(b, 300, 780, 560, 1100, 'CLIP & CUT', (40, 70, 86), TURQ)
    ov = Image.new('RGBA', b.size, (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
    for k in range(3):
        ph = ((t * 0.7) + k / 3) % 1; r = 120 + 520 * ph
        od.ellipse((540 - r, 830 - r, 540 + r, 830 + r), outline=TURQ + (int(200 * (1 - ph)),), width=6)
    b.alpha_composite(ov)
    paste(b, getcard('cust', 520), -100 + 520 * seg(t, 0, 3.2), 1030)
    a = seg(t, 3.4, 3.9)
    n = Image.new('RGBA', (940, 200), (0, 0, 0, 0)); nd = ImageDraw.Draw(n)
    nd.rounded_rectangle((0, 0, 939, 199), 36, fill=WHITE)
    n.alpha_composite(ICON.resize((100, 93)), (30, 52))
    nd.text((150, 40), "YOU'RE NEAR CLIP & CUT!", font=F_SM, fill=NAVY)
    nd.text((150, 100), 'ENJOY A SPECIAL OFFER TODAY.', font=F_XS, fill=GRAY)
    paste(b, n, W / 2, 200 + 120 * a, a)
    caption(b, 'REACH CUSTOMERS NEARBY', t)

def scene7(b, t, T):
    bg_night(b, t); d = ImageDraw.Draw(b)
    sw = seg(t, 2.0, 2.6)
    p = phone(); pd = ImageDraw.Draw(p)
    pd.rounded_rectangle((40, 220, 480, 560), 30, fill=NAVY)
    pd.text((80, 260), 'YOUR SPECIAL', font=F_MED, fill=YEL); pd.text((80, 320), 'OFFER', font=F_MED, fill=YEL)
    pd.text((80, 420), '20% OFF next visit', font=F_SM, fill=WHITE)
    pd.ellipse((240, 620, 280, 660), outline=TURQ, width=6); pd.polygon([(244, 650), (276, 650), (260, 690)], fill=TURQ)
    pd.rounded_rectangle((90, 760, 430, 860), 50, fill=TURQ); pd.text((175, 785), 'Claim offer', font=F_SM, fill=NAVY)
    paste(b, p, W / 2 - 900 * sw, 860, 1 - sw)
    # owner + dashboard
    if sw > 0:
        paste(b, getcard('h_owner_up', 600), W / 2 + 900 * (1 - sw) - 230, 1000, sw)
        db = Image.new('RGBA', (520, 640), (0, 0, 0, 0)); dd = ImageDraw.Draw(db)
        dd.rounded_rectangle((0, 0, 519, 639), 30, fill=WHITE, outline=TURQ, width=6)
        dd.text((30, 30), 'WScan Dashboard', font=F_SM, fill=NAVY)
        dd.text((30, 90), 'Returning visits', font=F_XS, fill=GRAY)
        vals = [0.3, 0.42, 0.5, 0.66, 0.8, 0.95]
        for i, v in enumerate(vals):
            hgt = 360 * v * seg(t, 2.6 + i * 0.12, 3.3 + i * 0.12)
            dd.rounded_rectangle((40 + i * 78, 580 - hgt, 90 + i * 78, 580), 10, fill=TURQ if i < 5 else YEL)
        paste(b, db, W / 2 + 900 * (1 - sw) + 250, 760, sw)
    caption(b, 'BRING THEM BACK', t)

def scene8(b, t, T):
    bg_night(b, t); d = ImageDraw.Draw(b)
    paste(b, getcard('emp', 760), 300, 930, seg(t, 0, 0.5))
    paste(b, getcard('cust', 760), 1300 - 520 * seg(t, 0.2, 1.6), 930)
    paste(b, getcard('h_owner_up', 420), 540, 430, seg(t, 2.0, 2.6))
    c = loyalty_card(340, 4); paste(b, c, 540, 1400, seg(t, 2.6, 3.2))
    caption(b, 'TURN VISITS INTO LOYALTY', t)

def scene9(b, t, T):
    d = ImageDraw.Draw(b); d.rectangle((0, 0, W, H), fill=WHITE)
    a = seg(t, 0, 0.8)
    paste(b, ICON.resize((300, 280), Image.LANCZOS), W / 2, 380, a, 0.85 + 0.15 * a)
    paste(b, wordmark(120, dark=False), W / 2, 640, seg(t, 0.3, 1.0))
    c = loyalty_card(640, 10)
    paste(b, c, W / 2, 1010, seg(t, 0.8, 1.5))
    paste(b, QR.resize((190, 190)), W / 2, 1340, seg(t, 1.2, 1.8))
    text_c(d, 1530, 'BRING YOUR CUSTOMERS BACK', font(FB, 60), NAVY, seg(t, 1.0, 1.6))
    text_c(d, 1630, 'WScan — Loyalty, One Scan Away.', F_MED, TURQ, seg(t, 1.9, 2.5))
    fade = seg(t, T - 0.8, T)
    if fade > 0:
        ov = Image.new('RGBA', b.size, WHITE + (int(255 * fade),)); b.alpha_composite(ov)

SCENES = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8, scene9]
_parts = ''.join(f'[1:a]atrim={max(0, a - 0.05):.3f}:{e + 0.12:.3f},asetpts=PTS-STARTPTS,adelay={int((p - 0.05 if a > 0 else p) * 1000)}:all=1[s{i}];' for i, ((a, e), p) in enumerate(zip(SEG, P)))
AF = _parts + ''.join(f'[s{i}]' for i in range(9)) + 'amix=inputs=9:normalize=0,apad,atrim=0:45[a]'
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
       '-i', AUDIO, '-filter_complex', AF, '-map', '0:v', '-map', '[a]',
       '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k',
       '-t', '45', '-movflags', '+faststart', OUT]
PREV = [float(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else None
if PREV:
    for tt in PREV:
        i = max(k for k in range(9) if S[k] <= tt); b = Image.new('RGBA', (W, H), NAVY + (255,))
        SCENES[i](b, tt - S[i], S[i + 1] - S[i]); b.convert('RGB').resize((270, 480)).save(f'p{tt}.png')
    sys.exit(0)
pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
N = int(DUR * FPS); last = None; xf = None; cur = -1
for f in range(N):
    tt = f / FPS
    i = max(k for k in range(9) if S[k] <= tt)
    if i != cur: xf = last; cur = i
    b = Image.new('RGBA', (W, H), NAVY + (255,))
    SCENES[i](b, tt - S[i], S[i + 1] - S[i])
    lt = tt - S[i]
    if xf is not None and lt < 0.3:
        b = Image.blend(xf, b, lt / 0.3)
    last = b
    pr.stdin.write(b.convert('RGB').tobytes())
    if f % 150 == 0: print('frame', f, file=sys.stderr)
pr.stdin.close(); pr.wait(); print('done', pr.returncode)
