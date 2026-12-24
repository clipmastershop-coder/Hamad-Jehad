import argparse
import json
import subprocess
import tempfile
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

HOP = 512
SR = 22050


def frames_of(times, fps, limit):
    return sorted({int(round(t * fps)) for t in times if 0 <= int(round(t * fps)) < limit})


def peak_times(envelope, keep_percentile):
    peaks = librosa.onset.onset_detect(onset_envelope=envelope, sr=SR, hop_length=HOP, backtrack=False)
    if len(peaks) == 0:
        return []
    strengths = envelope[peaks]
    floor = np.percentile(strengths, keep_percentile)
    return librosa.frames_to_time(peaks[strengths >= floor], sr=SR, hop_length=HOP).tolist()


def band_envelope(spectrum, freqs, low, high):
    band = spectrum[(freqs >= low) & (freqs < high)]
    return librosa.onset.onset_strength(S=librosa.amplitude_to_db(band, ref=np.max), sr=SR, hop_length=HOP)


def energy_per_frame(y, fps, frames):
    rms = librosa.feature.rms(y=y, hop_length=HOP)[0]
    times = librosa.times_like(rms, sr=SR, hop_length=HOP)
    curve = np.interp(np.arange(frames) / fps, times, rms)
    width = max(1, int(fps * 0.25))
    curve = np.convolve(curve, np.ones(width) / width, mode="same")
    top = np.percentile(curve, 95) or 1.0
    return np.clip(curve / top, 0, 1)


def sections_of(y, beats, downbeats, duration, fps, frames, energy):
    chroma = librosa.feature.chroma_cqt(y=y, sr=SR, hop_length=HOP)
    mfcc = librosa.feature.mfcc(y=y, sr=SR, hop_length=HOP, n_mfcc=13)
    features = np.vstack([librosa.util.normalize(chroma, axis=1), librosa.util.normalize(mfcc, axis=1)])
    count = int(np.clip(duration // 8 + 1, 2, 16))
    if len(beats) >= count * 2:
        beat_idx = librosa.time_to_frames(beats, sr=SR, hop_length=HOP)
        synced = librosa.util.sync(features, beat_idx)
        bounds = librosa.segment.agglomerative(synced, count)
        starts = [0.0] + [float(beats[max(0, b - 1)]) for b in bounds if b > 0]
    else:
        bounds = librosa.segment.agglomerative(features, count)
        starts = librosa.frames_to_time(bounds, sr=SR, hop_length=HOP).tolist()
    if len(downbeats):
        starts = [0.0] + [float(downbeats[np.argmin(np.abs(np.asarray(downbeats) - s))]) for s in starts[1:]]
    edges = sorted({int(round(s * fps)) for s in starts if s * fps < frames - fps})
    edges = [e for i, e in enumerate(edges) if i == 0 or e - edges[i - 1] >= fps]
    if not edges or edges[0] != 0:
        edges = [0] + edges
    edges.append(frames)
    means = [float(energy[a:b].mean()) for a, b in zip(edges, edges[1:])]
    low, high = np.percentile(means, [33, 66]) if len(means) > 2 else (0.33, 0.66)
    return [
        {"start": a, "end": b, "energy": round(m, 3), "level": "low" if m <= low else "high" if m > high else "mid"}
        for a, b, m in zip(edges, edges[1:], means)
    ]


def beat_grid(onset_env, forced_bpm):
    if forced_bpm:
        tempo, beats = librosa.beat.beat_track(onset_envelope=onset_env, sr=SR, hop_length=HOP, bpm=forced_bpm, units="time")
        return float(np.atleast_1d(tempo)[0]), np.asarray(beats, dtype=float)
    tempo, beats = librosa.beat.beat_track(onset_envelope=onset_env, sr=SR, hop_length=HOP, units="time")
    tempo = float(np.atleast_1d(tempo)[0])
    if 0 < tempo < 90:
        print(f"tempo detected as {tempo:.2f}, folded to {tempo * 2:.2f}; re-run with --bpm {tempo:.2f} if the song is really that slow")
        return beat_grid(onset_env, tempo * 2)
    return tempo, np.asarray(beats, dtype=float)


def beat_bpm(beats, tempo):
    if len(beats) < 2:
        return tempo
    gaps = np.diff(beats)
    index = np.concatenate([[0], np.cumsum(np.round(gaps / np.median(gaps)))])
    return float(60 / np.polyfit(index, beats, 1)[0])


def load_audio(path, start, duration):
    try:
        return librosa.load(path, sr=None, mono=False, offset=start, duration=duration)
    except Exception:
        import imageio_ffmpeg

        with tempfile.TemporaryDirectory() as tmp:
            wav = Path(tmp) / "decoded.wav"
            subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", str(path), str(wav)], check=True)
            return librosa.load(wav, sr=None, mono=False, offset=start, duration=duration)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("audio")
    parser.add_argument("--project", required=True)
    parser.add_argument("--start", type=float, default=0.0)
    parser.add_argument("--duration", type=float)
    parser.add_argument("--bpm", type=float)
    parser.add_argument("--fps", type=int, default=60)
    parser.add_argument("--width", type=int, required=True)
    parser.add_argument("--height", type=int, required=True)
    args = parser.parse_args()

    project = Path(args.project)
    (project / "public").mkdir(parents=True, exist_ok=True)
    (project / "src").mkdir(parents=True, exist_ok=True)

    audio, native_sr = load_audio(args.audio, args.start, args.duration)
    if audio.ndim == 1:
        audio = audio[np.newaxis, :]
    sf.write(project / "public" / "song.wav", audio.T, native_sr)

    y = librosa.resample(librosa.to_mono(audio), orig_sr=native_sr, target_sr=SR)
    duration = len(y) / SR
    fps = args.fps
    frames = int(round(duration * fps))

    onset_env = librosa.onset.onset_strength(y=y, sr=SR, hop_length=HOP)
    tempo, beats = beat_grid(onset_env, args.bpm)

    downbeats = beats
    if len(beats) >= 8:
        strength = onset_env[np.minimum(librosa.time_to_frames(beats, sr=SR, hop_length=HOP), len(onset_env) - 1)]
        phase = int(np.argmax([strength[k::4].mean() for k in range(4)]))
        downbeats = beats[phase::4]

    spectrum = np.abs(librosa.stft(y, hop_length=HOP))
    freqs = librosa.fft_frequencies(sr=SR)
    energy = energy_per_frame(y, fps, frames)

    cues = {
        "source": Path(args.audio).name,
        "start": args.start,
        "audio": "song.wav",
        "fps": fps,
        "width": args.width,
        "height": args.height,
        "frames": frames,
        "duration": round(duration, 3),
        "bpm": round(beat_bpm(beats, tempo), 2),
        "beatFrames": frames_of(beats, fps, frames),
        "downbeatFrames": frames_of(downbeats, fps, frames),
        "hits": {
            "strong": frames_of(peak_times(onset_env, 75), fps, frames),
            "low": frames_of(peak_times(band_envelope(spectrum, freqs, 20, 150), 50), fps, frames),
            "high": frames_of(peak_times(band_envelope(spectrum, freqs, 5000, 11000), 50), fps, frames),
        },
        "sections": sections_of(y, beats, downbeats, duration, fps, frames, energy),
        "energy": [round(float(e), 3) for e in energy],
    }
    (project / "src" / "cues.json").write_text(json.dumps(cues), encoding="utf-8")

    print(f"{cues['duration']}s  {frames} frames @ {fps}fps  {args.width}x{args.height}  bpm {cues['bpm']}")
    print(f"beats {len(cues['beatFrames'])}  downbeats {len(cues['downbeatFrames'])}  strong {len(cues['hits']['strong'])}  low {len(cues['hits']['low'])}  high {len(cues['hits']['high'])}")
    for s in cues["sections"]:
        print(f"  section {s['start']:>6}-{s['end']:<6} {s['level']:<4} energy {s['energy']}")


if __name__ == "__main__":
    main()
