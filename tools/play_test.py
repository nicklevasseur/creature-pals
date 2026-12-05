"""Toy box check: on each pal named (default: four different kinds), open every toy box activity once and play it a little.
Fails on any page error, if the play did not earn its stickers, or if a pal says a line it has no recorded voice for. py -3 tools/play_test.py [pal ...]"""
import functools, http.server, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
H = functools.partial(Quiet, directory=str(Path(__file__).resolve().parent.parent / "app"))
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
PLAY = {   # tile -> what a child would do next (runs in the page)
    "snack": "document.querySelectorAll('#play-row button').forEach(b => b.click())",
    "count": "(async () => { const n = +document.getElementById('play-note').textContent.match(/[0-9]+/)[0], b = document.querySelectorAll('#play-row button'); for (let i = 0; i < n; i++) { b[0].click(); await new Promise(r => setTimeout(r, 700)); }"
             " await new Promise(r => setTimeout(r, 900)); b[1].click(); })()",
    "math": "(async () => { document.querySelector('#play-field .grp button:not(.gone)')?.click(); for (let i = 0; i < 3; i++) { document.querySelectorAll('#play-row .tile').forEach(b => b.click()); await new Promise(r => setTimeout(r, 200)); } })()",
    "bath": "(async () => { const t = document.getElementById('play-touch'), ev = (k, x, y) => t.dispatchEvent(new PointerEvent(k, { clientX: x, clientY: y })); ev('pointerdown', innerWidth / 2, innerHeight / 2);"
            " for (let i = 0; i < 400; i++) { ev('pointermove', innerWidth * (.2 + (i % 13) * .05), innerHeight * (.25 + (i * 7 % 40) / 100)); await new Promise(r => setTimeout(r, 50)); if (/clean/.test(document.getElementById('play-note').textContent)) break; } })()",
    "sleep": "new Promise(r => setTimeout(() => { document.getElementById('play-night').click(); r(); }, 2800))",
    "dress": "document.querySelectorAll('#play-row button')[3].click()",
    "hide": "new Promise(r => setTimeout(() => { document.querySelectorAll('#play-field .spot').forEach(b => b.click()); r(); }, 3200))",
    "peek": "document.getElementById('play-curtain').click()",
    "catch": "(async () => { const t = document.getElementById('play-touch'); for (let i = 0; i < 150; i++) { const f = document.querySelector('.faller'); if (f) t.dispatchEvent(new PointerEvent('pointermove', { clientX: parseFloat(f.style.left), clientY: 300 }));"
             " await new Promise(r => setTimeout(r, 100)); if (/caught/.test(document.getElementById('play-note').textContent)) break; } })()",
    "find": "(async () => { for (let i = 0; i < 5; i++) { document.querySelectorAll('#play-field .pick').forEach(b => b.click()); await new Promise(r => setTimeout(r, 1100)); } })()",
    "spell": "(async () => { for (let i = 0; i < 6; i++) { document.querySelectorAll('#play-row .tile').forEach(b => b.click()); await new Promise(r => setTimeout(r, 250)); } })()",
    "music": "document.querySelectorAll('#play-row .key').forEach(b => b.dispatchEvent(new PointerEvent('pointerdown', { cancelable: true })))",
    "draw": "(() => { const c = document.getElementById('play-draw'), ev = (k, x, y) => c.dispatchEvent(new PointerEvent(k, { clientX: x, clientY: y })); ev('pointerdown', 20, 200); for (let i = 1; i < 40; i++) ev('pointermove', 20 + i * 8, 200 + (i % 2) * 150); ev('pointerup', 0, 0); })()",
    "photo": "new Promise(r => setTimeout(r, 1500))", "fact": "0", "book": "0", "parade": "0",
    "date": "(async () => { const pick = () => document.querySelector('#play-date-grid button').click(); pick(); pick(); await new Promise(r => setTimeout(r, 3800)); })()",   # the first friend, at the first place
}
WANT = {"snack", "count", "math", "bath", "sleep", "hat", "hide", "peek", "catch", "find", "spell", "music", "draw", "photo", "fact", "parade", "date"}   # "copy" takes too long to play here
bad = []
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]); pg = b.new_page(viewport={"width": 390, "height": 760})
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(f"http://127.0.0.1:{srv.server_port}/index.html"); pg.wait_for_timeout(1500); pg.evaluate("document.getElementById('play').click()")
    for pal in sys.argv[1:] or ["possum", "otter", "owl", "whale"]:
        pg.evaluate(f"switchTo('{pal}')"); pg.wait_for_timeout(2500)
        for tile, act in list(PLAY.items()) + [("copy", "0")]:
            pg.evaluate("document.getElementById('play-done').click(); document.getElementById('play-parade').click(); for (const i of ['play-sheet', 'play-book', 'play-photo', 'play-date']) document.getElementById(i).hidden = true;"
                        f"document.getElementById('toybox').click(); document.querySelector('#play-tiles [data-id={tile}]').click()")
            pg.wait_for_timeout(400)
            try: pg.evaluate(act)
            except Exception as e: bad.append(f"{pal} {tile}: {str(e).splitlines()[0][:140]}")          # say which activity, and go on
            pg.wait_for_timeout(1500)
            if tile == "photo" and pg.evaluate("document.getElementById('play-photo').hidden"): bad.append(pal + ": the photo did not show")
        got = set(pg.evaluate("Object.keys((JSON.parse(localStorage.getItem('pals-stickers') || '{}'))[who] || {})"))
        bad += pg.evaluate("PLAY.missed.splice(0)")          # lines said with no recorded voice
        print(f"{pal:10} stickers {len(got & WANT)}/{len(WANT)}", "missing: " + ", ".join(sorted(WANT - got)) if WANT - got else "", "| errors:", len(errs)); bad += sorted(WANT - got)
    b.close()
print("errors:", errs or "none", "| problems:", bad or "none"); sys.exit(1 if errs or bad else 0)
