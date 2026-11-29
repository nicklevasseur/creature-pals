"""Add the axolotl to src/creature-pals.html: the manta's underwater scene, turned into a freshwater pond by sea/axolotl.js."""
from pathlib import Path
R = Path(__file__).resolve().parent.parent
p = R / "src" / "creature-pals.html"; C = p.read_text(encoding="utf-8")
assert "function axolotl()" not in C
def rep(a, b):
    global C
    assert C.count(a) == 1, a[:90]; C = C.replace(a, b)
manta = C.split("function manta() {\n", 1)[1].split("// ---- the manta ray", 1)[0]   # the reef, lights and shared helpers
fn = "function axolotl() {\n" + manta + (R / "sea" / "axolotl.js").read_text(encoding="utf-8") + "}\n"
rep('["fish", "Fish"], ', '["fish", "Fish"], ["axolotl", "Axolotl"], ')
rep("body.whale, body.cow, body.fish { --pressed-ink", "body.whale, body.cow, body.fish, body.axolotl { --pressed-ink")
rep("body.octopus, body.lobster, body.manta, body.crab, body.whale, body.fish {", """body.axolotl {        /* a freshwater pond, not the sea */
  --sky-top: #1d4f3f; --sky-bot: #7fbf8c; --accent: #e8467c; --ink: #12301f; --ink-soft: #2d4d38; --say: #effff2;
  --chip: rgba(255,255,255,.72); --title: #ffffff; --title-shadow: rgba(10,45,30,.45); --swatch-ring: rgba(255,255,255,.9);
  color-scheme: light;
}
body.octopus, body.lobster, body.manta, body.crab, body.whale, body.fish {""")
btns = [("swim", "Swim"), ("gills", "Wiggle gills"), ("walk", "Walk"), ("bubbles", "Blow bubbles"), ("name", "Name me")]
rows = "\n".join(f'    <button id="x-b-{k}">{lab}</button>' for k, lab in btns)
rep('<div class="panel" id="panel-manta" hidden>', f'<div class="panel" id="panel-axolotl" hidden>\n  <div class="row">\n{rows}\n  </div>\n'
    '  <div class="row" id="x-colors" aria-label="Color"></div>\n  <div id="hint">Drag to spin me around. Tap me to say hi.</div>\n</div>\n'
    '<div class="panel" id="panel-manta" hidden>')
rep("function monkey() {", fn + "function monkey() {")
rep("whale, cow, fish };", "whale, cow, fish, axolotl };")
rep('  if (who === "manta") {', '''  if (who === "axolotl") {       // squeaky little chirps, soft swishes and bubbles
    const chirp = (at, f = 900) => voice(f, 0.12, at, 0.08, 2200);
    const bloop = (at, f = 600) => tone(f, f * 1.8, 0.08, "sine", 0.14, at);
    const swish = (at, dur = 0.3) => noise(dur, 700, 0.1, at, 0.8, 1600);
    if (name === "swim") { for (let i = 0; i < 7; i++) swish(i * 0.7); tone(500, 800, 2.2, "sine", 0.04, 0.4); }
    if (name === "gills") { [0, 0.25, 0.5].forEach((t, i) => chirp(t, 800 + i * 150)); sparkle(0.9); }
    if (name === "walk") for (let i = 0; i < 10; i++) tone(260 + (i % 2) * 60, 220, 0.06, "triangle", 0.1, 0.6 + i * 0.3);
    if (name === "bubbles") for (let i = 0; i < 12; i++) bloop(0.3 + i * 0.18, 500 + Math.random() * 500);
    if (name === "hop") { chirp(0, 1000); bloop(0.25, 700); sparkle(0.8); }
    if (name === "shake") for (let i = 0; i < 4; i++) chirp(i * 0.12, 900 + i * 120);
    return;
  }
  if (who === "manta") {''')
rep('fish: "amb-underwater", crab:', 'fish: "amb-underwater", axolotl: "amb-underwater", crab:')
rep('const SEA = ["octopus", "lobster", "manta", "crab", "whale", "fish"];', '''const SEA = ["octopus", "lobster", "manta", "crab", "whale", "fish", "axolotl"];
Object.assign(SAMPLES, { "axolotl:bubbles": [["bubble", 0.3, 0.7], ["bubble", 1.3, 0.6, 1.1]], "axolotl:swim": [["swirl", 0.2, 0.5, 1.0]] });''')
p.write_text(C, encoding="utf-8")
print("axolotl added")
