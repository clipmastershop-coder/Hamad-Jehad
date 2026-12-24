import argparse
import json
from pathlib import Path


def phrases_of(audio, fps, model_size, language):
    from faster_whisper import WhisperModel

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments, _ = model.transcribe(str(audio), word_timestamps=True, vad_filter=False, condition_on_previous_text=False, temperature=0, language=language)
    phrases = []
    for segment in segments:
        words = [w for w in segment.words or [] if w.end > w.start]
        if words:
            phrases.append({
                "start": round(words[0].start * fps),
                "end": round(words[-1].end * fps),
                "words": len(words),
                "wordFrames": [round(w.start * fps) for w in words],
            })
    return phrases


def main():
    parser = argparse.ArgumentParser()
    target = parser.add_mutually_exclusive_group(required=True)
    target.add_argument("--project")
    target.add_argument("--song")
    parser.add_argument("--model", default="small")
    parser.add_argument("--language")
    parser.add_argument("--out")
    args = parser.parse_args()

    if args.song:
        phrases = [{"start": p["start"] / 1000, "end": p["end"] / 1000, "words": p["words"]} for p in phrases_of(args.song, 1000, args.model, args.language)]
        for p in phrases:
            start, end = round(p["start"]), round(p["end"])
            print(f"  {start // 60}:{start % 60:02d}-{end // 60}:{end % 60:02d}  {p['words']} words")
        if args.out:
            Path(args.out).parent.mkdir(parents=True, exist_ok=True)
            Path(args.out).write_text(json.dumps(phrases), encoding="utf-8")
        return

    project = Path(args.project)
    cues_path = project / "src" / "cues.json"
    cues = json.loads(cues_path.read_text(encoding="utf-8"))
    fps = cues["fps"]
    cues["vocals"] = phrases_of(project / "public" / cues["audio"], fps, args.model, args.language)
    cues_path.write_text(json.dumps(cues), encoding="utf-8")
    for i, p in enumerate(cues["vocals"]):
        print(f"  {i:>2} frames {p['start']:>5}-{p['end']:<5} {p['start'] / fps:6.2f}-{p['end'] / fps:6.2f}s  {p['words']} words")
    print(f"{len(cues['vocals'])} vocal phrases")


if __name__ == "__main__":
    main()
