// ---- the fish: a round little reef fish with white stripes, a fan tail, a top fin and two flappy side fins
const COLORS = { Sunny: [0xff7a1f, 0xffffff, 0xffa64d], Ocean: [0x2f7fd8, 0xffe14d, 0x5aa6f2], Bubblegum: [0xf27bb0, 0xffffff, 0xffa3cc],
  Lemon: [0xffd23f, 0xffffff, 0xffb11f], Lime: [0x4fc464, 0xffffff, 0x8be08f] };
const skin = new THREE.MeshStandardMaterial({ color: COLORS.Sunny[0], roughness: 0.5 });
const stripe = new THREE.MeshStandardMaterial({ color: COLORS.Sunny[1], roughness: 0.6 });
const finMat = new THREE.MeshStandardMaterial({ color: COLORS.Sunny[2], roughness: 0.5 });

const root = new THREE.Group(); root.rotation.order = "YXZ"; scene.add(root);
const body = new THREE.Group(); root.add(body);
part(ball, skin, body, 0, 0, 0, 0.3, 0.38, 0.5);                                  // the round body
part(ball, skin, body, 0, -0.02, 0.3, 0.24, 0.28, 0.26);                          // the face
part(ball, finMat, body, 0, 0.36, -0.06, 0.05, 0.15, 0.27).rotation.x = 0.3;      // the top fin
part(ball, finMat, body, 0, -0.34, -0.14, 0.05, 0.09, 0.15).rotation.x = -0.3;    // the little bottom fin
// white stripes: rings of painted dots around the body (paint colours the plush without changing its shape)
for (const z of [0.14, -0.22]) {
  const k = Math.sqrt(1 - (z / 0.5) ** 2);
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; part(ball, stripe, body, 0.3 * k * Math.cos(a), 0.38 * k * Math.sin(a), z, 0.055, 0.055, 0.055); }
}
const tail = new THREE.Group(); tail.position.set(0, 0, -0.46); body.add(tail);
part(ball, skin, tail, 0, 0, -0.02, 0.1, 0.14, 0.1);
for (const s of [-1, 1]) part(ball, finMat, tail, 0, 0.12 * s, -0.15, 0.05, 0.2, 0.12).rotation.x = -0.6 * s;   // the fan tail
const sideFins = [];
for (const s of [-1, 1]) {
  const g = new THREE.Group(); g.position.set(0.26 * s, -0.1, 0.1); body.add(g); sideFins.push(g);
  part(ball, finMat, g, 0.07 * s, 0, -0.05, 0.11, 0.05, 0.14).rotation.y = 0.4 * s;
}
const eyes = [];
for (const s of [-1, 1]) {
  const eye = cartoonEye(body, 0.19 * s, 0.1, 0.38, s, 0.85); eye.rotation.y = 0.5 * s; eyes.push(eye);
  part(ball, blush, body, 0.14 * s, -0.08, 0.45, 0.05, 0.02, 0.03).rotation.y = 0.3 * s;
}
const smile = part(smileGeo, dark, body, 0, -0.1, 0.55); smile.rotation.set(-0.3, 0, Math.PI);

const colorRow = document.getElementById("f-colors");
for (const [label, [c1, c2, c3]] of Object.entries(COLORS)) {
  const b = document.createElement("button");
  b.className = "swatch"; b.style.background = `linear-gradient(180deg, ${swatchHex(c1)} 55%, ${swatchHex(c2)} 55%)`;
  b.setAttribute("aria-label", label); b.setAttribute("aria-pressed", label === "Sunny");
  b.onclick = () => { skin.color.setHex(c1); stripe.color.setHex(c2); finMat.color.setHex(c3); colorRow.querySelectorAll(".swatch").forEach(s => s.setAttribute("aria-pressed", s === b)); start("shake", label + " scales! Blub blub!"); };
  colorRow.append(b);
}
let act = null, actStart = 0, heading = 0, heading0 = 0, nextPuff = 0;
const DUR = { swim: 5.0, bubbles: 3.0, zoom: 2.2, twirl: 1.8, hop: 1.4, shake: 0.9 };
function start(name, line) { sfx(name); act = name; actStart = performance.now(); heading0 = heading; if (line) say(line); controls.autoRotate = false; }
document.getElementById("f-b-swim").onclick = () => start("swim", "Swim with me!");
document.getElementById("f-b-bubbles").onclick = () => start("bubbles", "Blub blub blub!");
document.getElementById("f-b-zoom").onclick = () => start("zoom", "Zoom zoom!");
document.getElementById("f-b-twirl").onclick = () => start("twirl", "Twirl!");
const nameEl = document.getElementById("name");
try { const n = localStorage.getItem("fish-name"); if (n) nameEl.textContent = n; } catch (e) {}
document.getElementById("f-b-name").onclick = () => {
  const names = ["Bubbles", "Finn", "Goldie", "Splash", "Coral", "Wiggles", "Blip", "Sunny", "Gilly"];
  const n = takeName() || names[Math.floor(Math.random() * names.length)];
  nameEl.textContent = n; try { localStorage.setItem("fish-name", n); } catch (e) {}
  start("hop", "My name is " + n + "!");
};
canvas.addEventListener("pointerup", e => { if (isTap(e)) tapped(e, root, () => {
  start(Math.random() < 0.5 ? "hop" : "bubbles", ["Hee hee!", "Fishy kiss!", "That tickles!", "Best friends!"][Math.floor(Math.random() * 4)]);
  popHearts(4, body.localToWorld(V(0, 0.4, 0.2)));
}); });

const clock = new THREE.Clock();
// plush look like the other friends: seamless soft shapes, short pile, button eyes, stripes dyed in
const plush = plushAll(root, { mats: [[skin, 0.012], [stripe, 0.012], [finMat, 0.006]], paint: [stripe] });
plush.buttons(eyes, 0.85);
plush.resurface([smile]);
function frame() {
  plush.recolor();
  const t = clock.getElapsedTime(), now = performance.now(), m = calm ? 0 : 1;
  const a = act ? (now - actStart) / 1000 : 0, d = act ? DUR[act] : 1, p = clamp01(a / d);
  if (act && a > d) act = null;

  // idle: hover in place, turned a little so its stripes show, tail swishing
  heading = camAngle() + 0.8 + Math.sin(t * 0.3) * 0.25 * m;
  let x = 0, z = 0, y = 1.2 + Math.sin(t * 1.1) * 0.08 * m, pitch = 0, roll = 0, amp = 0.3 * m, sp = 5;
  if (act === "swim") {            // a lap around the reef, leaning into the turn
    const [lx, lz, h] = lap(ease.inOut(p) * Math.PI * 2, 1.5, heading0); x = lx; z = lz; heading = h; roll = -Math.sin(p * Math.PI) * 0.3; amp = 0.5; sp = 10;
  } else if (act === "bubbles") {  // stops, tips its nose up and blows a stream of bubbles
    heading = heading0; pitch = -0.2 * Math.sin(p * Math.PI); amp = 0.15; sp = 3;
    if (a > 0.3 && a < 2.6 && t > nextPuff) { nextPuff = t + 0.12; const q = body.localToWorld(V(0, -0.08, 0.62)); bubble(q.x, q.y, q.z, 0.03 + Math.random() * 0.03); }
  } else if (act === "zoom") {     // darts forward fast, then wiggles back
    const D = (p < 0.4 ? ease.out(p / 0.4) : 1 - ease.inOut((p - 0.4) / 0.6)) * 1.6; heading = heading0;
    x = Math.sin(heading0) * D; z = Math.cos(heading0) * D; amp = 0.55; sp = p < 0.4 ? 18 : 8;
  } else if (act === "twirl") {    // a happy barrel roll
    roll = ease.inOut(p) * Math.PI * 2; heading = heading0; amp = 0.3;
  } else if (act === "hop") {
    y += Math.sin(p * Math.PI) * 0.4; heading = heading0 + ease.inOut(p) * Math.PI * 2; amp = 0.45; sp = 8;
  } else if (act === "shake") {
    roll = Math.sin(a * 30) * 0.2 * (1 - p); heading = heading0; amp = 0.5; sp = 14;
  }

  const swish = Math.sin(t * sp);
  root.position.set(x, y, z); root.rotation.set(pitch, heading, roll);
  body.rotation.y = -swish * amp * 0.12;              // the body bends a little against the tail
  tail.rotation.y = swish * amp;
  sideFins.forEach((g, i) => g.rotation.z = (i ? 1 : -1) * (0.2 + Math.sin(t * (sp * 0.7) + i) * 0.25 * (m || 0.4)));
  const blink = blinkAmount(t);
  eyes.forEach(e => e.scale.y = Math.max(0.08, 1 - blink));

  reefTick(t, m); tickPops(now);
  controls.update();
  renderer.render(scene, camera);
  if (myGen === GEN) requestAnimationFrame(frame);
}
frame();
