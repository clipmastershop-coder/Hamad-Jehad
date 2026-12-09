import numpy as np, wave, sys
SR = 44100
OUT_MUSIC, OUT_SFX, DUR = sys.argv[1], sys.argv[2], float(sys.argv[3])
N = int(SR * DUR)
rng = np.random.default_rng(7)

def env_exp(n, tau): return np.exp(-np.arange(n) / (tau * SR))
def onepole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def add(buf, x, t, g=1.0):
    i = int(t * SR); j = min(len(buf), i + len(x))
    if i < len(buf) and j > i: buf[i:j] += g * x[:j - i]

# ---------- drums ----------
def kick():
    n = int(0.35 * SR); tt = np.arange(n) / SR
    f = 45 + 110 * np.exp(-tt * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env_exp(n, 0.12) * 1.0 + 0.3 * rng.standard_normal(n) * env_exp(n, 0.004)
def clap():
    n = int(0.25 * SR); x = np.zeros(n)
    for d in (0, 0.011, 0.022):
        i = int(d * SR); m = n - i; nz = rng.standard_normal(m); nz = nz - np.concatenate([[0], nz[:-1]]) * 0.6
        x[i:] += nz * env_exp(m, 0.05 if d == 0.022 else 0.008)
    return x * 0.5
def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR); nz = rng.standard_normal(n); hp = nz - np.concatenate([[0], nz[:-1]])
    return hp * env_exp(n, 0.05 if open_ else 0.012) * 0.22

# ---------- tonal ----------
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def saw(f, n):
    tt = np.arange(n) / SR; x = np.zeros(n)
    for k in range(1, 12): x += np.sin(2 * np.pi * f * k * tt) / k
    return x
def pluck(f, dur=0.35):
    n = int(dur * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * 2 * f * tt) + 0.25 * np.sin(2 * np.pi * 3 * f * tt))
    return x * env_exp(n, 0.09) * np.minimum(1, tt / 0.003)
def pad(fs, dur):
    n = int(dur * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for f in fs:
        for det in (-0.6, 0.6): x += np.sin(2 * np.pi * (f + det) * tt) + 0.3 * np.sin(2 * np.pi * 2 * (f + det) * tt)
    a = np.minimum(1, tt / 0.3) * np.minimum(1, (dur - tt) / 0.3)
    return x * a / len(fs)

BPM = 125; B = 60 / BPM; BAR = 4 * B
# chord progression (A minor): Am F C G
CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
ROOT = [33, 29, 36, 31]

music = np.zeros(N); bass = np.zeros(N); plk = np.zeros(N); pads = np.zeros(N)
K, CL = kick(), clap()
nbars = int(DUR / BAR) + 1
# energy map: intro groove, lift at logo (9.88), breakdown at CTA build, final hit
def section(t):
    if t < 0.0: return 0
    if t < 9.7: return 1
    if t < 25.0: return 2
    if t < 30.2: return 3
    return 4
for bar in range(nbars):
    t0 = bar * BAR; c = bar % 4
    for beat in range(4):
        t = t0 + beat * B; s = section(t)
        if t >= DUR: break
        if s in (1, 2, 3): add(music, K, t, 0.9)
        if s in (2, 3) and beat in (1, 3): add(music, CL, t, 0.8)
        if s == 1 and beat in (1, 3): add(music, CL, t, 0.45)
        for e in range(2):
            th = t + e * B / 2
            if s in (1, 2, 3): add(music, hat(open_=(e == 1 and s >= 2)), th, 0.9 if e else 0.5)
        if s == 2:
            for e in (1, 3): add(music, hat(), t + e * B / 4, 0.35)
        # bass: offbeat 8ths
        if s in (1, 2, 3):
            n = int(B / 2 * SR * 0.9); f = midi(ROOT[c] + 12)
            for e in range(2):
                note = saw(f, n) * env_exp(n, 0.12) * np.minimum(1, np.arange(n) / (0.004 * SR))
                add(bass, note, t + e * B / 2, 0.22 if e else 0.15)
        # arp plucks (16ths) in sections 2-3
        if s in (2, 3):
            for e in range(4):
                m = CH[c][(beat * 4 + e) % 3] + 12 * (1 if e % 2 else 0)
                add(plk, pluck(midi(m)), t + e * B / 4, 0.12)
    add(pads, pad([midi(m) for m in CH[c]], BAR), t0, 0.10 if section(t0) != 4 else 0)
bass = onepole_lp(bass, 600)
music += bass + plk + pads
# riser into the logo drop at 9.88 and into CTA at 25.3
def riser(dur):
    n = int(dur * SR); tt = np.arange(n) / SR; nz = rng.standard_normal(n)
    f = 200 + 1800 * (tt / dur) ** 2; tone = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return (0.25 * nz * (tt / dur) ** 2 + 0.15 * tone * (tt / dur))
add(music, riser(1.7), 9.88 - 1.7, 0.8)
# final sustained chord under end card
add(music, pad([midi(57), midi(60), midi(64), midi(69)], 1.8), 30.25, 0.25)
music = music / (np.max(np.abs(music)) + 1e-9) * 0.9

# ---------- SFX ----------
def whoosh(dur=0.45, up=True):
    n = int(dur * SR); tt = np.arange(n) / SR; nz = rng.standard_normal(n)
    sh = np.sin(np.pi * tt / dur) ** 2
    cut = np.linspace(400, 5000, n) if up else np.linspace(5000, 400, n)
    y = np.zeros(n); s = 0.0
    for i in range(n): a = np.exp(-2 * np.pi * cut[i] / SR); s = (1 - a) * nz[i] + a * s; y[i] = s
    return y * sh * 3.0
def impact():
    n = int(1.2 * SR); tt = np.arange(n) / SR
    f = 40 + 90 * np.exp(-tt * 12); boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 0.35)
    nz = rng.standard_normal(n) * env_exp(n, 0.06) * 0.6
    return (boom + nz) * 0.9
def pop():
    n = int(0.12 * SR); tt = np.arange(n) / SR; f = 900 * np.exp(-tt * 25) + 300
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(n, 0.03) * 0.7
def ding(f=1318.5):
    n = int(1.0 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2.76 * f * tt) * env_exp(n, 0.1)) * env_exp(n, 0.35) * 0.45
def click():
    n = int(0.04 * SR); return rng.standard_normal(n) * env_exp(n, 0.004) * 0.8
def shimmer(dur=1.2):
    n = int(dur * SR); x = np.zeros(n)
    for k, m in enumerate([81, 84, 88, 93]): seg_ = ding(midi(m)) * 0.5; i = int(k * 0.06 * SR); m_ = min(n - i, len(seg_)); x[i:i + m_] += seg_[:m_]
    return x
def cash():
    x = np.zeros(int(0.8 * SR)); x[:len(click())] += click(); d = ding(2093); x[int(0.03 * SR):int(0.03 * SR) + len(d)] += d[:len(x) - int(0.03 * SR)] * 0.8
    return x

sfx = np.zeros(N)
EV = [(0.0, impact(), 0.9), (0.0, whoosh(0.5, False), 0.6),
      (0.95, whoosh(0.35), 0.5), (1.06, pop(), 0.8), (2.16, pop(), 0.8), (2.82, ding(), 0.6),
      (4.05, whoosh(0.4, False), 0.5), (5.35, whoosh(0.45), 0.6), (7.95, whoosh(0.4, False), 0.5),
      (9.88, impact(), 1.0), (9.88, shimmer(), 0.6), (10.95, whoosh(0.35, False), 0.45),
      (12.86, impact(), 0.85), (13.3, whoosh(0.35), 0.5), (13.78, pop(), 0.8), (16.88, cash(), 0.8),
      (18.86, whoosh(0.35), 0.5), (19.56, pop(), 0.8), (22.6, impact(), 0.85), (22.6, cash(), 0.6), (24.38, pop(), 0.7),
      (25.25, whoosh(0.45), 0.6), (27.1, click(), 1.0), (27.12, ding(1760), 0.5), (29.4, pop(), 0.6),
      (30.27, impact(), 0.9), (30.27, shimmer(), 0.6)]
for t, x, g in EV: add(sfx, x, t, g)
sfx = sfx / (np.max(np.abs(sfx)) + 1e-9) * 0.9

def save(p, x):
    x = np.clip(x, -1, 1); st = np.stack([x, x], 1)
    with wave.open(p, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
save(OUT_MUSIC, music); save(OUT_SFX, sfx); print('ok')
