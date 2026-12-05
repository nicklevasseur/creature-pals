"""Add the owl to src/creature-pals.html: the pigeon's scene setup and shared helpers, then the night forest and owl in sea/owl.js.
It uses the default moonlit-night page colours (the possum's), so it needs no palette of its own."""
from pathlib import Path
R = Path(__file__).resolve().parent.parent
p = R / "src" / "creature-pals.html"; C = p.read_text(encoding="utf-8")
assert "function owl()" not in C
def rep(a, b):
    global C
    assert C.count(a) == 1, a[:90]; C = C.replace(a, b)
setup = C.split("function pigeon() {\n", 1)[1].split("// ---- the city park", 1)[0]   # renderer, camera, lights and shared helpers
fn = "function owl() {\n" + setup + (R / "sea" / "owl.js").read_text(encoding="utf-8") + "}\n"
rep('["flamingo", "Flamingo"], ', '["flamingo", "Flamingo"], ["owl", "Owl"], ')
btns = [("hoot", "Hoot"), ("turn", "Turn my head"), ("fly", "Fly"), ("wink", "Wink"), ("name", "Name me")]
rows = "\n".join(f'    <button id="ow-b-{k}">{lab}</button>' for k, lab in btns)
rep('<div class="panel" id="panel-whale" hidden>', f'<div class="panel" id="panel-owl" hidden>\n  <div class="row">\n{rows}\n  </div>\n'
    '  <div class="row" id="ow-colors" aria-label="Color"></div>\n  <div id="hint">Drag to spin me around. Tap me to say hi.</div>\n</div>\n'
    '<div class="panel" id="panel-whale" hidden>')
rep("function whale() {", fn + "function whale() {")
rep("axolotl, flamingo };", "axolotl, flamingo, owl };")
rep('  if (who === "pigeon") {', '''  if (who === "owl") {           // soft hoots, a silent swoosh, a little trill
    const hoo = (at, f = 300, d = 0.45) => voice(f, d, at, 0.18, 520);
    if (name === "hoot") { hoo(0.05, 310, 0.35); hoo(0.55, 290, 0.7); hoo(1.5, 310, 0.3); hoo(1.85, 290, 0.5); }
    if (name === "turn") { tone(500, 900, 0.8, "sine", 0.05, 0.2); tone(900, 500, 0.8, "sine", 0.05, 1.8); hoo(2.8, 340, 0.25); }
    if (name === "fly") { whoosh(0.2, 1.2); whoosh(1.8, 1.4); whoosh(3.4, 1.2); hoo(4.9, 320, 0.3); }
    if (name === "wink") { tone(1200, 1600, 0.08, "sine", 0.1, 0.5); sparkle(0.7); }
    if (name === "hop") { hoo(0, 360, 0.25); whoosh(0.05, 0.5); sparkle(0.6); }
    if (name === "shake") { for (let i = 0; i < 5; i++) noise(0.05, 1500, 0.1, i * 0.08, 1.5); }
    return;
  }
  if (who === "pigeon") {''')
rep('flamingo: "amb-river",', 'flamingo: "amb-river", owl: "amb-night",')
rep('const SEA = [', '''Object.assign(SAMPLES, { "owl:fly": [["leaves", 0.1, 0.4, 1.2], ["leaves", 4.6, 0.4, 1.1]] });
const SEA = [''')
p.write_text(C, encoding="utf-8")
print("owl added")
