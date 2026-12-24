#!/usr/bin/env python3
"""Check a reel and its caption before publishing.
Usage: check.py [--caption caption.txt] [--video reel.mp4] [--max-seconds 90]
Exit code 1 if anything must be fixed. WARN lines need a human decision."""
import argparse, json, re, subprocess, sys

NOTES = [
    r"نص على غلاف", r"غلاف الريل", r"[أا]ول تعليق", r"تعليق تثب", r"نسخة قصيرة",
    r"النسخة\s*[0-9٠-٩]", r"على الشاشة\s*:", r"^\s*\**\s*الكابشن\s*\**\s*:", r"جاهز للنسخ",
    r"لتيك توك\s*:", r"إذا بدك تستخدمه", r"pinned comment", r"cover text", r"on-screen text",
    r"^\s*\**\s*caption\s*\**\s*:",
]
PLACEHOLDER = r"\{\{.*?\}\}|\[[^\]\n]{2,40}\]|TODO|XXX|lorem ipsum"
NUMBER_CLAIM = r"[0-9٠-٩]+([.,٫][0-9٠-٩]+)?\s*[%٪]|[%٪]\s*[0-9٠-٩]+|[0-9٠-٩]+\s*(أضعاف|اضعاف|بالمية|بالمئة)"
PROMISE = r"مضمون|نضمن|بضمن لك|guaranteed"

fails, warns = [], []

def caption(text):
    if not text.strip():
        fails.append("caption is empty")
    for p in NOTES:
        for m in re.finditer(p, text, re.M | re.I):
            line = text[text.rfind("\n", 0, m.start()) + 1:].split("\n")[0].strip()
            fails.append(f"internal note in caption: {line[:80]}")
    if re.search(r"\*\*|^\s*>|^#{1,6} |`", text, re.M):
        fails.append("markdown marks (** > # `) would show as plain characters")
    for m in re.finditer(PLACEHOLDER, text, re.I):
        fails.append(f"placeholder left in: {m.group(0)}")
    for m in re.finditer(NUMBER_CLAIM, text):
        warns.append(f"number claim needs proof: {m.group(0)}")
    for m in re.finditer(PROMISE, text, re.I):
        warns.append(f"promise needs proof: {m.group(0)}")
    if len(text) > 2200:
        fails.append(f"caption is {len(text)} characters; Instagram allows 2200")
    tags = re.findall(r"(?<!\w)#\w+", text)
    if len(tags) > 30:
        fails.append(f"{len(tags)} hashtags; Instagram allows 30")

def video(path, max_seconds):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", path],
                         capture_output=True, text=True)
    if out.returncode:
        fails.append(f"cannot read video: {out.stderr.strip()[:120]}")
        return
    d = json.loads(out.stdout)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in d["streams"] if s["codec_type"] == "audio"), None)
    sec = float(d["format"].get("duration", 0))
    if not v:
        fails.append("no picture in the file")
    elif (v["width"], v["height"]) != (1080, 1920):
        fails.append(f"size is {v['width']}x{v['height']}, expected 1080x1920")
    if sec > max_seconds:
        warns.append(f"{sec:.0f} s long (limit set to {max_seconds})")
    if not a:
        fails.append("no sound")
        return
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    summary = log[log.rfind("Summary:"):]
    i = re.search(r"I:\s*(-?[\d.]+|-inf) LUFS", summary)
    p = re.search(r"Peak:\s*(-?[\d.]+|-inf) dBFS", summary)
    if not i:
        fails.append("could not measure loudness")
        return
    lufs = float(i.group(1))
    print(f"INFO  {sec:.1f} s, {lufs} LUFS, peak {p.group(1) if p else '?'} dBFS")
    if lufs < -40:
        fails.append("sound is practically silent")
    elif abs(lufs + 14) > 2:
        warns.append(f"loudness {lufs} LUFS; target is -14")
    if p and float(p.group(1)) > -0.5:
        warns.append(f"peak {p.group(1)} dBFS may distort; target -1.5")

ap = argparse.ArgumentParser()
ap.add_argument("--caption"); ap.add_argument("--video"); ap.add_argument("--max-seconds", type=float, default=90)
o = ap.parse_args()
if not (o.caption or o.video):
    ap.error("give --caption, --video or both")
if o.caption:
    caption(open(o.caption, encoding="utf-8").read())
if o.video:
    video(o.video, o.max_seconds)
for w in warns: print("WARN ", w)
for f in dict.fromkeys(fails): print("FAIL ", f)
print("RESULT", "fix before publishing" if fails else "automatic checks passed")
sys.exit(1 if fails else 0)
