import sys, subprocess
from PIL import Image

RENDER = '/tmp/claude-0/s/998059493088/scratchpad/vid/render.py'
SHEET, AUDIO, OUT, FRAMES = sys.argv[1:5]
sys.argv = ['render.py', SHEET, AUDIO, OUT]
src = open(RENDER).read()
exec(src[:src.index('SCENES = [')])  # brings W, H, FPS, S, SEG, P, caption, scene9, ICON, colors, helpers

CAPS = ['LOSING CUSTOMERS?', 'THEY NEVER CAME BACK', 'A SIMPLE SOLUTION', 'NO APP. NO PHONE NUMBER.',
        'RIGHT IN THEIR PHONE WALLET', 'REACH CUSTOMERS NEARBY', 'BRING THEM BACK', 'TURN VISITS INTO LOYALTY']
icon_small = ICON.resize((96, 94), Image.LANCZOS)

parts = ''.join(f'[1:a]atrim={max(0, a - 0.05):.3f}:{e + 0.12:.3f},asetpts=PTS-STARTPTS,adelay={int((p - 0.05 if a > 0 else p) * 1000)}:all=1[s{i}];'
                for i, ((a, e), p) in enumerate(zip(SEG, P)))
AF = parts + ''.join(f'[s{i}]' for i in range(9)) + 'amix=inputs=9:normalize=0,apad,atrim=0:45[a]'
cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
       '-i', AUDIO, '-filter_complex', AF, '-map', '0:v', '-map', '[a]',
       '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '19', '-preset', 'medium', '-c:a', 'aac', '-b:a', '192k',
       '-t', '45', '-movflags', '+faststart', OUT]
pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
N = int(45 * FPS); last = None; cur = -1; xf = None
for f in range(N):
    t = f / FPS
    i = max(k for k in range(9) if S[k] <= t)
    if i != cur: xf = last; cur = i
    lt = t - S[i]
    if i < 8:
        b = Image.open(f'{FRAMES}/f{f:05d}.jpg').convert('RGBA')
        if i >= 2: b.alpha_composite(icon_small, (W - 96 - 40, 60))
        caption(b, CAPS[i], lt)
    else:
        b = Image.new('RGBA', (W, H), NAVY + (255,))
        scene9(b, lt, S[9] - S[8])
    if xf is not None and lt < 0.25:
        b = Image.blend(xf, b, lt / 0.25)
    last = b
    pr.stdin.write(b.convert('RGB').tobytes())
pr.stdin.close(); pr.wait(); print('done', pr.returncode)
