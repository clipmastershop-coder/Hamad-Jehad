import sys, math, subprocess
from PIL import Image, ImageDraw, ImageFilter

SRC, MUSIC, SFX, ICONP, OUT = sys.argv[1:6]
PREVIEW = [float(x) for x in sys.argv[6].split(',')] if len(sys.argv) > 6 else None
_lib = open('/tmp/claude-0/s/998059493088/scratchpad/mont/montage.py').read()
sys.argv = ['m', SRC, MUSIC, SFX, ICONP, OUT]
_pv = PREVIEW
exec(_lib[:_lib.index('# ---------- captions ----------')])  # helpers, fonts, brand, phone screens
PREVIEW = _pv

SPEECH_END = 28.54; DUR = 30.05
# ---------- framing: zoom so the burned-in captions (y>1430 in source) stay out of frame ----------
BASE_Z = 1.40; CY0 = 60  # crop window starts at y=60 in source
SENT = [0.0, 1.7, 3.38, 4.86, 6.98, 8.38, 10.14, 11.58, 14.08, 21.24, 23.96, 26.02]
PUNCH = [(0.0, 0.10), (8.38, 0.07), (21.24, 0.08)]
def face_frame(fr, t):
    i = max(k for k in range(len(SENT)) if SENT[k] <= t)
    z = BASE_Z + (0.05 if i % 2 else 0.0) + 0.012 * (t - SENT[i])
    for tp, amp in PUNCH:
        if tp <= t < tp + 0.5: z += amp * (1 - ease((t - tp) / 0.5))
    lim = 1250 if t < 3.05 else 1430   # keep the burned title box (y>=1260) out of frame
    z = max(z, H / lim + 0.01)
    w, h = W / z, H / z
    x0 = (W - w) / 2; y0 = CY0 - (h - H / BASE_Z) * 0.25
    y0 = max(0, min(lim - h, y0))
    return fr.crop((int(x0), int(y0), int(x0 + w), int(y0 + h))).resize((W, H), Image.BICUBIC).convert('RGBA')

# ---------- captions (verified against the audio) ----------
CAPS = [
    (1.70, 3.38, 'زبون راضي ونسيك', [('ونسيك', YEL)]),
    (3.38, 4.86, 'بيطلع من عندك مبسوط', [('مبسوط', TURQ)]),
    (4.86, 6.98, 'وبعد أسابيع بيحجز عند غيرك', [('غيرك', YEL)]),
    (6.98, 8.38, 'لأنه تذكّره قبلك', [('قبلك', YEL)]),
    (8.38, 10.14, 'المشكلة مو دايماً بجودة الشغل', []),
    (10.14, 11.58, 'المشكلة إنه ما في شي', [('المشكلة', YEL)]),
    (11.58, 14.08, 'يبقيك حاضر عنده بعد الزيارة', [('حاضر', TURQ)]),
    (14.08, 15.34, 'وهنا بيجي WScan', [('WScan', TURQ)]),
    (15.34, 16.58, 'حجز إلكتروني', [('حجز', TURQ)]),
    (16.58, 18.04, 'وبطاقة ولاء رقمية', [('ولاء', TURQ)]),
    (18.04, 21.24, 'تخلّي اسم صالونك حاضر بهاتف العميل', [('حاضر', TURQ)]),
    (21.24, 23.96, 'كم عميل جرّب صالونك وما رجع تاني؟', [('وما', YEL), ('رجع', YEL), ('تاني؟', YEL)]),
    (23.96, 26.02, 'إذا بدك تجرّب WScan مجاناً', [('مجاناً', YEL)]),
    (26.02, 27.02, 'اكتب لي WScan', [('WScan', TURQ)]),
    (27.02, 28.54, 'ورح أبعتلك ياه على الخاص', [('الخاص', TURQ)]),
]
def caption_img(s, hls, size=74, maxw=W - 120):
    words = s.split(' '); f = F(size)
    d = ImageDraw.Draw(Image.new('L', (1, 1)))
    sp = d.textlength(' ', font=f)
    ws = [d.textbbox((0, 0), w_, font=f, direction='rtl', language='ar', stroke_width=7)[2] for w_ in words]
    # break into lines (RTL: first word on the right)
    lines, cur, cw = [], [], 0
    for w_, wd in zip(words, ws):
        if cur and cw + sp + wd > maxw: lines.append(cur); cur, cw = [], 0
        cur.append((w_, wd)); cw += wd + (sp if len(cur) > 1 else 0)
    lines.append(cur)
    lh = int(size * 1.35); im = Image.new('RGBA', (maxw + 20, lh * len(lines) + 20), (0, 0, 0, 0)); dd = ImageDraw.Draw(im)
    hl = dict(hls)
    for li, line in enumerate(lines):
        tot = sum(wd for _, wd in line) + sp * (len(line) - 1); x = (im.width + tot) / 2
        for w_, wd in line:
            x -= wd
            dd.text((x, 10 + li * lh), w_, font=f, fill=hl.get(w_, WHITE), direction='rtl', language='ar', stroke_width=7, stroke_fill=NAVY)
            x -= sp
    return im.crop(im.getbbox())
_capcache = {}
def caption(base, t, y=1740):
    for a, b, s, hls in CAPS:
        if a <= t < b:
            if s not in _capcache: _capcache[s] = caption_img(s, hls)
            im = _capcache[s]; k = pop(t, a, 0.22)
            paste(base, im, W / 2, y, 0.8 + 0.2 * k, min(1, k * 1.6)); return

# ---------- graphics for the story ----------
def notif(title, body, sender, col=(255, 255, 255)):
    w, h = 940, 190; im = rrect((w, h), 40, (250, 250, 252, 245)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((w - 140, 40, w - 40, 140), 24, fill=col)
    rt(d, w - 165, 30, sender, F(30, 600), GRAY); rt(d, w - 165, 75, title, F(38), NAVY); rt(d, w - 165, 128, body, F(30, 400), GRAY)
    d.text((36, 32), 'الآن', font=F(26, 400), fill=GRAY, direction='rtl', language='ar')
    return im
def scissors_icon(sz, col):
    im = Image.new('RGBA', (sz, sz), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse((sz * .15, sz * .55, sz * .45, sz * .85), outline=col, width=int(sz * .07)); d.ellipse((sz * .55, sz * .55, sz * .85, sz * .85), outline=col, width=int(sz * .07))
    d.line((sz * .38, sz * .58, sz * .72, sz * .12), fill=col, width=int(sz * .08)); d.line((sz * .62, sz * .58, sz * .28, sz * .12), fill=col, width=int(sz * .08))
    return im
def other_notif():
    im = notif('وحشتنا! احجز موعدك 💈'.replace(' 💈', ''), 'خصم 10% على زيارتك الجاية', 'صالون ستايل هاوس', (120, 80, 60))
    im.alpha_composite(scissors_icon(80, (255, 255, 255)), (940 - 130, 50)); return im
def booked_notif():
    im = notif('تم تأكيد حجزك', 'الخميس · 6:30 مساءً', 'صالون ستايل هاوس', (120, 80, 60))
    im.alpha_composite(scissors_icon(80, (255, 255, 255)), (940 - 130, 50)); return im
def wscan_notif():
    im = notif('صار عندك 7 أختام!', 'باقي 3 زيارات وحلاقتك مجاناً', 'كليب آند كت', NAVY)
    im.alpha_composite(ICON.resize((86, 86)), (940 - 133, 52)); return im
def scr_lock(t):
    im = Image.new('RGBA', (SW, SH), (0, 0, 0, 255)); d = ImageDraw.Draw(im)
    for y in range(SH): d.line((0, y, SW, y), fill=(int(20 + 30 * y / SH), int(40 + 60 * y / SH), int(55 + 70 * y / SH)))
    d.text((SW / 2 - 105, 90), '9:41', font=F(96, 400), fill=WHITE)
    ct(d, SW / 2, 210, 'الخميس، 18 ديسمبر', F(26, 400), WHITE)
    card = loyalty_card(410, 7); im.alpha_composite(card, (30, 560))
    k = seg(t, 0.6, 1.0)
    if k > 0:
        n = notif('صار عندك 7 أختام!', 'باقي 3 زيارات وحلاقتك مجاناً', 'كليب آند كت', NAVY).resize((440, 89))
        n.alpha_composite(ICON.resize((40, 40)), (440 - 62, 24)); im.alpha_composite(n, (15, int(300 - 60 * (1 - k))))
    return im
def comment_box(t):
    w, h = 900, 300; im = rrect((w, h), 40, WHITE + (250,)); d = ImageDraw.Draw(im)
    rt(d, w - 40, 28, 'اكتب تعليقك', F(30, 600), GRAY)
    d.rounded_rectangle((40, 90, w - 40, 190), 50, fill=(232, 238, 241))
    typed = 'WScan'[:max(0, min(5, int((t - 0.3) / 0.09)))]
    d.text((w - 90 - d.textlength(typed, font=F(48)), 108), typed, font=F(48), fill=NAVY)
    if int(t * 3) % 2 == 0: d.rectangle((w - 82, 110, w - 78, 170), fill=TURQ)
    d.ellipse((60, 100, 140, 180), fill=TURQ); d.polygon([(85, 120), (125, 140), (85, 160)], fill=NAVY)
    ct(d, w / 2, 220, 'ورح يوصلك الرابط على الخاص', F(32, 600), NAVY)
    return im
def logo_card(lt):
    b = bg_navy(lt)
    a = pop(lt, 0.0, 0.35); paste(b, ICON.resize((300, int(300 * ICON.height / ICON.width)), Image.LANCZOS), W / 2, 780, 0.4 + 0.6 * a, min(1, a * 2), rot=(1 - a) * 15)
    paste(b, wordmark(120), W / 2, 1020, 1, seg(lt, 0.15, 0.4))
    paste(b, text_img('ولاء عملائك بمسحة واحدة', 58, WHITE), W / 2, 1170, 1, seg(lt, 0.3, 0.55))
    return b
def bg_navy(t):
    im = Image.new('RGBA', (W, H), NAVY + (255,)); d = ImageDraw.Draw(im)
    for i in range(6):
        r = 300 + i * 260 + (t * 40) % 260; d.ellipse((W / 2 - r, H * 0.42 - r, W / 2 + r, H * 0.42 + r), outline=TURQ + (16,), width=3)
    return im
def pip(fr, t, cx, cy, d=330):
    f = face_frame(fr, t).resize((540, 960)).crop((60, 180, 480, 600)).resize((d, d))
    m = Image.new('L', (d, d), 0); ImageDraw.Draw(m).ellipse((0, 0, d - 1, d - 1), fill=255); f.putalpha(m)
    ring = Image.new('RGBA', (d + 20, d + 20), (0, 0, 0, 0)); ImageDraw.Draw(ring).ellipse((0, 0, d + 19, d + 19), fill=TURQ + (255,)); ring.alpha_composite(f, (10, 10))
    return ring

def compose(fr, t):
    if t >= SPEECH_END:  # end card
        lt = t - SPEECH_END; b = bg_navy(t)
        a = pop(lt, 0.0, 0.4); paste(b, logo(150), W / 2, 760, 0.7 + 0.3 * a, min(1, a * 2))
        paste(b, text_img('ولاء عملائك بمسحة واحدة', 62, WHITE), W / 2, 930, 1, seg(lt, 0.2, 0.5))
        c = pop(lt, 0.4); cta = rrect((700, 130), 65, TURQ + (255,)); ct(ImageDraw.Draw(cta), 350, 26, 'اكتب WScan بالتعليقات', F(52), NAVY)
        paste(b, shadow(cta), W / 2, 1130, 0.7 + 0.3 * c, min(1, c * 2))
        paste(b, text_img('وجرّبه مجاناً', 48, YEL, w=600), W / 2, 1280, 1, seg(lt, 0.7, 1.0))
        return b
    if 14.7 <= t < 15.34:  # logo flash on "WScan"
        return logo_card(t - 14.7)
    if 15.34 <= t < 21.24:  # product cutaway: booking -> loyalty -> lock screen, face PiP
        lt = t - 15.34; b = bg_navy(t)
        if t < 16.58: sc = scr_booking(seg(t, 15.5, 16.5))
        elif t < 18.04: sc = scr_loyalty(seg(t, 16.7, 17.8))
        else: sc = scr_lock(t - 18.04)
        k = seg(lt, 0, 0.3); ph = shadow(phone(sc))
        sw = 0
        for tp in (16.58, 18.04):
            if tp <= t < tp + 0.18: sw = 1 - (t - tp) / 0.18
        paste(b, ph, W / 2 + 60 * sw, 960 + 500 * (1 - k), 1.0, 1)
        paste(b, pip(fr, t, 0, 0), 190, 330, 0.8 + 0.2 * pop(lt, 0), k)
        caption(b, t, 1790)
        return b
    b = face_frame(fr, t)
    # hook: cover the old burned-in title with the branded one
    if t < 3.0:  # the source's own title box is on screen until 3.0s; cover it
        if t < 0.1: b.alpha_composite(Image.new('RGBA', (W, H), (255, 255, 255, int(220 * (1 - t / 0.1)))))
        band = rrect((1000, 230), 46, NAVY + (240,), outline=TURQ + (255,), width=5)
        if t < 1.7: paste(band, text_img('أخطر خسارة لصالونك', 92, WHITE, 0), 500, 115)
        else:
            k2 = pop(t, 1.7, 0.22); paste(band, caption_img('زبون راضي ونسيك', [('ونسيك', YEL)], 88), 500, 115, 0.8 + 0.2 * k2, min(1, k2 * 1.6))
        a = pop(t, 0.0, 0.3); paste(b, shadow(band), W / 2, 1745, 0.85 + 0.15 * a, min(1, a * 2))
    if 4.86 <= t < 8.38:  # the competitor wins the booking, then reminds him first
        k = seg(t, 5.3, 5.55) * (1 - seg(t, 6.9, 7.1)); paste(b, shadow(booked_notif()), W / 2, 190 - 260 * (1 - k), 1, k)
        k2 = seg(t, 6.98, 7.25) * (1 - seg(t, 8.15, 8.38)); paste(b, shadow(other_notif()), W / 2, 190 - 260 * (1 - k2), 1, k2)
    if 11.58 <= t < 14.08:  # what keeps you present: a reminder from YOUR salon
        k = seg(t, 12.2, 12.5) * (1 - seg(t, 13.8, 14.08)); paste(b, shadow(wscan_notif()), W / 2, 190 - 260 * (1 - k), 1, k)
    if 23.96 <= t < SPEECH_END:  # CTA
        k = seg(t, 24.0, 24.3)
        badge = rrect((520, 96), 48, YEL + (255,)); ct(ImageDraw.Draw(badge), 260, 16, 'جرّب WScan مجاناً', F(46), NAVY)
        paste(b, shadow(badge), W / 2, 190 - 260 * (1 - k), 0.8 + 0.2 * pop(t, 24.0), k)
        if t >= 25.9:
            k3 = seg(t, 25.9, 26.2); paste(b, shadow(comment_box(t - 25.9)), W / 2, 1450 + 300 * (1 - k3), 1, k3)
    if t >= 3.0: caption(b, t, 1745 if not (t >= 25.9) else 1810)
    for tp in (8.38, 21.24, 23.96):  # light flash transitions on topic shifts
        if tp <= t < tp + 0.08: b.alpha_composite(Image.new('RGBA', (W, H), (255, 255, 255, int(120 * (1 - (t - tp) / 0.08)))))
    return b

def chrome(b, t):
    if t < SPEECH_END and not (14.7 <= t < 15.34):
        chip = rrect((LOGO_SMALL.width + 40, LOGO_SMALL.height + 24), 34, NAVY + (190,)); chip.alpha_composite(LOGO_SMALL, (20, 12))
        pos = (40, 60) if (15.34 <= t < 21.24) is False else (W - chip.width - 40, 60)
        if (4.86 <= t < 8.38) or (11.58 <= t < 14.08) or t >= 23.96: pos = (40, 340)
        b.alpha_composite(chip, pos)
    d = ImageDraw.Draw(b); d.rectangle((0, 0, W, 10), fill=NAVY); d.rectangle((0, 0, int(W * t / DUR), 10), fill=TURQ)

def frames_iter():
    vf = 'fps=30,eq=contrast=1.04:saturation=1.08:brightness=0.01'
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', SRC, '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    last = None
    while True:
        buf = p.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        last = Image.frombuffer('RGB', (W, H), buf, 'raw', 'RGB', 0, 1); yield last
    while True: yield last

if PREVIEW:
    want = sorted(PREVIEW); cur = 0
    for f, img in enumerate(frames_iter()):
        t = f / FPS
        while cur < len(want) and t >= want[cur] - 1e-6:
            b = compose(img, want[cur]); chrome(b, want[cur]); b.convert('RGB').resize((360, 640)).save(f'pv_{want[cur]}.png'); cur += 1
        if cur >= len(want): break
    sys.exit(0)

AF = ('[1:a]aresample=44100,apad=whole_dur=%.2f,asplit=2[v1][v2];[2:a]volume=0.26[m];[m][v2]sidechaincompress=threshold=0.02:ratio=8:attack=15:release=350[md];'
      '[3:a]volume=0.5[s];[v1][md][s]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,atrim=0:%.2f[a]') % (DUR, DUR)
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
       '-i', SRC, '-i', MUSIC, '-i', SFX, '-filter_complex', AF, '-map', '0:v', '-map', '[a]',
       '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
       '-t', str(DUR), '-movflags', '+faststart', OUT]
pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
it = frames_iter()
for f in range(int(DUR * FPS)):
    t = f / FPS; b = compose(next(it), t); chrome(b, t); pr.stdin.write(b.convert('RGB').tobytes())
pr.stdin.close(); pr.wait(); print('done', pr.returncode)
