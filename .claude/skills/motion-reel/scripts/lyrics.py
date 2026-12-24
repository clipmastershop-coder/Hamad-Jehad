import argparse
import json
import re
from pathlib import Path


def from_lrc(path, offset, fps, frames):
    stamped = []
    for raw in Path(path).read_text(encoding="utf-8").splitlines():
        text = re.sub(r"\[[^\]]*\]", "", raw).strip()
        for minutes, seconds in re.findall(r"\[(\d+):(\d+(?:\.\d+)?)\]", raw):
            stamped.append((int(minutes) * 60 + float(seconds) - offset, text))
    stamped.sort()
    lines = []
    for i, (start, text) in enumerate(stamped):
        end = stamped[i + 1][0] if i + 1 < len(stamped) else start + 4
        first, last = max(0, round(start * fps)), min(frames, round(end * fps))
        if text and last > 0 and first < frames:
            lines.append({"start": first, "end": last, "text": text, "words": []})
    return lines


def from_transcript(audio, fps, frames, model_size, language):
    from faster_whisper import WhisperModel

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(str(audio), word_timestamps=True, vad_filter=True, language=language)
    lines = []
    for segment in segments:
        words = [
            {"start": round(w.start * fps), "end": min(frames, round(w.end * fps)), "text": w.word.strip()}
            for w in segment.words or []
            if round(w.start * fps) < frames
        ]
        if words:
            lines.append({"start": words[0]["start"], "end": words[-1]["end"], "text": segment.text.strip(), "words": words})
    return lines


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--project", required=True)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--lrc")
    source.add_argument("--transcribe", action="store_true")
    parser.add_argument("--model", default="small")
    parser.add_argument("--language")
    args = parser.parse_args()

    project = Path(args.project)
    cues_path = project / "src" / "cues.json"
    cues = json.loads(cues_path.read_text(encoding="utf-8"))
    fps, frames = cues["fps"], cues["frames"]

    if args.lrc:
        lyrics = from_lrc(args.lrc, cues["start"], fps, frames)
    else:
        lyrics = from_transcript(project / "public" / cues["audio"], fps, frames, args.model, args.language)

    cues["lyrics"] = lyrics
    cues_path.write_text(json.dumps(cues), encoding="utf-8")
    for line in lyrics:
        print(f"{line['start']:>6}-{line['end']:<6} {len(line['text'].split())} words")
    print(f"{len(lyrics)} lines")


if __name__ == "__main__":
    main()
