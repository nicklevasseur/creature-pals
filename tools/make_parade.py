"""Cut-out pictures of every pal for the parade and the playdate picker: app/parade/<pal>.webp (the pal alone, heading left,
no background) and <pal>-fly.webp for the birds that fly (four pictures side by side: one wing beat).
A bigger pal gets a bigger picture, but less than in life, so a crab is not lost beside a giraffe.

    py -3 build.py; py -3 tools/make_parade.py [pal ...]; py -3 build.py      (after adding a pal or changing how one looks)

Needs playwright and pillow."""
import functools, http.server, io, math, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
R = Path(__file__).resolve().parent.parent; OUT = R / "app" / "parade"; OUT.mkdir(exist_ok=True)
SIDE, FOV = 640, 14
FLY = {"owl": (2.6, 0.1745), "pigeon": (2.5, 0.098)}     # into the Fly trick: seconds to the first picture, and a quarter of a wing beat
PAD = {"otter": 1.5}          # its head, held up out of the water, is outside the box the camera aims by
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(R / "app"))); threading.Thread(target=srv.serve_forever, daemon=True).start()
# the pal alone under plain light, in a group of our own (the toy box moves the pal's holder every frame, but not this)
ALONE = """() => { const { P } = PLAY.peek(), holder = P.root.parent, rig = window.rig = new THREE.Group(); holder.parent.add(rig); rig.add(holder);
  for (let o = rig; o.parent; o = o.parent) for (const c of o.parent.children) if (c !== o) c.visible = false;
  P.scene.add(new THREE.HemisphereLight(0xffffff, 0xc8cfe0, 0.9)); const sun = new THREE.DirectionalLight(0xffffff, 0.7); sun.position.set(-3, 6, 8); P.scene.add(sun);
  P.controls.autoRotate = false; P.controls.enableDamping = false; P.controls.minDistance = 0; P.controls.maxDistance = 1e4; P.controls.minPolarAngle = 0; P.controls.maxPolarAngle = Math.PI;
  P.camera.fov = %d; P.camera.far = 2000; P.camera.updateProjectionMatrix(); }""" % FOV
# turn the pal to head left, a little toward us, wherever its trick has taken it; with hold, keep its body on one spot
POSE = """([want, hold]) => { const { P } = PLAY.peek(), rig = window.rig; rig.rotation.set(0, 0, 0); rig.position.set(0, 0, 0); P.scene.updateMatrixWorld(true);
  let top = rig; while (top.parent !== P.scene) top = top.parent; for (const c of P.scene.children) if (c !== top && !c.isLight) c.visible = false;   // bubbles and hearts made since
  const f = new THREE.Vector3(0, 0, 1).applyQuaternion(P.root.getWorldQuaternion(new THREE.Quaternion()));
  rig.rotation.y = want - Math.atan2(f.x, f.z); P.scene.updateMatrixWorld(true);
  if (hold) { rig.position.sub(P.root.getWorldPosition(new THREE.Vector3())); P.scene.updateMatrixWorld(true); } }"""
AIM = """pad => { const { P } = PLAY.peek(), b = new THREE.Box3().setFromObject(window.rig), c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2 * pad;
  const d = r / Math.sin(P.camera.fov * Math.PI / 360); P.controls.target.copy(c); P.camera.position.set(c.x, c.y + d * 0.1, c.z + d); P.controls.update();
  return 2 * d * Math.tan(P.camera.fov * Math.PI / 360) / innerHeight; }"""          # world units to a pixel, at the pal
FRAME = "new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))"
def save(shots, per, path):
    ims = [Image.open(io.BytesIO(x)).convert("RGBA") for x in shots]; boxes = [im.getchannel("A").point(lambda a: 255 if a > 24 else 0).getbbox() for im in ims]
    box = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
    world = (box[3] - box[1]) * per; h = round(300 * (world / 2) ** 0.6); w = round((box[2] - box[0]) * h / (box[3] - box[1]))
    strip = Image.new("RGBA", (w * len(ims), h))
    for i, im in enumerate(ims): strip.paste(im.crop(box).resize((w, h), Image.LANCZOS), (i * w, 0))
    strip.save(path, "WEBP", quality=86, method=6); print(path.name, strip.size, f"{world:.2f} tall, {path.stat().st_size // 1024} KB", flush=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]); pg = b.new_page(viewport={"width": SIDE, "height": SIDE})
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.add_init_script("(() => { const real = performance.now.bind(performance); let fake = null; window.__t = { freeze() { fake = real(); }, thaw() { fake = null; }, step(ms) { fake += ms; } }; performance.now = () => fake === null ? real() : fake; })()")
    pg.goto(f"http://127.0.0.1:{srv.server_port}/index.html"); pg.wait_for_timeout(1500); pg.evaluate("document.getElementById('play').click()")
    pg.add_style_tag(content="html, body { background: transparent !important } body > *:not(#stage) { visibility: hidden !important }")
    pals = sys.argv[1:] or pg.evaluate("FRIENDS.map(f => f[0])")
    for pal in pals:
        pg.evaluate("__t.thaw()"); pg.evaluate(f"switchTo('{pal}')"); pg.wait_for_timeout(3000); pg.evaluate("PLAY.setHat('', true)"); pg.evaluate(ALONE)
        pose = [-math.pi / 2 + 0.5, False]
        pg.evaluate("__t.freeze()"); pg.evaluate(FRAME); pg.evaluate(POSE, pose); per = pg.evaluate(AIM, PAD.get(pal, 1.08)); pg.evaluate(FRAME)
        save([pg.screenshot(omit_background=True)], per, OUT / f"{pal}.webp")
        if pal in FLY:
            t0, q = FLY[pal]; pose = [-math.pi / 2 + 1.0, True]; shots = []          # turned further toward us, so the wings show
            pg.evaluate("PLAY.peek().P.start('fly')"); pg.evaluate(f"__t.step({t0 * 1000})"); pg.evaluate(FRAME); pg.evaluate(POSE, pose); per = pg.evaluate(AIM, 1.6)   # room for the wings at their widest
            for i in range(4):
                pg.evaluate(FRAME); pg.evaluate(POSE, pose); pg.evaluate(FRAME); shots.append(pg.screenshot(omit_background=True)); pg.evaluate(f"__t.step({q * 1000})")
            save(shots, per, OUT / f"{pal}-fly.webp")
    b.close()
print("errors:", errs or "none")
