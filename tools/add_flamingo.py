"""Add the flamingo to src/creature-pals.html: the pigeon's scene setup and shared helpers, then the lagoon and bird in sea/flamingo.js."""
from pathlib import Path
R = Path(__file__).resolve().parent.parent
p = R / "src" / "creature-pals.html"; C = p.read_text(encoding="utf-8")
assert "function flamingo()" not in C
def rep(a, b):
    global C
    assert C.count(a) == 1, a[:90]; C = C.replace(a, b)
setup = C.split("function pigeon() {\n", 1)[1].split("// ---- the city park", 1)[0]   # renderer, camera, lights and shared helpers
fn = "function flamingo() {\n" + setup + (R / "sea" / "flamingo.js").read_text(encoding="utf-8") + "}\n"
rep('["pigeon", "Pigeon"], ', '["pigeon", "Pigeon"], ["flamingo", "Flamingo"], ')
rep("body.fish, body.axolotl { --pressed-ink", "body.fish, body.axolotl, body.flamingo { --pressed-ink")
rep("body.axolotl {        /* a freshwater pond, not the sea */", """body.flamingo {       /* a warm salty lagoon at sunset */
  --sky-top: #f7a1b8; --sky-bot: #ffe9c9; --accent: #e0457b; --ink: #4a1f2e; --ink-soft: #6e3a4a; --say: #4a1f2e;
  --chip: rgba(255,255,255,.66); --title: #ffffff; --title-shadow: rgba(120,40,70,.4); --swatch-ring: rgba(255,255,255,.9);
  color-scheme: light;
}
body.axolotl {        /* a freshwater pond, not the sea */""")
btns = [("leg", "One leg"), ("wade", "Wade"), ("dance", "Flamingo dance"), ("snack", "Snack"), ("name", "Name me")]
rows = "\n".join(f'    <button id="fl-b-{k}">{lab}</button>' for k, lab in btns)
rep('<div class="panel" id="panel-whale" hidden>', f'<div class="panel" id="panel-flamingo" hidden>\n  <div class="row">\n{rows}\n  </div>\n'
    '  <div class="row" id="fl-colors" aria-label="Color"></div>\n  <div id="hint">Drag to spin me around. Tap me to say hi.</div>\n</div>\n'
    '<div class="panel" id="panel-whale" hidden>')
rep("function whale() {", fn + "function whale() {")
rep("whale, cow, fish, axolotl };", "whale, cow, fish, axolotl, flamingo };")
rep('  if (who === "pigeon") {', '''  if (who === "flamingo") {      // goose-like honks, splashy steps, wing whooshes
    const honk = (at, f = 420, d = 0.18) => voice(f, d, at, 0.16, 1300);
    const splosh = at => noise(0.12, 900, 0.1, at, 1.2, 1800);
    if (name === "leg") { honk(0.1, 440); sparkle(0.7); honk(3.2, 400, 0.14); }
    if (name === "wade") for (let i = 0; i < 15; i++) splosh(i * 0.33);
    if (name === "dance") for (let i = 0; i < 12; i++) { honk(i * 0.27, i % 2 ? 470 : 400, 0.12); if (i % 3 === 0) whoosh(i * 0.27, 0.3); }
    if (name === "snack") { splosh(0.8); for (let i = 0; i < 8; i++) tone(700, 900, 0.05, "sine", 0.08, 1.0 + i * 0.25); honk(3.0, 460, 0.12); }
    if (name === "hop") { honk(0, 480, 0.14); whoosh(0.05, 0.6); sparkle(0.6); }
    if (name === "shake") { honk(0, 450, 0.1); whoosh(0, 0.4); }
    return;
  }
  if (who === "pigeon") {''')
rep('pigeon: "amb-park",', 'pigeon: "amb-park", flamingo: "amb-river",')
rep('const SEA = [', '''Object.assign(SAMPLES, { "flamingo:wade": [["splash", 0.2, 0.4], ["splash2", 2.6, 0.35, 1.1]], "flamingo:snack": [["bubble", 1.0, 0.5], ["bubble", 2.0, 0.4, 1.2]] });
const SEA = [''')
p.write_text(C, encoding="utf-8")
print("flamingo added")
