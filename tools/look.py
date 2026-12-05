"""Look-over sheets, to check by eye. py -3 tools/look.py hats [pal ...]  -> look/hats-<pal>.png (six hats, front and side); "close" for four hats, nearer
py -3 tools/look.py trick <pal> <trick> [seconds] [frames]  -> look/trick-<pal>-<trick>.png (frames in time order)
py -3 tools/look.py tricks [pal ...]  -> look/trick-<pal>-<trick>.png for every trick, 12 frames each, with a party hat on
py -3 tools/look.py toy <pal> <tile> [seconds] [frames]     -> look/toy-<pal>-<tile>.png (the toy box play, whole screen)"""
import functools, http.server, io, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "look"; OUT.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT / "app"))); threading.Thread(target=srv.serve_forever, daemon=True).start()
PALS = "possum giraffe gorilla otter sloth monkey chicken cow pigeon flamingo owl tarantula octopus fish axolotl crab lobster manta whale lion".split()
HATS = "party top crown bow flower cap".split()
# aim the camera at the hat and the head under it, from a direction given in the pal's own axes
AIM = """([dx, dy, dz]) => { const { P, hat, skull } = PLAY.peek(), b = new THREE.Box3().setFromObject(hat), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3()).length();
  c.y -= s * 0.35; const d = new THREE.Vector3(dx, dy, dz).normalize().applyQuaternion(skull.getWorldQuaternion(new THREE.Quaternion())).multiplyScalar(s * (innerWidth > 300 ? 2.3 : 3.2));
  P.controls.target.copy(c); P.camera.position.copy(c).add(d); P.controls.update(); }"""
def sheet(shots, cols, path, w=None):
    ims = [Image.open(io.BytesIO(x)) for x in shots]; w = w or ims[0].width; h = int(ims[0].height * w / ims[0].width)
    s = Image.new("RGB", (w * cols, h * -(-len(ims) // cols)), "white")
    for i, im in enumerate(ims): s.paste(im.resize((w, h)), ((i % cols) * w, (i // cols) * h))
    s.save(path); print(path)
TRY = None
def main():
    global TRY; what, args = sys.argv[1], sys.argv[2:]
    if '--hats' in args: i = args.index('--hats'); HATS[:] = args[i + 1].split(','); del args[i:i + 2]
    if '--fit' in args: i = args.index('--fit'); TRY = args[i + 1]; del args[i:i + 2]          # try a fit for one pal: --fit "{at:[0,1,0.2],k:1.4}"
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        size = {"width": 300, "height": 300} if what == "hats" else {"width": 330, "height": 330} if what == "close" else {"width": 390, "height": 760 if what == "toy" else 520}
        pg = b.new_page(viewport=size); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.add_init_script("(() => { const real = performance.now.bind(performance); let fake = null; window.__t = { freeze() { fake = real(); }, thaw() { fake = null; }, step(ms) { fake += ms; } }; performance.now = () => fake === null ? real() : fake; })()")
        pg.goto(f"http://127.0.0.1:{srv.server_port}/index.html"); pg.wait_for_timeout(1500); pg.evaluate("document.getElementById('play').click()")
        hide = lambda: pg.add_style_tag(content="body > *:not(#stage) { visibility: hidden !important }")
        if what in ("hats", "close"):
            hide(); views = ([0, 0.25, 1], [1, 0.15, 0.15])
            if what == "close": views = ([0.7, 0.35, 1],); HATS[:] = ["party", "top", "bow", "cap"] if len(HATS) == 6 else HATS
            for pal in args or PALS:
                if TRY: pg.evaluate(f"Object.assign(PLAY.peek().FIT, {{ {pal}: {TRY} }})")
                pg.evaluate(f"switchTo('{pal}')"); pg.wait_for_timeout(3500); shots = []
                for view in views:
                    for h in HATS:
                        pg.evaluate(f"PLAY.setHat('{h}', true)"); pg.wait_for_timeout(250); pg.evaluate(AIM, view); pg.wait_for_timeout(350); shots.append(pg.screenshot())
                sheet(shots, len(HATS), OUT / f"{what}-{pal}.png", 330 if what == "close" else 220)
        elif what == "tricks":          # every trick of each pal named (default all), 12 frames each, wearing a party hat
            hide()
            for pal in args or PALS:
                pg.evaluate(f"switchTo('{pal}')"); pg.wait_for_timeout(3500); pg.evaluate("PLAY.setHat('party', true); __t.freeze()")
                for name, dur in pg.evaluate("Object.entries(PLAY.peek().P.DUR)"):
                    pg.evaluate(f"PLAY.peek().P.start('{name}')"); shots = []
                    for i in range(12): pg.evaluate(f"__t.step({dur * 1000 / 12}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))"); shots.append(pg.screenshot())
                    sheet(shots, 6, OUT / f"trick-{pal}-{name}.png", 220); pg.evaluate("__t.step(400)")
                pg.evaluate("__t.thaw()")
        else:
            pal, name = args[0], args[1]; t0, _, t1 = (args[2] if len(args) > 2 else '4').rpartition('-'); t0 = float(t0 or 0); secs = float(t1) - t0; n = int(args[3]) if len(args) > 3 else 12          # seconds: 4, or 1.2-2.6 for a part of it
            pg.evaluate(f"switchTo('{pal}')"); pg.wait_for_timeout(3500); shots = []
            if what == "trick": hide(); pg.evaluate(f"PLAY.peek().P.start('{name}')")
            else: pg.evaluate(f"document.getElementById('toybox').click(); document.querySelector('#play-tiles [data-id={name}]').click()"); pg.wait_for_timeout(300); pg.evaluate(args[4] if len(args) > 4 else "0")
            pg.evaluate(f"__t.freeze(); __t.step({t0 * 1000})")          # stop the page's clock, then step it, so the frames are evenly spaced however slow the pictures are
            for i in range(n): pg.evaluate(f"__t.step({secs * 1000 / n}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))"); shots.append(pg.screenshot())
            sheet(shots, 6, OUT / f"{what}-{pal}-{name}.png", 220)
        b.close(); print("page errors:", errs or "none")
main()
