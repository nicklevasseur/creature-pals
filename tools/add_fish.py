"""Add the fish (sea) to src/creature-pals.html: the manta's reef scene with sea/fish.js as the friend."""
from pathlib import Path
R = Path(__file__).resolve().parent.parent
p = R / "src" / "creature-pals.html"; C = p.read_text(encoding="utf-8")
assert "function fish()" not in C
def rep(a, b):
    global C
    assert C.count(a) == 1, a[:90]; C = C.replace(a, b)
manta = C.split("function manta() {\n", 1)[1].split("// ---- the manta ray", 1)[0]   # the reef, lights and shared helpers
fn = "function fish() {\n" + manta + (R / "sea" / "fish.js").read_text(encoding="utf-8") + "}\n"
rep('["octopus", "Octopus"], ', '["octopus", "Octopus"], ["fish", "Fish"], ')
rep("body.whale, body.cow { --pressed-ink", "body.whale, body.cow, body.fish { --pressed-ink")
rep("body.octopus, body.lobster, body.manta, body.crab, body.whale {", "body.octopus, body.lobster, body.manta, body.crab, body.whale, body.fish {")
btns = [("swim", "Swim"), ("bubbles", "Blow bubbles"), ("zoom", "Zoom"), ("twirl", "Twirl"), ("name", "Name me")]
rows = "\n".join(f'    <button id="f-b-{k}">{lab}</button>' for k, lab in btns)
rep('<div class="panel" id="panel-manta" hidden>', f'<div class="panel" id="panel-fish" hidden>\n  <div class="row">\n{rows}\n  </div>\n'
    '  <div class="row" id="f-colors" aria-label="Color"></div>\n  <div id="hint">Drag to spin me around. Tap me to say hi.</div>\n</div>\n'
    '<div class="panel" id="panel-manta" hidden>')
rep("function monkey() {", fn + "function monkey() {")
rep("whale, cow };", "whale, cow, fish };")
rep('  if (who === "manta") {', '''  if (who === "fish") {          // bloops, swishes and a stream of bubbles
    const bloop = (at, f = 600) => tone(f, f * 1.8, 0.08, "sine", 0.15, at);
    const swish = (at, dur = 0.3) => noise(dur, 700, 0.1, at, 0.8, 1600);
    if (name === "swim") { for (let i = 0; i < 8; i++) swish(i * 0.6); tone(500, 900, 2.4, "sine", 0.04, 0.3); tone(900, 500, 2.0, "sine", 0.04, 2.7); }
    if (name === "bubbles") for (let i = 0; i < 14; i++) bloop(0.3 + i * 0.16, 500 + Math.random() * 500);
    if (name === "zoom") { whoosh(0, 0.7); tone(300, 1400, 0.5, "sine", 0.1, 0); whoosh(1.0, 0.8); }
    if (name === "twirl") { swish(0, 1.2); [659, 784, 988].forEach((f, i) => tone(f, f, 0.15, "triangle", 0.1, 0.9 + i * 0.15)); }
    if (name === "hop") { voice(520, 0.4, 0, 0.1, 1400); bloop(0.2, 700); sparkle(0.8); }
    if (name === "shake") for (let i = 0; i < 5; i++) bloop(i * 0.1, 700 + i * 100);
    return;
  }
  if (who === "manta") {''')
rep('manta: "amb-underwater", crab:', 'manta: "amb-underwater", fish: "amb-underwater", crab:')
rep('const SEA = ["octopus", "lobster", "manta", "crab", "whale"];', '''const SEA = ["octopus", "lobster", "manta", "crab", "whale", "fish"];
Object.assign(SAMPLES, { "fish:bubbles": [["bubble", 0.3, 0.7], ["bubble", 1.2, 0.6, 1.2], ["bubble", 2.0, 0.6, 0.9]], "fish:swim": [["swirl", 0.2, 0.5, 1.1]],
  "fish:zoom": [["swirl", 0, 0.7, 1.4]], "fish:hop": [["bubble", 0, 0.5, 1.2]] });''')
p.write_text(C, encoding="utf-8")
print("fish added")
