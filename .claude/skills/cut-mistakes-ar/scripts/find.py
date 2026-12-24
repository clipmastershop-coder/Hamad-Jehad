#!/usr/bin/env python3
"""Propose cuts for repeated or restarted Arabic speech. Proposes only; never cuts.
Usage: find.py words.json [--out candidates.json] [--max-gap 20]"""
import argparse, difflib, json, re, unicodedata

FILLERS = re.compile(r"^(ا+|ا*م{2,}|اه+|ه?م{2,}|ا+ه+م*|e+h*|u+[hm]+)$")
# doubled on purpose in everyday speech
EMPHASIS = {"كتير", "كثير", "شوي", "لا", "جدا", "واحد", "وحده", "خطوه", "يوم", "هلا", "يلا", "اي", "ابدا", "بس"}

def norm(t):
    t = "".join(c for c in unicodedata.normalize("NFKC", t) if not unicodedata.combining(c)).replace("ـ", "")
    t = re.sub("[أإآٱ]", "ا", t).replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")
    return re.sub(r"[^\w]", "", t).lower()

def same(a, b):
    if a == b: return True
    return min(len(a), len(b)) >= 4 and difflib.SequenceMatcher(None, a, b).ratio() >= .85

def load(path):
    out = []
    for w in json.load(open(path, encoding="utf-8"))["words"]:
        if w.get("type", "word") != "word" or w.get("start") is None: continue
        n = norm(w["text"])
        if n: out.append(dict(text=w["text"].strip(), n=n, start=float(w["start"]), end=float(w["end"])))
    return out

def find(W, max_gap=20):
    C, i = [], 0
    txt = lambda a, b: " ".join(w["text"] for w in W[max(0, a):b])
    def add(kind, a, b, advice, why):
        C.append(dict(type=kind, recommend=advice, start=round(W[a]["start"], 3),
                      end=round(W[b]["start"] if b < len(W) else W[b - 1]["end"], 3),
                      removes=txt(a, b), keeps=txt(b, b + 8), context=txt(a - 5, b + 8), why=why))
    while i < len(W):
        if FILLERS.match(W[i]["n"]):
            add("filler", i, i + 1, "cut", "hesitation sound"); i += 1; continue
        best = None
        for j in range(i + 1, min(len(W), i + 45)):
            if W[j]["start"] - W[i]["end"] > max_gap: break
            k = 0
            while i + k < j and j + k < len(W) and same(W[i + k]["n"], W[j + k]["n"]): k += 1
            # touching repeats count at any length; a restart further on needs three matching words
            if k and (i + k == j or k >= 3): best = (j, k)  # the last restart wins: keep the last take
        # a cut-off word: "الزب.. الزبون"
        if not best and i + 1 < len(W):
            a, b = W[i]["n"], W[i + 1]["n"]
            if 2 <= len(a) < len(b) and b.startswith(a) and re.search(r"[-–…]|\.\.", W[i]["text"]): best = (i + 1, 0)
        if not best: i += 1; continue
        j, k = best
        if j == i + 1:
            emph = W[i]["n"] in EMPHASIS
            add("stutter", i, j, "review" if emph else "cut", "may be emphasis" if emph else "same word twice or cut off")
        else:
            whole = i + k == j
            add("repeat" if whole else "restart", i, j, "cut" if k >= 3 else "review", f"{k} opening words said again")
        i = j
    return C

if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("words"); p.add_argument("--out"); p.add_argument("--max-gap", type=float, default=20)
    o = p.parse_args(); W = load(o.words)
    if not W: raise SystemExit("no timed words in the file")
    C = find(W, o.max_gap)
    for n, c in enumerate(C, 1):
        print(f"{n}. [{c['recommend']}] {c['type']} {c['start']:.2f}-{c['end']:.2f}s ({c['why']})\n   removes: {c['removes']}\n   keeps:   {c['keeps']}\n   context: {c['context']}")
    print(f"{len(C)} candidates in {len(W)} words. Review each one before cutting.")
    if o.out: json.dump({"candidates": C}, open(o.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
