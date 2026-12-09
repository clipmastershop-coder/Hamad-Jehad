import sys, math, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SRC, MUSIC, SFX, ICONP, OUT = sys.argv[1:6]
PREVIEW = [float(x) for x in sys.argv[6].split(',')] if len(sys.argv) > 6 else None
W, H, FPS = 1080, 1920, 30
SPEECH_END = 30.27; DUR = 31.8
NAVY = (14, 25, 31); TURQ = (88, 207, 204); WHITE = (241, 245, 247); GRAY = (93, 102, 107); YEL = (255, 207, 80)
FD = '/tmp/claude-0/s/998059493088/scratchpad/fonts/'
_fc = {}
def F(sz, w=700):
    k = (sz, w)
    if k not in _fc: _fc[k] = ImageFont.truetype(f'{FD}ReadexProAr-{w}.ttf', sz)
    return _fc[k]
def FL(sz):
    k = ('l', sz)
    if k not in _fc: _fc[k] = ImageFont.truetype(f'{FD}ReadexPro-300.ttf', sz)
    return _fc[k]
ICON = Image.open(ICONP).convert('RGBA')

def ease(t): t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)
def seg(t, a, b): return ease((t - a) / (b - a)) if b > a else 1.0
def back(t):  # overshoot pop 0..1
    t = max(0.0, min(1.0, t)); c = 1.70158; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2
def pop(t, a, d=0.28): return back((t - a) / d) if t >= a else 0.0

def text_img(s, size, fill, stroke=0, stroke_fill=NAVY, w=700):
    f = F(size, w); d = ImageDraw.Draw(Image.new('L', (1, 1)))
    bb = d.textbbox((0, 0), s, font=f, direction='rtl', language='ar', stroke_width=stroke)
    im = Image.new('RGBA', (bb[2] - bb[0] + 4, bb[3] - bb[1] + 4), (0, 0, 0, 0))
    ImageDraw.Draw(im).text((-bb[0] + 2, -bb[1] + 2), s, font=f, fill=fill, direction='rtl', language='ar', stroke_width=stroke, stroke_fill=stroke_fill)
    return im
def paste(base, img, cx, cy, scale=1.0, alpha=1.0, rot=0):
    if img is None or scale <= 0.01 or alpha <= 0.01: return
    if scale != 1.0: img = img.resize((max(1, int(img.width * scale)), max(1, int(img.height * scale))), Image.LANCZOS)
    if rot: img = img.rotate(rot, expand=True, resample=Image.BICUBIC)
    if alpha < 1.0: img = img.copy(); img.putalpha(img.getchannel('A').point(lambda v: int(v * alpha)))
    base.alpha_composite(img, (int(cx - img.width / 2), int(cy - img.height / 2)))
def rrect(size, r, fill, outline=None, width=0):
    im = Image.new('RGBA', size, (0, 0, 0, 0)); ImageDraw.Draw(im).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), r, fill=fill, outline=outline, width=width); return im
def shadow(img, r=24, off=14, a=150):
    sh = Image.new('RGBA', (img.width + 2 * r, img.height + 2 * r), (0, 0, 0, 0))
    m = img.getchannel('A').point(lambda v: int(v * a / 255)); blk = Image.new('RGBA', img.size, (0, 0, 0, 255)); blk.putalpha(m)
    sh.alpha_composite(blk, (r, r)); sh = sh.filter(ImageFilter.GaussianBlur(r / 2))
    out = Image.new('RGBA', sh.size, (0, 0, 0, 0)); out.alpha_composite(sh, (0, off)); out.alpha_composite(img, (r, r)); return out

def wordmark(h, dark=True):
    f = FL(h); sp = int(h * 0.12); cols = [TURQ] + [WHITE if dark else NAVY] * 4
    d = ImageDraw.Draw(Image.new('L', (1, 1))); ws = [d.textlength(c, font=f) for c in 'WSCAN']
    im = Image.new('RGBA', (int(sum(ws) + sp * 4 + 10), int(h * 1.3)), (0, 0, 0, 0)); dd = ImageDraw.Draw(im); x = 0
    for c, col, w in zip('WSCAN', cols, ws): dd.text((x, 0), c, font=f, fill=col); x += w + sp
    return im
def logo(h, dark=True):
    ic = ICON.resize((h, int(h * ICON.height / ICON.width)), Image.LANCZOS); wm = wordmark(int(h * 0.6), dark)
    im = Image.new('RGBA', (ic.width + int(h * 0.28) + wm.width, ic.height), (0, 0, 0, 0))
    im.alpha_composite(ic, (0, 0)); im.alpha_composite(wm, (ic.width + int(h * 0.28), int((ic.height - wm.height) / 2 + h * 0.06))); return im
LOGO_SMALL = logo(54)

# ---------- phone screens (Arabic UI mockups) ----------
SW, SH = 470, 960
def rt(d, x_right, y, s, f, fill):  # right-aligned RTL text
    w = d.textlength(s, font=f, direction='rtl', language='ar'); d.text((x_right - w, y), s, font=f, fill=fill, direction='rtl', language='ar')
def ct(d, cx, y, s, f, fill):
    w = d.textlength(s, font=f, direction='rtl', language='ar'); d.text((cx - w / 2, y), s, font=f, fill=fill, direction='rtl', language='ar')
def status(d, dark=False):
    d.text((30, 22), '9:41', font=F(24, 600), fill=WHITE if dark else NAVY)

def scr_booking(k):
    im = Image.new('RGBA', (SW, SH), WHITE + (255,)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, SW, 190), fill=NAVY); status(d, True)
    rt(d, SW - 30, 70, 'احجز موعدك', F(40), WHITE); rt(d, SW - 30, 130, 'صالون كليب آند كت', F(24, 400), TURQ)
    days = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء']
    for i, dname in enumerate(days):
        x = SW - 30 - (i + 1) * 104 + 4; sel = i == 1
        d.rounded_rectangle((x, 220, x + 96, 320), 18, fill=TURQ if sel else (225, 232, 236))
        ct(d, x + 48, 236, dname, F(20, 600), NAVY); ct(d, x + 48, 268, str(12 + i), F(30), NAVY)
    rt(d, SW - 30, 350, 'الأوقات المتاحة', F(26, 600), NAVY)
    slots = ['10:00', '10:30', '11:00', '12:30', '1:00', '2:30', '4:00', '5:30', '7:00']
    for i, s in enumerate(slots):
        col, row = i % 3, i // 3; x = SW - 30 - (col + 1) * 140 + 10; y = 400 + row * 92
        sel = (i == 4 and k > 0.35)
        d.rounded_rectangle((x, y, x + 130, y + 76), 16, fill=TURQ if sel else WHITE, outline=TURQ, width=3)
        ct(d, x + 65, y + 18, s, F(28, 600), NAVY)
    bc = seg(k, 0.55, 0.75)
    d.rounded_rectangle((30, 720, SW - 30, 810), 45, fill=NAVY); ct(d, SW / 2, 742, 'تأكيد الحجز', F(32), TURQ)
    if k > 0.75:
        a = int(255 * seg(k, 0.75, 0.9)); ov = Image.new('RGBA', (SW, SH), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        od.rounded_rectangle((30, 840, SW - 30, 930), 24, fill=(40, 170, 120, a))
        od.ellipse((SW - 100, 860, SW - 50, 910), fill=(255, 255, 255, a)); od.line((SW - 88, 886, SW - 78, 896, SW - 62, 874), fill=(40, 170, 120, a), width=6)
        w = od.textlength('تم تأكيد حجزك', font=F(28), direction='rtl', language='ar'); od.text((SW - 115 - w, 866), 'تم تأكيد حجزك', font=F(28), fill=(255, 255, 255, a), direction='rtl', language='ar')
        im.alpha_composite(ov)
    return im
def loyalty_card(w, stamps):
    h = int(w * 0.62); c = rrect((w, h), 28, NAVY + (255,)); d = ImageDraw.Draw(c); s = w / 440
    c.alpha_composite(ICON.resize((int(60 * s), int(60 * s * ICON.height / ICON.width))), (int(w - 84 * s), int(20 * s)))
    rt(d, w - 96 * s, 22 * s, 'كليب آند كت', F(int(30 * s)), WHITE); rt(d, w - 96 * s, 62 * s, 'بطاقة الولاء', F(int(20 * s), 600), TURQ)
    r = int(w / 18); gx = (w - 48 * s) / 5
    for i in range(10):
        cx = w - (24 * s + gx * (i % 5) + gx / 2); cy = 130 * s + r + (i // 5) * (r * 2 + 14 * s)
        if i < stamps: d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=YEL if i == 9 else TURQ)
        else: d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=TURQ, width=max(2, int(4 * s)))
    y = h - 34 * s; d.rounded_rectangle((24 * s, y, w - 24 * s, y + 14 * s), 7, fill=(40, 60, 72))
    d.rounded_rectangle((w - 24 * s - (w - 48 * s) * stamps / 10, y, w - 24 * s, y + 14 * s), 7, fill=YEL)
    return c
def scr_loyalty(k):
    im = Image.new('RGBA', (SW, SH), WHITE + (255,)); d = ImageDraw.Draw(im); status(d)
    ct(d, SW / 2, 80, 'بطاقة الولاء الرقمية', F(34), NAVY)
    st = min(10, 3 + int(k * 9)); im.alpha_composite(loyalty_card(410, st), (30, 160))
    ct(d, SW / 2, 470, f'{st} من 10 زيارات', F(36), NAVY)
    if st >= 10:
        d.rounded_rectangle((40, 540, SW - 40, 640), 28, fill=YEL); ct(d, SW / 2, 562, 'حلاقتك القادمة مجاناً', F(32), NAVY)
    d.rounded_rectangle((40, 700, SW - 40, 790), 45, fill=NAVY); ct(d, SW / 2, 722, 'أضف إلى المحفظة', F(30), TURQ)
    ct(d, SW / 2, 820, 'بدون تطبيق · بدون رقم جوال', F(22, 400), GRAY)
    return im
def scr_cta(t):
    im = Image.new('RGBA', (SW, SH), NAVY + (255,)); d = ImageDraw.Draw(im); status(d, True)
    im.alpha_composite(logo(70), (int(SW / 2 - logo(70).width / 2), 90))
    d.rounded_rectangle((SW / 2 - 120, 200, SW / 2 + 120, 250), 25, fill=YEL); ct(d, SW / 2, 206, 'عرض الإطلاق', F(26), NAVY)
    for i, s in enumerate(['نظام حجوزات', 'بطاقة ولاء رقمية', 'إدارة مشروعك كامل']):
        y = 300 + i * 90; d.ellipse((SW - 80, y + 4, SW - 40, y + 44), fill=TURQ); d.line((SW - 70, y + 24, SW - 62, y + 32, SW - 50, y + 16), fill=NAVY, width=5)
        rt(d, SW - 100, y + 2, s, F(32, 600), WHITE)
    p = 1 + 0.05 * math.sin(t * 8)
    bw, bh = 380 * p, 100 * p; d.rounded_rectangle((SW / 2 - bw / 2, 640 - bh / 2, SW / 2 + bw / 2, 640 + bh / 2), 50, fill=TURQ)
    ct(d, SW / 2, 612, 'اشترك الآن', F(40), NAVY)
    ct(d, SW / 2, 720, 'العرض لفترة محدودة', F(26, 400), YEL)
    return im
PHONE_BODY = None
def phone(screen):
    pw, ph = SW + 36, SH + 36
    im = rrect((pw, ph), 64, (18, 20, 24, 255)); m = rrect((SW, SH), 48, (255, 255, 255, 255)).getchannel('A')
    sc = screen.copy(); sc.putalpha(m); im.alpha_composite(sc, (18, 18))
    ImageDraw.Draw(im).rounded_rectangle((pw / 2 - 70, 28, pw / 2 + 70, 58), 15, fill=(18, 20, 24))
    return im

def dashboard(k):
    w, h = 960, 760; im = rrect((w, h), 36, WHITE + (255,)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((0, 0, w, 110), 36, fill=NAVY); d.rectangle((0, 70, w, 110), fill=NAVY)
    lg = logo(56); im.alpha_composite(lg, (30, 27)); rt(d, w - 36, 32, 'لوحة التحكم', F(40), WHITE)
    tiles = [('حجوزات اليوم', f'{int(24 * k)}', TURQ), ('عملاء عائدون', f'+{int(38 * k)}%', YEL), ('بطاقات الولاء', f'{int(312 * k)}', TURQ)]
    for i, (lab, val, col) in enumerate(tiles):
        x = w - 36 - (i + 1) * 296 + 8
        d.rounded_rectangle((x, 140, x + 280, 300), 24, fill=(228, 236, 240))
        rt(d, x + 256, 156, lab, F(26, 600), GRAY); vw = d.textlength(val, font=F(64)); d.text((x + 256 - vw, 200), val, font=F(64), fill=NAVY)
        d.rectangle((x + 20, 280, x + 260, 286), fill=col)
    rt(d, w - 36, 330, 'الزيارات هذا الأسبوع', F(28, 600), NAVY)
    vals = [0.35, 0.5, 0.42, 0.62, 0.7, 0.85, 1.0]
    days = ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة']
    for i, v in enumerate(vals):
        bh = 300 * v * seg(k, i * 0.08, 0.5 + i * 0.08); x = w - 80 - i * 125
        d.rounded_rectangle((x - 40, 700 - bh, x + 40, 700), 12, fill=YEL if i == 6 else TURQ)
        ct(d, x, 708, days[i], F(20, 400), GRAY)
    return im

def offer_card(t, kind):
    w, h = 960, 640; im = rrect((w, h), 44, NAVY + (238,), outline=TURQ + (255,), width=6); d = ImageDraw.Draw(im)
    d.rounded_rectangle((w / 2 - 150, 36, w / 2 + 150, 96), 30, fill=TURQ); ct(d, w / 2, 44, 'عرض الإطلاق', F(32), NAVY)
    if kind == 1:
        a = pop(t, 0.0); big = text_img('أول 5 أشخاص', 110, WHITE)
        paste(im, big, w / 2, 220, 0.6 + 0.4 * a, min(1, a * 2))
        ct(d, w / 2, 300, 'يسجلون الآن', F(44, 600), TURQ)
        b = pop(t, 3.58)
        if b > 0:
            st = rrect((820, 190), 40, YEL + (255,)); sd = ImageDraw.Draw(st)
            ct(sd, 410, 18, 'اشتراك مدى الحياة', F(64), NAVY); ct(sd, 410, 100, 'مجاناً', F(64), NAVY)
            paste(im, st, w / 2, 500, 1.6 - 0.6 * b, min(1, b * 2), rot=-3 * b)
    else:
        a = pop(t, 0.0); big = text_img('أول 50 شخص', 110, WHITE)
        paste(im, big, w / 2, 215, 0.6 + 0.4 * a, min(1, a * 2))
        ct(d, w / 2, 292, 'يشتركون الآن', F(44, 600), TURQ)
        b = pop(t, 3.74)
        if b > 0:
            pc = text_img('خصم 50%', 150, YEL, 6, NAVY); paste(im, pc, w / 2, 440, 1.7 - 0.7 * b, min(1, b * 2))
        c = pop(t, 4.84)
        if c > 0:
            st = text_img('لأول 5 شهور', 60, WHITE); paste(im, st, w / 2, 570, 0.6 + 0.4 * c, min(1, c * 2))
    return im

# ---------- captions ----------
CAPS = [  # (start, end, text, highlight color or None)
    (1.0, 2.1, 'نظام حجوزات', TURQ), (2.1, 2.8, 'وولاء', YEL), (2.8, 4.1, 'في منصة واحدة', None),
    (4.1, 5.0, 'مو بس كده', None), (5.0, 6.4, 'كمان بتقدر تدير', None), (6.4, 8.0, 'كل مشروعك', TURQ),
    (8.0, 9.85, 'وبمناسبة انطلاق', None), (11.0, 12.8, 'راح يكون العرض كالتالي', None),
    (25.32, 26.5, 'شو بتستنى؟', YEL), (26.5, 28.5, 'روح اشترك والحق العرض', None), (28.5, 30.27, 'لأنه حيفوتك!', YEL),
]
def caption(base, t, y):
    for a, b, s, hl in CAPS:
        if a <= t < b:
            k = pop(t, a, 0.22); im = text_img(s, 92, hl or WHITE, 9, NAVY)
            if im.width > W - 80: im = im.resize((W - 80, int(im.height * (W - 80) / im.width)), Image.LANCZOS)
            paste(base, im, W / 2, y, 0.7 + 0.3 * k, min(1, k * 1.5)); return

# ---------- video frames ----------
FAR = Image.new('RGBA', (W, H), NAVY + (255,))
def bg_navy(t):
    im = Image.new('RGBA', (W, H), NAVY + (255,)); d = ImageDraw.Draw(im)
    for i in range(6):
        r = 300 + i * 260 + (t * 60) % 260; d.ellipse((W / 2 - r, H * 0.45 - r, W / 2 + r, H * 0.45 + r), outline=TURQ + (18,), width=3)
    return im
SENT = [0.0, 4.1, 8.04, 13.3, 18.86, 25.32]
def face_frame(fr, t):
    i = max(k for k in range(len(SENT)) if SENT[k] <= t); z = 1.04 if i % 2 == 0 else 1.14
    z += 0.02 * (t - SENT[i])
    for tp, amp in [(0.0, 0.22), (12.86, 0.16), (22.6, 0.14), (25.32, 0.1)]:
        if tp <= t < tp + 0.45: z += amp * (1 - ease((t - tp) / 0.45))
    sx = sy = 0
    for tp in (0.0, 9.88, 12.86, 22.6, 30.27):
        if tp <= t < tp + 0.25: sx = int(14 * math.sin(t * 90)); sy = int(10 * math.cos(t * 77))
    cx, cy = 540, 640; w, h = W / z, H / z
    x0 = max(0, min(W - w, cx - w * (cx / W))); y0 = max(0, min(H - h, cy - h * (cy / H)))
    im = fr.crop((int(x0 + sx), int(y0 + sy), int(x0 + sx + w), int(y0 + sy + h))).resize((W, H), Image.BILINEAR)
    return im.convert('RGBA')

def compose(fr, t):
    if t >= SPEECH_END:  # end card
        lt = t - SPEECH_END; b = bg_navy(t)
        a = pop(lt, 0.0, 0.4); lg = logo(150); paste(b, lg, W / 2, 720, 0.7 + 0.3 * a, min(1, a * 2))
        paste(b, text_img('ولاء عملائك بمسحة واحدة', 64, WHITE), W / 2, 900, 1, seg(lt, 0.25, 0.6))
        c = pop(lt, 0.5); cta = rrect((640, 130), 65, TURQ + (255,)); ct(ImageDraw.Draw(cta), 320, 26, 'اشترك الآن', F(62), NAVY)
        paste(b, shadow(cta), W / 2, 1120, 0.7 + 0.3 * c, min(1, c * 2))
        paste(b, text_img('العرض لفترة محدودة', 44, YEL, w=600), W / 2, 1270, 1, seg(lt, 0.8, 1.1))
        return b
    if 9.88 <= t < 11.0:  # logo reveal
        lt = t - 9.88; b = bg_navy(t)
        a = pop(lt, 0.0, 0.35); paste(b, ICON.resize((320, int(320 * ICON.height / ICON.width)), Image.LANCZOS), W / 2, 760, 0.4 + 0.6 * a, min(1, a * 2), rot=(1 - a) * 20)
        paste(b, wordmark(130), W / 2, 1010, 1, seg(lt, 0.2, 0.45))
        paste(b, text_img('انطلقنا!', 80, YEL, 0), W / 2, 1180, 0.8 + 0.2 * pop(lt, 0.4), seg(lt, 0.4, 0.6))
        return b
    if 5.4 <= t < 8.0:  # dashboard cutaway with face PiP
        lt = t - 5.4; b = bg_navy(t)
        k = seg(lt, 0, 0.3); db = shadow(dashboard(seg(lt, 0.2, 2.0)))
        paste(b, db, W / 2, 1060 + 200 * (1 - k), 1.0, k)
        f = face_frame(fr, t).resize((540, 960)).crop((90, 40, 450, 400))
        m = Image.new('L', (360, 360), 0); ImageDraw.Draw(m).ellipse((0, 0, 359, 359), fill=255); f.putalpha(m)
        ring = Image.new('RGBA', (384, 384), (0, 0, 0, 0)); ImageDraw.Draw(ring).ellipse((0, 0, 383, 383), fill=TURQ + (255,)); ring.alpha_composite(f, (12, 12))
        paste(b, ring, W / 2, 400, 0.8 + 0.2 * pop(lt, 0), k)
        caption(b, t, 1600); return b
    b = face_frame(fr, t)
    d = ImageDraw.Draw(b)
    # hook
    if t < 1.0:
        if t < 0.12: b.alpha_composite(Image.new('RGBA', (W, H), (255, 255, 255, int(255 * (1 - t / 0.12)))))
        a = pop(t, 0.05, 0.3); hk = text_img('أخيراً!', 230, YEL, 14, NAVY)
        paste(b, hk, W / 2, 1330, 0.5 + 0.5 * a, min(1, a * 2), rot=4 * math.sin(t * 30) * (1 - t))
        sub = text_img('اللي كل صاحب مشروع يستناه', 54, WHITE, 6, NAVY); paste(b, sub, W / 2, 1520, 1, seg(t, 0.35, 0.6))
    # phone cutaway 1: booking -> loyalty
    if 1.0 <= t < 4.1:
        k = seg(t, 1.0, 1.25) * (1 - seg(t, 3.85, 4.1))
        sc = scr_booking(seg(t, 1.2, 2.05)) if t < 2.16 else scr_loyalty(seg(t, 2.2, 3.4))
        paste(b, shadow(phone(sc)), W / 2, 1450 + 700 * (1 - k), 0.82, 1, rot=-2 * (1 - k))
        if t >= 2.82:
            lb = pop(t, 2.82); badge = rrect((440, 110), 55, WHITE + (255,)); badge.alpha_composite(logo(70, dark=False), (40, 20))
            paste(b, shadow(badge), W / 2, 980, 0.6 + 0.4 * lb, min(1, lb * 2))
        caption(b, t, 170)
    elif 25.32 <= t < SPEECH_END:  # CTA phone
        k = seg(t, 25.32, 25.6)
        paste(b, shadow(phone(scr_cta(t))), W / 2, 1480 + 700 * (1 - k), 0.8, 1)
        if 27.1 <= t < 27.6:  # tap ripple on the button
            r = 30 + 160 * (t - 27.1) / 0.5; ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            ImageDraw.Draw(ov).ellipse((W / 2 - r, 1480 - 0.8 * (SH / 2 - 640) - r + 0, W / 2 + r, 1480 - 0.8 * (SH / 2 - 640) + r), outline=WHITE + (int(255 * (1 - (t - 27.1) / 0.5)),), width=8)
            b.alpha_composite(ov)
        caption(b, t, 170)
    elif 12.86 <= t < 13.3:
        a = pop(t, 12.86, 0.2); paste(b, text_img('جنوني!', 210, YEL, 14, NAVY), W / 2, 1300, 0.6 + 0.4 * a, min(1, a * 2), rot=-5)
    elif 13.3 <= t < 18.86:
        k = seg(t, 13.3, 13.55) * (1 - seg(t, 18.6, 18.86)); paste(b, shadow(offer_card(t - 13.3, 1)), W / 2, 1450 + 600 * (1 - k), 1, 1)
    elif 18.86 <= t < 25.32:
        k = seg(t, 18.86, 19.1) * (1 - seg(t, 25.05, 25.32)); paste(b, shadow(offer_card(t - 18.86, 2)), W / 2, 1450 + 600 * (1 - k), 1, 1)
    elif t >= 1.0:
        caption(b, t, 1320)
    # flash on logo reveal exit / cuts
    for tp in (11.0, 25.32):
        if tp <= t < tp + 0.1: b.alpha_composite(Image.new('RGBA', (W, H), (255, 255, 255, int(200 * (1 - (t - tp) / 0.1)))))
    return b

def overlay_chrome(b, t):
    # brand chip + progress bar
    if t < SPEECH_END and not (9.88 <= t < 11.0):
        chip = rrect((LOGO_SMALL.width + 40, LOGO_SMALL.height + 24), 34, NAVY + (200,)); chip.alpha_composite(LOGO_SMALL, (20, 12))
        b.alpha_composite(chip, (40, 60) if not (1.0 <= t < 4.1 or t >= 25.32) else (40, 1860 - chip.height - 20))
    d = ImageDraw.Draw(b); d.rectangle((0, 0, W, 12), fill=NAVY); d.rectangle((0, 0, int(W * t / DUR), 12), fill=TURQ)

def frames_iter():
    vf = 'scale=1080:1920:flags=bicubic,fps=30,eq=contrast=1.06:saturation=1.12'
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', SRC, '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    last = None
    while True:
        buf = p.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        last = Image.frombuffer('RGB', (W, H), buf, 'raw', 'RGB', 0, 1); yield last
    while True: yield last

if PREVIEW:
    fr = None; it = frames_iter(); n = 0
    want = sorted(PREVIEW); cur = 0
    for f, img in enumerate(it):
        t = f / FPS
        while cur < len(want) and t >= want[cur] - 1e-6:
            b = compose(img, want[cur]); overlay_chrome(b, want[cur]); b.convert('RGB').resize((360, 640)).save(f'pv_{want[cur]}.png'); cur += 1
        if cur >= len(want): break
    sys.exit(0)

AF = ('[1:a]aresample=44100,apad=whole_dur=%.2f,asplit=2[v1][v2];[2:a]volume=0.30[m];[m][v2]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[md];'
      '[3:a]volume=0.55[s];[v1][md][s]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:%.2f[a]') % (DUR, DUR)
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
       '-i', SRC, '-i', MUSIC, '-i', SFX, '-filter_complex', AF, '-map', '0:v', '-map', '[a]',
       '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
       '-t', str(DUR), '-movflags', '+faststart', OUT]
pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
it = frames_iter()
for f in range(int(DUR * FPS)):
    t = f / FPS; img = next(it); b = compose(img, t); overlay_chrome(b, t)
    pr.stdin.write(b.convert('RGB').tobytes())
    if f % 150 == 0: print('frame', f, file=sys.stderr)
pr.stdin.close(); pr.wait(); print('done', pr.returncode)
