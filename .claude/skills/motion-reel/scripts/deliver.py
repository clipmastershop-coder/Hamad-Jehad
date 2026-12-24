import argparse
import re
import subprocess
import sys
import time
from pathlib import Path

import imageio_ffmpeg
import numpy as np

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
MATRICES = {"bt709": "709", "bt470bg": "470bg", "smpte170m": "170m", "bt2020nc": "2020_ncl", "bt2020c": "2020_cl"}
BT709 = ("tv", "bt709", "bt709", "bt709")
BG_TOLERANCE = 3
MAX_MEAN_DIFF = 2.0
LOOP_LIMIT = 12.0
SEAM_BLOCK = 32


def ffmpeg(*args):
    result = subprocess.run([FFMPEG, "-hide_banner", "-nostdin", *map(str, args)], capture_output=True)
    return result.returncode, result.stdout, result.stderr.decode(errors="replace")


def streams_of(path):
    _, out, err = ffmpeg("-i", path, "-map", "0:v:0?", "-map", "0:a:0?", "-f", "framecrc", "-")
    text = out.decode(errors="replace")
    kinds = dict(re.findall(r"#media_type (\d+): (\w+)", text))
    bases = {i: int(n) / int(d) for i, n, d in re.findall(r"#tb (\d+): (\d+)/(\d+)", text)}
    streams = {}
    for index, pts, duration in re.findall(r"^\s*(\d+),\s*-?\d+,\s*(-?\d+),\s*(\d+),", text, re.M):
        stream = streams.setdefault(kinds[index], {"frames": 0, "end": 0.0})
        stream["frames"] += 1
        stream["end"] = max(stream["end"], (int(pts) + int(duration)) * bases[index])
    codec = re.search(r"Stream #0:\d+.*?: Audio: (\w+)", err)
    if "audio" in streams and codec:
        streams["audio"]["codec"] = codec[1]
    return streams


def frames_at(path, indices):
    wanted = sorted(set(indices))
    select = "+".join(f"eq(n\\,{i})" for i in wanted)
    _, out, err = ffmpeg(
        "-i", path, "-map", "0:v:0",
        "-vf", f"select={select},showinfo,scale=flags=accurate_rnd+full_chroma_int,format=rgb24",
        "-fps_mode", "passthrough", "-frames:v", len(wanted), "-f", "rawvideo", "-",
    )
    tags = re.findall(r"color_range:(\S+) color_space:(\S+) color_primaries:(\S+) color_trc:(\S+)", err)
    size = re.search(r"\bs:(\d+)x(\d+)", err)
    if not size:
        return {}, tags
    width, height = int(size[1]), int(size[2])
    count = len(out) // (width * height * 3)
    images = np.frombuffer(out[: count * width * height * 3], np.uint8).reshape(count, height, width, 3).astype(np.int16)
    return dict(zip(wanted, images)), tags


def zscale(tags, matrix, value_range):
    source_range = "full" if tags[0] == "pc" else "limited"
    source_matrix = MATRICES.get(tags[1], "470bg")
    return (
        f"zscale=matrixin={source_matrix}:rangein={source_range}:matrix={matrix}:range={value_range}"
        ":primariesin=709:primaries=709:transferin=709:transfer=709"
    )


def encode(target, *args):
    started = time.monotonic()
    code, _, err = ffmpeg("-y", *args, target)
    if code:
        sys.exit(f"ffmpeg failed writing {target.name}:\n" + "\n".join(err.strip().splitlines()[-5:]))
    print(f"{target.name}  {target.stat().st_size / 1e6:.1f} MB  {time.monotonic() - started:.0f}s")


def mean_diff(a, b):
    return float(np.abs(a - b).mean()) if a.shape == b.shape else float("inf")


def seam_diff(a, b):
    if a.shape != b.shape:
        return float("inf")
    d = np.abs(a - b).mean(axis=2)
    h, w = d.shape[0] // SEAM_BLOCK * SEAM_BLOCK, d.shape[1] // SEAM_BLOCK * SEAM_BLOCK
    return float(d[:h, :w].reshape(h // SEAM_BLOCK, SEAM_BLOCK, w // SEAM_BLOCK, SEAM_BLOCK).mean(axis=(1, 3)).max())


def corner_colour(image):
    size = max(4, min(image.shape[:2]) // 40)
    patches = [image[:size, :size], image[:size, -size:], image[-size:, :size], image[-size:, -size:]]
    return np.median(np.concatenate([p.reshape(-1, 3) for p in patches]), axis=0).round().astype(int)


def hex_colour(value):
    digits = value.lstrip("#")
    if len(digits) != 6:
        raise ValueError(value)
    return np.array([int(digits[i:i + 2], 16) for i in (0, 2, 4)])


def as_hex(colour):
    return "#" + "".join(f"{int(c):02x}" for c in colour)


def check(path, reference, first, expect_audio, bg, loop):
    streams = streams_of(path)
    video, audio = streams.get("video"), streams.get("audio")
    if not video:
        return [f"{path.name}: no decodable video stream"]
    last = video["frames"] - 1
    images, tags = frames_at(path, [0, last])
    failures = []
    report = [f"video {video['end']:.3f}s"]
    if abs(video["end"] - reference["video"]["end"]) > 0.1:
        failures.append(f"{path.name}: video lasts {video['end']:.3f}s, master {reference['video']['end']:.3f}s")
    if audio:
        report.append(f"audio {audio['end']:.3f}s")
    if expect_audio and not audio:
        failures.append(f"{path.name}: audio track missing")
    elif expect_audio and abs(audio["end"] - reference["audio"]["end"]) > 0.1:
        failures.append(f"{path.name}: audio lasts {audio['end']:.3f}s, master {reference['audio']['end']:.3f}s")
    elif audio and not expect_audio:
        failures.append(f"{path.name}: has an audio track, expected none")
    found = "/".join(tags[0]) if tags else "unreadable"
    report.append(found)
    if not tags or tuple(tags[0]) != BT709:
        failures.append(f"{path.name}: colour tags {found}, expected {'/'.join(BT709)}")
    if 0 not in images:
        return failures + [f"{path.name}: frame 0 did not decode"]
    diff = mean_diff(images[0], first)
    report.append(f"frame 0 vs master {diff:.2f}")
    if diff > MAX_MEAN_DIFF:
        failures.append(f"{path.name}: frame 0 differs from the master by {diff:.2f} (limit {MAX_MEAN_DIFF})")
    if bg is not None:
        colour = corner_colour(images[0])
        report.append(f"corner {as_hex(colour)}")
        if np.abs(colour - bg).max() > BG_TOLERANCE:
            failures.append(f"{path.name}: frame 0 corner is {as_hex(colour)}, expected {as_hex(bg)} (tolerance {BG_TOLERANCE})")
    if loop and last not in images:
        failures.append(f"{path.name}: last frame {last} did not decode")
    elif loop:
        seam = seam_diff(images[last], images[0])
        report.append(f"loop {seam:.2f}")
        if seam > LOOP_LIMIT:
            failures.append(f"{path.name}: last frame differs from frame 0 by {seam:.2f} (limit {LOOP_LIMIT})")
    print(f"  {path.name}  " + "  ".join(report))
    return failures


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("master")
    parser.add_argument("--out", required=True)
    parser.add_argument("--bg", type=hex_colour)
    parser.add_argument("--loop", action="store_true")
    parser.add_argument("--muted", action="store_true")
    parser.add_argument("--poster-frame", type=int)
    args = parser.parse_args()

    master = Path(args.master)
    out = Path(args.out)
    reference = streams_of(master)
    if "video" not in reference:
        sys.exit(f"no decodable video stream in {master}")
    last = reference["video"]["frames"] - 1
    poster_frame = last // 2 if args.poster_frame is None else args.poster_frame
    if not 0 <= poster_frame <= last:
        sys.exit(f"--poster-frame must be between 0 and {last}")
    images, tags = frames_at(master, [0, poster_frame, last])
    if len(images) < len({0, poster_frame, last}) or not tags:
        sys.exit(f"could not decode frames 0, {poster_frame} and {last} of {master}")
    audio = reference.get("audio")
    print(f"master {last + 1} frames  video {reference['video']['end']:.3f}s  " + (f"audio {audio['end']:.3f}s" if audio else "no audio"))
    print(f"master colour {'/'.join(tags[0])}  corner {as_hex(corner_colour(images[0]))}" + (f"  loop {seam_diff(images[last], images[0]):.2f}" if args.loop else ""))

    out.mkdir(parents=True, exist_ok=True)
    web, muted, webm, poster = (out / f"{master.stem}{suffix}" for suffix in ("-web.mp4", "-muted.mp4", "-web.webm", "-poster.jpg"))
    convert = zscale(tags[0], "709", "limited") + ",format=yuv420p"
    aac = ["-c:a", "copy"] if audio and audio.get("codec") == "aac" else ["-c:a", "aac", "-b:a", "256k"]
    encode(web, "-i", master, "-map", "0:v:0", "-map", "0:a:0?", "-vf", convert, "-c:v", "libx264", "-preset", "slow", "-crf", "18", *aac, "-movflags", "+faststart")
    if args.muted:
        encode(muted, "-i", web, "-map", "0:v:0", "-c", "copy", "-movflags", "+faststart")
    encode(webm, "-i", master, "-map", "0:v:0", *([] if args.muted else ["-map", "0:a:0?"]), "-vf", convert, "-c:v", "libvpx-vp9", "-crf", "31", "-b:v", "0", "-row-mt", "1", "-c:a", "libopus", "-b:a", "160k")
    encode(poster, "-i", master, "-map", "0:v:0", "-vf", f"select=eq(n\\,{poster_frame}),{zscale(tags[0], '470bg', 'full')},format=yuvj420p", "-fps_mode", "passthrough", "-frames:v", 1, "-q:v", 2, "-update", 1)

    print("verify")
    failures = check(web, reference, images[0], bool(audio), args.bg, args.loop)
    if args.muted:
        failures += check(muted, reference, images[0], False, args.bg, args.loop)
    failures += check(webm, reference, images[0], bool(audio) and not args.muted, args.bg, args.loop)
    stills, _ = frames_at(poster, [0])
    poster_diff = mean_diff(stills[0], images[poster_frame]) if 0 in stills else float("inf")
    print(f"  {poster.name}  frame {poster_frame}  vs master {poster_diff:.2f}")
    if poster_diff > MAX_MEAN_DIFF:
        failures.append(f"{poster.name}: differs from master frame {poster_frame} by {poster_diff:.2f} (limit {MAX_MEAN_DIFF})")
    if failures:
        sys.exit("FAILED\n" + "\n".join(failures))
    print("all checks passed")


if __name__ == "__main__":
    main()
