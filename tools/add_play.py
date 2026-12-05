"""Put the toy box (play/play.css, play.html, play.js) into src/creature-pals.html, and give every pal its three hooks.
Safe to run again: it replaces the three marked blocks and only patches pals that lack the hooks, so run it after
editing play/ or after adding a new pal."""
import re
from pathlib import Path
R = Path(__file__).resolve().parent.parent
p = R / "src" / "creature-pals.html"; C = p.read_text(encoding="utf-8")
part = lambda n: (R / "play" / n).read_text(encoding="utf-8").strip() + "\n"

def block(start, end, text, before):
    """Replace the marked block, or put it in ahead of `before` the first time."""
    global C
    if start in C:
        a, b = C.index(start), C.index(end) + len(end)
        C = C[:a] + text.strip() + C[b:]
    else:
        assert C.count(before) == 1, before
        C = C.replace(before, text + before)

block("/* ==== toy box ==== */", "/* ==== end toy box ==== */", part("play.css"), "</style>")
block("<!-- toy box -->", "<!-- end toy box -->", part("play.html"), '<script src="https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js">')
block("// ==== toy box ====", "// ==== end toy box ====", part("play.js"), "function possum() {")

ATTACH = ('PLAY.attach({ canvas, scene, camera, renderer, root, controls, start, say, popHearts, DUR, '
          'head: typeof head !== "undefined" && head && head.isObject3D ? head : null });\n')
RENDER, HOOKED = "renderer.render(scene, camera);", "PLAY.tick(); renderer.render(scene, camera); PLAY.after();"
GUEST = [('const canvas = document.getElementById("stage");', 'const G = PLAY.guest(), canvas = G ? G.canvas : document.getElementById("stage");'),
         ("const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });", "const renderer = G ? G.renderer : new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });"),
         ("const myGen = ++GEN; CLEANUP = () => { renderer.dispose(); renderer.forceContextLoss(); };", "const myGen = G ? GEN : ++GEN; if (!G) CLEANUP = () => { renderer.dispose(); renderer.forceContextLoss(); };"),
         ("if (myGen !== GEN) return;", "if (myGen !== GEN || (G && G.gone)) return;"),
         ("if (myGen === GEN) requestAnimationFrame(frame);", "if (myGen === GEN && !(G && G.gone)) requestAnimationFrame(frame);"),
         (HOOKED, "PLAY.tick(G); renderer.render(scene, camera); PLAY.after(G);")]
ids = re.search(r"const FRIEND_FNS = \{([^}]*)\}", C).group(1).replace(" ", "").split(",")
tail = C.index("const FRIEND_FNS = ")
starts = sorted((C.index("\nfunction %s() {\n" % i) + 1, i) for i in ids)
out, done = [C[:starts[0][0]]], []
for n, (a, i) in enumerate(starts):
    body = C[a:starts[n + 1][0] if n + 1 < len(starts) else tail]
    for need in ("canvas = ", "const root = ", "const DUR = ", "function start(", "function say(", "function popHearts(", "const controls = "):
        assert need in body, (i, need)
    if "PLAY.attach(" not in body:
        assert body.count("\nframe();\n") == 1 and body.count(RENDER) == 1, i
        body = body.replace("\nframe();\n", "\n" + ATTACH + "frame();\n").replace(RENDER, HOOKED); done.append(i)
    for was, now in GUEST:          # a pal can also come as the guest of a playdate: then it takes no canvas and no renderer of its own
        if was in body: assert body.count(was) == 1, (i, was); body = body.replace(was, now)
        assert body.count(now) == 1, (i, now)
    assert body.count("PLAY.attach(") == 1, i
    out.append(body)
C = "".join(out) + C[tail:]
p.write_text(C, encoding="utf-8", newline="\n")
print("toy box in;", len(ids), "pals,", "hooked now:", ", ".join(done) or "none")
