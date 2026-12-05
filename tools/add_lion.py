"""Add the lion to src/creature-pals.html: the pigeon's scene setup and shared helpers, then the sundown savanna and lion in sea/lion.js.
Its warm evening page colours ride in a <style> inside its own panel, so the script needs no anchor in the page's stylesheet."""
from pathlib import Path
R = Path(__file__).resolve().parent.parent
p = R / "src" / "creature-pals.html"; C = p.read_text(encoding="utf-8")
assert "function lion()" not in C
def rep(a, b):
    global C
    assert C.count(a) == 1, a[:90]; C = C.replace(a, b)
setup = C.split("function pigeon() {\n", 1)[1].split("// ---- the city park", 1)[0]   # renderer, camera, lights and shared helpers
fn = "function lion() {\n" + setup + (R / "sea" / "lion.js").read_text(encoding="utf-8") + "}\n"
rep('["owl", "Owl"], ', '["owl", "Owl"], ["lion", "Lion"], ')
btns = [("roar", "Roar"), ("pounce", "Pounce"), ("chase", "Chase my tail"), ("stretch", "Big stretch"), ("name", "Name me")]
rows = "\n".join(f'    <button id="li-b-{k}">{lab}</button>' for k, lab in btns)
css = """<style>
body.lion {           /* a golden savanna at sundown, not the giraffe's midday */
  --sky-top: #e98a86; --sky-bot: #ffe2a6; --accent: #c4521c; --ink: #3d220f; --ink-soft: #66401f; --say: #3d220f; --pressed-ink: #ffffff;
  --chip: rgba(255,255,255,.62); --title: #ffffff; --title-shadow: rgba(120,50,10,.4); --swatch-ring: rgba(255,255,255,.9);
  color-scheme: light;
}
</style>
"""
rep('<div class="panel" id="panel-whale" hidden>', f'<div class="panel" id="panel-lion" hidden>\n{css}  <div class="row">\n{rows}\n  </div>\n'
    '  <div class="row" id="li-colors" aria-label="Color"></div>\n  <div id="hint">Drag to spin me around. Tap me to say hi.</div>\n</div>\n'
    '<div class="panel" id="panel-whale" hidden>')
rep("function whale() {", fn + "function whale() {")
rep("flamingo, owl };", "flamingo, owl, lion };")
rep('  if (who === "pigeon") {', '''  if (who === "lion") {          // a soft, friendly roar: a warm "rawr", never scary
    const rawr = (at, f = 190, d = 0.7, k = 1) => { voice(f, d, at, 0.2 * k, 900); noise(d * 0.8, 260, 0.07 * k, at, 0.8, 160); };
    if (name === "roar") { rawr(0.1, 200, 0.5, 0.7); rawr(0.55, 175, 1.2); sparkle(1.9); }
    if (name === "pounce") { for (let i = 0; i < 6; i++) tone(900, 1200, 0.06, "sine", 0.06, 0.1 + i * 0.18); whoosh(1.2, 0.6); rawr(1.3, 240, 0.35, 0.6); thud(1.95, 1.3); sparkle(2.1); }
    if (name === "chase") { for (let i = 0; i < 14; i++) noise(0.05, 700, 0.1, i * 0.22, 2); boing(0.2, 1.1); boing(1.8, 1.2); rawr(3.0, 260, 0.3, 0.5); }
    if (name === "stretch") { tone(300, 600, 0.8, "sine", 0.06, 0.2); voice(260, 1.4, 1.1, 0.16, 1100); voice(170, 0.9, 2.4, 0.13, 500); }
    if (name === "hop") { boing(0.05, 1.0); rawr(0.5, 250, 0.3, 0.5); }
    if (name === "shake") { for (let i = 0; i < 5; i++) noise(0.06, 1300, 0.1, i * 0.08, 1.5); }
    return;
  }
  if (who === "pigeon") {''')
rep('owl: "amb-night",', 'owl: "amb-night", lion: "amb-savanna",')
rep('const SEA = [', '''Object.assign(SAMPLES, { "lion:pounce": [["rustle", 0.2, 0.4, 1.2]], "lion:chase": [["rustle", 0.3, 0.35]] });
const SEA = [''')
p.write_text(C, encoding="utf-8")
print("lion added")
