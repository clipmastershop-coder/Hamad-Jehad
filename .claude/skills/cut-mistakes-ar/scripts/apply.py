#!/usr/bin/env python3
"""Remove approved spans from a video and re-time its words.
Usage: apply.py take.mp4 words.json cuts.json --out clean.mp4"""
import argparse, json, os, subprocess
from fractions import Fraction

p = argparse.ArgumentParser()
for a in ("video", "words", "cuts"): p.add_argument(a)
p.add_argument("--out", required=True); p.add_argument("--lead", type=float, default=.03, help="seconds kept before each word")
o = p.parse_args()
if os.path.exists(o.out): raise SystemExit(f"{o.out} exists; choose another name")
info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", o.video], capture_output=True, text=True, check=True).stdout)
v = next(s for s in info["streams"] if s["codec_type"] == "video")
if not any(s["codec_type"] == "audio" for s in info["streams"]): raise SystemExit("the video has no sound")
if v.get("color_transfer") in ("smpte2084", "arib-std-b67"): raise SystemExit("HDR footage: convert it to SDR first")
rate = Fraction(v["avg_frame_rate"]); fps = float(rate); dur = float(info["format"]["duration"])
snap = lambda t: round(max(0, min(dur, t)) * fps) / fps   # whole frames keep picture and sound together

spans = []
for c in sorted(json.load(open(o.cuts, encoding="utf-8"))["cuts"], key=lambda c: c["start"]):
    if c["end"] <= c["start"]: raise SystemExit(f"bad cut {c}")
    a, b = snap(c["start"] - o.lead), snap(c["end"] - o.lead)
    if spans and a <= spans[-1][1]: spans[-1][1] = max(b, spans[-1][1])
    else: spans.append([a, b])
if not spans: raise SystemExit("no cuts given")
keep, t = [], 0
for a, b in spans + [[dur, dur]]:
    if a - t > 1 / fps: keep.append((t, a))
    t = b
if not keep: raise SystemExit("these cuts remove everything")

n = len(keep)
g = [f"[0:v]fps={rate},split={n}" + "".join(f"[i{k}]" for k in range(n)), f"[0:a]asplit={n}" + "".join(f"[j{k}]" for k in range(n))]
for k, (a, b) in enumerate(keep):
    g.append(f"[i{k}]trim={a:.6f}:{b:.6f},setpts=PTS-STARTPTS[v{k}]")
    # 12 ms fades stop clicks at the joins
    g.append(f"[j{k}]atrim={a:.6f}:{b:.6f},asetpts=PTS-STARTPTS,afade=t=in:d=0.012,afade=t=out:st={max(0, b - a - .012):.6f}:d=0.012[a{k}]")
g.append("".join(f"[v{k}][a{k}]" for k in range(n)) + f"concat=n={n}:v=1:a=1[v][a]")
subprocess.run(["ffmpeg", "-v", "error", "-n", "-i", o.video, "-filter_complex", ";".join(g), "-map", "[v]", "-map", "[a]", "-c:v", "libx264",
                "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", o.out], check=True)

d = json.load(open(o.words, encoding="utf-8")); out = []
for w in d["words"]:
    if w.get("start") is None: continue
    mid = (w["start"] + w["end"]) / 2; base = 0
    for a, b in keep:
        if a <= mid < b:
            out.append({**w, "start": round(base + max(w["start"], a) - a, 3), "end": round(base + min(w["end"], b) - a, 3)}); break
        base += b - a
name = os.path.splitext(o.out)[0] + ".words.json"
json.dump({"words": out}, open(name, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"removed {sum(b - a for a, b in spans):.2f} s in {len(spans)} cuts: {dur:.2f} s -> {sum(b - a for a, b in keep):.2f} s\n{o.out}\n{name}")
