"""Record every pal's toy box lines in its own voice: app/sounds/voice/<pal>.mp3 (all its lines, a short gap between each)
and <pal>.json (line -> [start, seconds]), and the same pair as <pal>-spell for the letters and words of Spell it.
The lines come from the built page (PLAY.lines, PLAY.spellLines), the voices from Kokoro, a free
text-to-speech model that runs on this computer, raised in pitch so they sound young.

    py -3 build.py; py -3 tools/make_voices.py [pal ...]; py -3 build.py      (after changing a line or a voice)

Needs kokoro-onnx, numpy, playwright, ffmpeg, and Kokoro's two model files in KOKORO_DIR (default ~/.headquarters/talk/kokoro).
Finished lines are kept in voice-cache/ so a rerun only records what changed."""
import hashlib, json, os, subprocess, sys, wave
from pathlib import Path
import numpy as np
R = Path(__file__).resolve().parent.parent
OUT, CACHE = R / "app" / "sounds" / "voice", R / "voice-cache"
KOKORO = Path(os.environ.get("KOKORO_DIR", Path.home() / ".headquarters" / "talk" / "kokoro"))
SR, GAP = 24000, 0.3
SAY = {"live": "liv"}   # spelling words Kokoro would read another way ("live" as in alive)
# pal: (Kokoro voice, pitch: 1 = as recorded and higher = younger, pace)
CAST = {"possum": ("af_heart", 1.22, 1.0), "giraffe": ("bf_emma", 1.18, 0.95), "gorilla": ("am_puck", 1.15, 0.95), "otter": ("af_bella", 1.25, 1.05),
        "sloth": ("am_echo", 1.12, 0.85), "monkey": ("am_liam", 1.28, 1.1), "chicken": ("af_sky", 1.3, 1.1), "cow": ("af_aoede", 1.15, 0.95),
        "pigeon": ("am_eric", 1.22, 1.0), "flamingo": ("af_jessica", 1.22, 1.0), "owl": ("am_michael", 1.16, 0.95), "lion": ("am_fenrir", 1.12, 0.95), "tarantula": ("am_adam", 1.2, 1.0),
        "octopus": ("af_nova", 1.2, 1.0), "fish": ("af_kore", 1.28, 1.05), "axolotl": ("af_sarah", 1.3, 1.0), "crab": ("bm_fable", 1.25, 1.05),
        "lobster": ("bm_daniel", 1.2, 1.0), "manta": ("af_river", 1.15, 0.95), "whale": ("af_nicole", 1.1, 0.9)}

def page_lines():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(); pg = b.new_page(); pg.goto((R / "app" / "index.html").as_uri())
        got = pg.evaluate("[Object.fromEntries(FRIENDS.map(([id]) => [id, PLAY.lines(id)])), PLAY.spellLines()]"); b.close()
    return got

def put(path, a):
    with wave.open(str(path), "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
def get(path):
    with wave.open(str(path), "rb") as w: return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32767

_tts = None
def line(text, voice, pitch, pace, lang=None):
    """One line as samples: spoken, raised in pitch at the same pace, trimmed and evened out."""
    global _tts
    f = CACHE / (hashlib.sha1((f"{voice}|{pitch}|{pace}|{text}" + (f"|{lang}" if lang else "")).encode()).hexdigest()[:16] + ".wav")
    if f.exists(): return get(f)
    if _tts is None:
        from kokoro_onnx import Kokoro
        _tts = Kokoro(str(KOKORO / "kokoro-v1.0.onnx"), str(KOKORO / "voices-v1.0.bin"))
    audio, sr = _tts.create(text, voice=voice, speed=pace, lang=lang or ("en-gb" if voice[0] == "b" else "en-us")); assert sr == SR
    raw, hi = CACHE / f"raw{os.getpid()}.wav", CACHE / f"hi{os.getpid()}.wav"; put(raw, audio)   # own names: several copies can run at once
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af", f"asetrate={SR}*{pitch},aresample={SR},atempo={1 / pitch:.4f}", str(hi)], check=True)
    a = get(hi); raw.unlink(); hi.unlink(); loud = np.flatnonzero(np.abs(a) > 0.012); assert len(loud), text
    a = a[max(0, loud[0] - SR // 25):loud[-1] + SR // 12]; a = a * (0.89 / np.abs(a).max())
    put(f, a); return a

def sprite(name, pairs, cast, gap, lang=None):
    """One recording of many lines. pairs: (the line as the game asks for it, the text to speak)."""
    parts, where, at = [], {}, 0.0
    for key, text in pairs:
        a = line(text, *cast, lang); where[key] = [round(at, 3), round(len(a) / SR, 3)]
        parts += [a, np.zeros(int(gap * SR), np.float32)]; at += len(a) / SR + gap
    tmp = CACHE / f"all{os.getpid()}.wav"; put(tmp, np.concatenate(parts))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-ac", "1", "-ar", str(SR), "-b:a", "32k", str(OUT / f"{name}.mp3")], check=True)
    tmp.unlink(); (OUT / f"{name}.json").write_text(json.dumps(where, ensure_ascii=False), encoding="utf-8")
    print(f"{name:16} {len(where)} lines, {at:5.0f} s, {(OUT / f'{name}.mp3').stat().st_size // 1024} KB", flush=True)

if __name__ == "__main__":
    CACHE.mkdir(exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
    lines, spell = page_lines(); assert set(lines) == set(CAST), set(lines) ^ set(CAST)
    for pal in sys.argv[1:] or list(CAST):
        sprite(pal, [(t, t) for t in lines[pal]], CAST[pal], GAP)
        # letters and words in American English for every voice, so Z is "zee"
        sprite(pal + "-spell", [(t, SAY.get(t, t).capitalize() + ".") for t in spell], CAST[pal], 0.15, "en-us")
