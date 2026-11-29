// ---- the pond: axolotls live only in fresh water (the lake and canals of Xochimilco, Mexico City), so the reef becomes a
// muddy pond bottom: no coral or starfish, mossy stones, pond weed, reeds, lily pads overhead and a little minnow
sand.material.color.setHex(0x8f7d55); stoneMat.color.setHex(0x6c7a58); weedMat.color.setHex(0x4f8f3e);
scene.remove(star); fishMat.color.setHex(0x9aa58c);
scene.children.filter(o => o.isGroup && [[-1.7, -1.4], [1.6, -1.9], [-3.0, 0.9]].some(([x, z]) => o.position.x === x && o.position.z === z)).forEach(o => scene.remove(o));
beams.forEach(b => b.material.color.setHex(0xe6ffcf));
const reedMat = new THREE.MeshStandardMaterial({ color: 0x7a9a3c, roughness: 0.8 });
for (const [x, z, h] of [[-3.2, -2.2, 3.6], [-2.9, -2.6, 3.0], [3.3, -2.0, 3.4], [3.0, -2.5, 2.8], [-3.6, 0.2, 3.2]]) {
  part(new THREE.CylinderGeometry(0.035, 0.05, h, 6), reedMat, scene, x, h / 2, z).rotation.z = (x > 0 ? -1 : 1) * 0.06;
}
const padMat = new THREE.MeshStandardMaterial({ color: 0x5aa83f, roughness: 0.7, side: THREE.DoubleSide });
for (const [x, z, r, a] of [[-1.6, -1.8, 0.55, 0.3], [1.4, -2.2, 0.45, 2.1], [2.6, 0.2, 0.5, 4.0], [-2.4, 0.6, 0.4, 5.2]]) {
  const pad = part(new THREE.CircleGeometry(1, 28, a + 0.25, Math.PI * 2 - 0.5), padMat, scene, x, 3.6, z, r, r, 1); pad.rotation.x = -Math.PI / 2;
}
const lily = new THREE.Group(); lily.position.set(-1.45, 3.62, -1.7); scene.add(lily);
const petal = new THREE.MeshStandardMaterial({ color: 0xffd3e6, roughness: 0.6 });
for (let i = 0; i < 8; i++) { const p = part(ball, petal, lily, Math.cos(i / 8 * Math.PI * 2) * 0.1, 0.06, Math.sin(i / 8 * Math.PI * 2) * 0.1, 0.05, 0.03, 0.1); p.rotation.y = -i / 8 * Math.PI * 2; }
part(ball, new THREE.MeshStandardMaterial({ color: 0xffd23f }), lily, 0, 0.09, 0, 0.04, 0.03, 0.04);

// ---- the axolotl: a big round head with a wide smile, three frilly gills on each side, four stubby legs and a long flat tail fin
const COLORS = { Pink: [0xf7b6c8, 0xe8467c, 0xfcd3de], Gold: [0xf6d36b, 0xf08a3c, 0xfbe6a6], Wild: [0x7d8c55, 0xb0607a, 0xa3b277],
  Lavender: [0xc8a6e8, 0x9b59d0, 0xdcc6f2], Blue: [0x8fbcec, 0x3d6fc4, 0xb5d4f4] };
const skin = new THREE.MeshStandardMaterial({ color: COLORS.Pink[0], roughness: 0.55 });
const gillMat = new THREE.MeshStandardMaterial({ color: COLORS.Pink[1], roughness: 0.5 });
const finMat = new THREE.MeshStandardMaterial({ color: COLORS.Pink[2], roughness: 0.55 });

const root = new THREE.Group(); root.rotation.order = "YXZ"; scene.add(root);
const body = new THREE.Group(); root.add(body);
part(ball, skin, body, 0, 0, 0, 0.24, 0.22, 0.42);                               // the long soft body
part(ball, finMat, body, 0, -0.06, 0.02, 0.2, 0.15, 0.36);                       // the pale belly
part(ball, finMat, body, 0, 0.2, -0.12, 0.03, 0.08, 0.3);                        // a low fin along the back
const head = new THREE.Group(); head.position.set(0, 0.06, 0.48); body.add(head);
part(ball, skin, head, 0, 0, 0, 0.33, 0.25, 0.27);                               // the big round head
const gills = [];                                                                // three frilly stalks a side, fluffed with little puffs
for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
  const g = new THREE.Group(); g.position.set(0.26 * s, 0.12 - k * 0.1, -0.08); g.rotation.set(0, 0, s * (0.9 - k * 0.55)); head.add(g); gills.push([g, s, k]);
  part(ball, gillMat, g, 0.13 * s, 0, 0, 0.13, 0.035, 0.035);                    // the stalk, pointing out and back
  for (let i = 0; i < 4; i++) part(ball, gillMat, g, (0.06 + i * 0.055) * s, 0.04, 0, 0.03, 0.05, 0.03);   // the frills on top
}
const legs = [];
for (const [lz, s] of [[0.24, -1], [0.24, 1], [-0.22, -1], [-0.22, 1]]) {
  const g = new THREE.Group(); g.position.set(0.2 * s, -0.12, lz); body.add(g); legs.push(g);
  part(ball, skin, g, 0.05 * s, -0.06, 0, 0.06, 0.09, 0.06);
  for (let i = -1; i <= 1; i++) part(ball, finMat, g, (0.07 + Math.abs(i) * 0.005) * s, -0.14, i * 0.035 + 0.02, 0.022, 0.018, 0.03);   // little toes
}
const tail = new THREE.Group(); tail.position.set(0, 0.02, -0.38); body.add(tail);
part(ball, skin, tail, 0, 0, -0.16, 0.1, 0.12, 0.24);
part(ball, finMat, tail, 0, 0.02, -0.34, 0.025, 0.17, 0.3);                       // the flat paddle fin
const eyes = [];
for (const s of [-1, 1]) {
  const eye = cartoonEye(head, 0.2 * s, 0.1, 0.17, s, 0.6); eye.rotation.y = 0.7 * s; eyes.push(eye);
  part(ball, blush, head, 0.2 * s, -0.04, 0.17, 0.05, 0.025, 0.03).rotation.y = 0.6 * s;
}
const smile = part(smileGeo, dark, head, 0, -0.06, 0.27); smile.rotation.set(-0.2, 0, Math.PI); smile.scale.set(1.6, 1.1, 1);

const colorRow = document.getElementById("x-colors");
for (const [label, [c1, c2, c3]] of Object.entries(COLORS)) {
  const b = document.createElement("button");
  b.className = "swatch"; b.style.background = `linear-gradient(180deg, ${swatchHex(c1)} 55%, ${swatchHex(c2)} 55%)`;
  b.setAttribute("aria-label", label); b.setAttribute("aria-pressed", label === "Pink");
  b.onclick = () => { skin.color.setHex(c1); gillMat.color.setHex(c2); finMat.color.setHex(c3); colorRow.querySelectorAll(".swatch").forEach(s => s.setAttribute("aria-pressed", s === b)); start("shake", label + " axolotl! Wiggle wiggle!"); };
  colorRow.append(b);
}
let act = null, actStart = 0, heading = 0, heading0 = 0, nextPuff = 0;
const DUR = { swim: 5.0, gills: 2.4, walk: 4.0, bubbles: 3.0, hop: 1.4, shake: 0.9 };
function start(name, line) { sfx(name); act = name; actStart = performance.now(); heading0 = heading; if (line) say(line); controls.autoRotate = false; }
document.getElementById("x-b-swim").onclick = () => start("swim", "Swim with me!");
document.getElementById("x-b-gills").onclick = () => start("gills", "Look at my fluffy gills!");
document.getElementById("x-b-walk").onclick = () => start("walk", "I can walk on the bottom too!");
document.getElementById("x-b-bubbles").onclick = () => start("bubbles", "Blub blub!");
const nameEl = document.getElementById("name");
try { const n = localStorage.getItem("axolotl-name"); if (n) nameEl.textContent = n; } catch (e) {}
document.getElementById("x-b-name").onclick = () => {
  const names = ["Axel", "Lottie", "Squishy", "Mochi", "Gilly", "Noodle", "Wiggles", "Bloop", "Peaches"];
  const n = takeName() || names[Math.floor(Math.random() * names.length)];
  nameEl.textContent = n; try { localStorage.setItem("axolotl-name", n); } catch (e) {}
  start("hop", "My name is " + n + "!");
};
canvas.addEventListener("pointerup", e => { if (isTap(e)) tapped(e, root, () => {
  start(Math.random() < 0.5 ? "hop" : "gills", ["Hee hee!", "Big smile!", "That tickles!", "Best friends!"][Math.floor(Math.random() * 4)]);
  popHearts(4, head.localToWorld(V(0, 0.3, 0.1)));
}); });

const clock = new THREE.Clock();
const plush = plushAll(root, { mats: [[skin, 0.012], [gillMat, 0.006], [finMat, 0.008]] });
plush.buttons(eyes, 0.6);
plush.resurface([smile]);
function frame() {
  plush.recolor();
  const t = clock.getElapsedTime(), now = performance.now(), m = calm ? 0 : 1;
  const a = act ? (now - actStart) / 1000 : 0, d = act ? DUR[act] : 1, p = clamp01(a / d);
  if (act && a > d) act = null;

  // idle: floats in place, turned so the gills show, tail and gills waving slowly
  heading = camAngle() + 0.7 + Math.sin(t * 0.3) * 0.25 * m;
  let x = 0, z = 0, y = 1.1 + Math.sin(t * 1.0) * 0.07 * m, pitch = 0, roll = 0, amp = 0.25 * m, sp = 3, fluff = 0, step = 0, tuck = 1;
  if (act === "swim") {            // a lap around the reef, legs tucked in, tail doing the work
    const [lx, lz, h] = lap(ease.inOut(p) * Math.PI * 2, 1.5, heading0); x = lx; z = lz; heading = h; roll = -Math.sin(p * Math.PI) * 0.25; amp = 0.55; sp = 8; tuck = 0.3;
  } else if (act === "gills") {    // stops, faces you and fluffs its gills out wide
    heading = camAngle(); fluff = Math.sin(p * Math.PI); amp = 0.1;
  } else if (act === "walk") {     // sinks to the sand and walks along on its stubby legs
    heading = heading0; const sink = Math.min(1, a / 0.6, (d - a) / 0.6);
    y = lerp(y, 0.27, ease.inOut(clamp01(sink))); const D = Math.sin(p * Math.PI) * 1.2; x = Math.sin(heading0) * D; z = Math.cos(heading0) * D;
    step = sink > 0.9 ? 1 : 0; amp = 0.35; sp = 6;
  } else if (act === "bubbles") {  // tips its head up and blows a little stream of bubbles
    heading = heading0; pitch = -0.25 * Math.sin(p * Math.PI); amp = 0.12;
    if (a > 0.3 && a < 2.6 && t > nextPuff) { nextPuff = t + 0.14; const q = head.localToWorld(V(0, -0.04, 0.32)); bubble(q.x, q.y, q.z, 0.03 + Math.random() * 0.03); }
  } else if (act === "hop") {
    y += Math.sin(p * Math.PI) * 0.4; heading = heading0 + ease.inOut(p) * Math.PI * 2; amp = 0.45; sp = 8; fluff = Math.sin(p * Math.PI) * 0.6;
  } else if (act === "shake") {
    roll = Math.sin(a * 30) * 0.15 * (1 - p); heading = heading0; fluff = 1 - p;
  }

  const swish = Math.sin(t * sp);
  root.position.set(x, y, z); root.rotation.set(pitch, heading, roll);
  body.rotation.y = -swish * amp * 0.15;
  tail.rotation.y = swish * amp;
  head.rotation.y = swish * amp * 0.1;
  gills.forEach(([g, s, k]) => {   // a slow wave, and a wide fluff for the gill trick
    g.rotation.y = s * (0.5 + fluff * 0.5) + Math.sin(t * 2 + k) * 0.12 * (m || 0.3);
    g.scale.setScalar(1 + fluff * 0.25);
  });
  legs.forEach((g, i) => {
    const ph = (i === 0 || i === 3) ? 0 : Math.PI;   // walk with opposite corners together
    g.rotation.x = step * Math.sin(t * 7 + ph) * 0.6;
    g.rotation.z = (i % 2 ? 1 : -1) * (1 - tuck) * 0.9;
  });
  const blink = blinkAmount(t);
  eyes.forEach(e => e.scale.y = Math.max(0.08, 1 - blink));

  reefTick(t, m); tickPops(now);
  controls.update();
  renderer.render(scene, camera);
  if (myGen === GEN) requestAnimationFrame(frame);
}
frame();
