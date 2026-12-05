"""Check the pal voices made by make_voices.py (toy box lines, and the letters and words of Spell it): every line the page can say has a clip, each clip sits where its .json says
(sound inside, quiet just before and after), and, with --listen, a speech-to-text model hears the right words.
    py -3 tools/voice_check.py [--listen] [pal ...]"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent)); from make_voices import CAST, GAP, OUT, SR, page_lines
listen = "--listen" in sys.argv; pals = [a for a in sys.argv[1:] if a != "--listen"] or list(CAST)
words = lambda t: re.sub(r"[^a-z ]", "", t.lower().replace("-", " ")).split()
rms = lambda a: float(np.sqrt(np.mean(a ** 2))) if len(a) else 0.0
(lines, spell), bad = page_lines(), []
if listen:
    from faster_whisper import WhisperModel
    ear = WhisperModel("small.en", device="cpu", compute_type="int8")
def check(name, want_lines, gap):
    where = json.loads((OUT / f"{name}.json").read_text(encoding="utf-8"))
    pcm = lambda sr: np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(OUT / f"{name}.mp3"), "-f", "s16le", "-ac", "1", "-ar", str(sr), "-"],
                                                   capture_output=True, check=True).stdout, dtype=np.int16).astype(np.float32) / 32767
    a = pcm(SR); cut = lambda t0, t1: a[max(0, int(t0 * SR)):int(t1 * SR)]; g = gap / 3   # listen for quiet in the middle third of each gap
    miss = [t for t in want_lines if t not in where]; off = []
    for t, (at, dur) in where.items():
        if rms(cut(at, at + dur)) < 0.03 or (at > gap and rms(cut(at - 2 * g, at - g)) > 0.01) or rms(cut(at + dur + g, at + dur + 2 * g)) > 0.01: off.append(t)
    heard = ""
    if listen:
        said = words(" ".join(s.text for s in ear.transcribe(pcm(16000), language="en")[0])); want = [w for t in where if len(t) > 1 for w in words(t)]   # single letters are not words to it
        heard = f", heard {sum(w in said for w in want) * 100 // len(want)}% of the words"; lost = sorted({w for w in want if w not in said})
        if lost: heard += " (not: " + " ".join(lost[:40]) + ")"
    print(f"{name:16} {len(where)} clips, missing {len(miss)}, out of place {len(off)}{heard}", *(miss + off)[:4], flush=True); return miss + off
for pal in pals: bad += check(pal, lines[pal], GAP) + check(pal + "-spell", spell, 0.15)
sys.exit(1 if bad else 0)
