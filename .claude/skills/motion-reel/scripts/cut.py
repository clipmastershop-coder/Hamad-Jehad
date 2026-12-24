import argparse
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

from analyze import load_audio


def bar_edges(cues):
    start, fps = cues["start"], cues["fps"]
    return [start + f / fps for f in cues["downbeatFrames"]] + [start + cues["duration"]]


def stretches_of(spec, edges):
    stretches = []
    for part in spec.split(","):
        match = re.fullmatch(r"\s*(\d+)-(\d+)\s*", part)
        if not match:
            sys.exit(f"bars {part!r} is not <a>-<b>")
        a, b = int(match[1]), int(match[2])
        if not 0 <= a < b < len(edges):
            sys.exit(f"bars {part} outside 0-{len(edges) - 1}")
        stretches.append((edges[a], edges[b]))
    return stretches


def ramp(n):
    return np.sin(np.linspace(0, np.pi / 2, n))


def splice(audio, stretches, sr, overlap):
    first, last = (round(t * sr) for t in stretches[0])
    out = audio[:, first:last]
    joins = []
    for (_, cut), (start, end) in zip(stretches, stretches[1:]):
        first, last = round(start * sr), round(end * sr)
        n = 0 if start == cut else min(overlap, first, out.shape[1])
        keep = out.shape[1] - n
        joins.append((out.shape[1] / sr, cut, start))
        blend = out[:, keep:] * ramp(n)[::-1] + audio[:, first - n:first] * ramp(n)
        out = np.concatenate([out[:, :keep], blend, audio[:, first:last]], axis=1)
    return out, joins


def warn_inside_phrases(path, stretches):
    phrases = json.loads(Path(path).read_text(encoding="utf-8"))
    for t in sorted({t for stretch in stretches for t in stretch}):
        for p in phrases:
            if p["start"] < t < p["end"]:
                print(f"warning: cut at {t:.2f}s falls inside the sung phrase {p['start']:.2f}-{p['end']:.2f}s")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("audio")
    parser.add_argument("--cues", required=True)
    parser.add_argument("--bars", required=True)
    parser.add_argument("--out", required=True)
    parser.add_argument("--crossfade", type=float, default=0.03)
    parser.add_argument("--fade-out", type=float, default=0.0)
    parser.add_argument("--vocals")
    args = parser.parse_args()

    cues = json.loads(Path(args.cues).read_text(encoding="utf-8"))
    stretches = stretches_of(args.bars, bar_edges(cues))
    if args.vocals:
        warn_inside_phrases(args.vocals, stretches)

    audio, sr = load_audio(args.audio, 0.0, None)
    if audio.ndim == 1:
        audio = audio[np.newaxis, :]
    out, joins = splice(audio, stretches, sr, round(args.crossfade * sr))
    fade = min(round(args.fade_out * sr), out.shape[1])
    out[:, out.shape[1] - fade:] *= ramp(fade)[::-1]

    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    sf.write(args.out, out.T, sr)

    fps = cues["fps"]
    print(f"{out.shape[1] / sr:.3f}s  {len(stretches)} stretches  {sr} Hz  crossfade {args.crossfade}s  fade-out {args.fade_out}s")
    for at, cut, start in joins:
        print(f"  join at {at:.3f}s (frame {round(at * fps)} @ {fps}fps)  source {cut:.3f}s -> {start:.3f}s")


if __name__ == "__main__":
    main()
