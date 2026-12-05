// ---- the lagoon: flamingos wade in warm, shallow salty lagoons, so a sandy shore, a sheet of shallow water,
// mud-mound nests, a few rocks and reeds, and low hills far off
controls.target.set(0, 1.15, 0); controls.minDistance = 4; camera.position.set(2.8, 2.4, 7);
const hm = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 48), hm(0xe8d3a8)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const WATER_Y = 0.1;
const water = new THREE.Mesh(new THREE.CircleGeometry(5.2, 56), new THREE.MeshStandardMaterial({ color: 0x4fb3d9, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.72 }));
water.rotation.x = -Math.PI / 2; water.position.y = WATER_Y; water.receiveShadow = true; scene.add(water);
const mud = hm(0x9c7a58);
for (const [x, z] of [[-3.0, -2.6], [-2.1, -3.3], [3.2, -2.9]]) {   // mud-mound nests out of the water
  part(new THREE.CylinderGeometry(0.28, 0.5, 0.3, 16), mud, scene, x, 0.15, z);
  part(ball, hm(0xf3efe6), scene, x, 0.32, z, 0.09, 0.07, 0.11);   // an egg on top
}
const rock = hm(0x8d8a84);
for (const [x, z, s] of [[2.4, 1.6, 0.25], [-2.8, 1.2, 0.18], [1.2, -3.4, 0.3]]) part(new THREE.DodecahedronGeometry(1, 0), rock, scene, x, s * 0.4, z, s, s * 0.6, s);
const reedMat = hm(0x8aa64a);
for (const [x, z, h] of [[-4.6, -1.0, 1.6], [-4.4, -1.4, 1.3], [4.5, -0.6, 1.5], [4.7, -1.1, 1.2], [-4.0, 2.0, 1.1]]) {
  part(new THREE.CylinderGeometry(0.03, 0.045, h, 6), reedMat, scene, x, h / 2, z).rotation.z = (x > 0 ? -1 : 1) * 0.08;
}
const hillCols = [0xd9a98f, 0xc99a86, 0xe2b79c];
for (let i = 0; i < 6; i++) part(ball, hm(hillCols[i % 3]), scene, -8 + i * 3.2, 0, -10 - (i % 2) * 1.5, 2.4, 1.0 + (i % 3) * 0.4, 1.2);
const ripples = [];                // little rings that spread out where a foot or beak touches the water
const rippleMat = () => new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
for (let i = 0; i < 12; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 32), rippleMat()); r.rotation.x = -Math.PI / 2; r.visible = false; scene.add(r); ripples.push({ r, born: -9 }); }
let nextRipple = 0;
function ripple(x, z, t) { const q = ripples.reduce((a, b) => a.born < b.born ? a : b); q.born = t; q.r.position.set(x, WATER_Y + 0.005, z); q.r.visible = true; }
function lagoonTick(t, m) {
  water.material.opacity = 0.7 + Math.sin(t * 0.8) * 0.03 * m;
  for (const q of ripples) { const age = t - q.born; if (age > 1.6) { q.r.visible = false; continue; } const s = 0.08 + age * 0.35; q.r.scale.set(s, s, s); q.r.material.opacity = 0.6 * (1 - age / 1.6); }
}

// ---- the flamingo: a round pink plush body on two long thin legs that bend backward at the ankle, a long S-shaped neck,
// a small head and a thick beak that bends down to a black tip; wings with black flight feathers that show when it opens them
const COLORS = { Pink: [0xf58fae, 0xe8668f], Coral: [0xff8a73, 0xf0654f], Sunset: [0xffa65c, 0xf27e3a], Lavender: [0xc9a2ea, 0xa77ad6], Snow: [0xfbf4f2, 0xf2cfd8] };
const feather = new THREE.MeshStandardMaterial({ color: COLORS.Pink[0], roughness: 0.9 });
const legMat = new THREE.MeshStandardMaterial({ color: COLORS.Pink[1], roughness: 0.6 });
const wingTip = new THREE.MeshStandardMaterial({ color: 0x24202a, roughness: 0.9 });
const beakMat = new THREE.MeshStandardMaterial({ color: 0xf7e6df, roughness: 0.5 }), beakTip = new THREE.MeshStandardMaterial({ color: 0x1d1a20, roughness: 0.4 });
const root = new THREE.Group(); root.rotation.order = "YXZ"; scene.add(root);
const body = new THREE.Group(); root.add(body);
part(ball, feather, body, 0, 1.3, -0.02, 0.3, 0.26, 0.42);                    // the round body
part(ball, feather, body, 0, 1.36, -0.42, 0.15, 0.1, 0.15);                   // the tail tuft
const wings = [];
for (const s of [-1, 1]) {
  const w = new THREE.Group(); w.position.set(0.25 * s, 1.38, 0.02); body.add(w);
  part(ball, feather, w, 0.02 * s, 0, -0.08, 0.08, 0.19, 0.34);
  part(ball, wingTip, w, 0.03 * s, -0.03, -0.38, 0.05, 0.09, 0.13);            // black flight feathers at the back
  wings.push(w);
}
const legs = [];
const shin = new THREE.CylinderGeometry(0.028, 0.028, 0.5, 8), shank = new THREE.CylinderGeometry(0.025, 0.028, 0.56, 8);
for (const s of [-1, 1]) {
  const hip = new THREE.Group(); hip.position.set(0.1 * s, 1.12, 0); body.add(hip);
  part(shin, legMat, hip, 0, -0.25, 0);
  const knee = new THREE.Group(); knee.position.set(0, -0.5, 0); hip.add(knee);   // really the ankle: it bends backward
  part(ball, legMat, knee, 0, 0, 0, 0.042, 0.042, 0.042);
  part(shank, legMat, knee, 0, -0.28, 0);
  part(ball, legMat, knee, 0, -0.6, 0.06, 0.08, 0.02, 0.11);                     // the webbed foot
  legs.push([hip, knee]);
}
const NECK = 16, neck = [];          // each bead is its own group, so the neck can curve freely while the plush shape stays soft
for (let i = 0; i < NECK; i++) { const g = new THREE.Group(); body.add(g); part(ball, feather, g, 0, 0, 0, 0.074 - i * 0.001, 0.074 - i * 0.001, 0.074 - i * 0.001); neck.push(g); }
const head = new THREE.Group(); body.add(head);
part(ball, feather, head, 0, 0, 0, 0.12, 0.115, 0.15);
const beak = new THREE.Group(); beak.position.set(0, -0.02, 0.12); head.add(beak);
part(ball, beakMat, beak, 0, 0, 0.07, 0.05, 0.055, 0.1);
const bend = new THREE.Group(); bend.position.set(0, 0, 0.15); bend.rotation.x = 0.9; beak.add(bend);   // the beak bends down
part(ball, beakTip, bend, 0, 0, 0.05, 0.038, 0.042, 0.075);
const eyes = [];
for (const s of [-1, 1]) {
  const e = cartoonEye(head, 0.085 * s, 0.035, 0.08, s, 0.5); e.rotation.y = 0.55 * s; eyes.push(e);
  part(ball, blush, head, 0.09 * s, -0.04, 0.07, 0.03, 0.018, 0.015).rotation.y = 0.6 * s;
}
const NECK0 = V(0, 1.42, 0.3), HEAD0 = V(0, 2.15, 0.34);
const bez = (a, b, c, d, u) => { const k = 1 - u; return a.clone().multiplyScalar(k * k * k).addScaledVector(b, 3 * k * k * u).addScaledVector(c, 3 * k * u * u).addScaledVector(d, u * u * u); };
function placeNeck(hp, sway) {     // an S-curve from the shoulders up to the head
  const c1 = NECK0.clone().add(V(sway * 0.3, 0.3, 0.28)), c2 = hp.clone().add(V(-sway * 0.2, -0.45, -0.3));
  neck.forEach((g, i) => g.position.copy(bez(NECK0, c1, c2, hp, (i + 0.5) / NECK)));
  head.position.copy(hp);
}
placeNeck(HEAD0, 0);

const colorRow = document.getElementById("fl-colors");
for (const [label, [c1, c2]] of Object.entries(COLORS)) {
  const b = document.createElement("button");
  b.className = "swatch"; b.style.background = `linear-gradient(180deg, ${swatchHex(c1)} 60%, ${swatchHex(c2)} 60%)`;
  b.setAttribute("aria-label", label); b.setAttribute("aria-pressed", label === "Pink");
  b.onclick = () => { feather.color.setHex(c1); legMat.color.setHex(c2); colorRow.querySelectorAll(".swatch").forEach(x => x.setAttribute("aria-pressed", x === b)); start("shake", label + " flamingo! Honk honk!"); };
  colorRow.append(b);
}
let act = null, actStart = 0, heading = 0, heading0 = 0;
const DUR = { leg: 4.0, wade: 5.0, dance: 3.4, snack: 3.6, hop: 1.2, shake: 0.9 };
function start(name, line) { sfx(name); act = name; actStart = performance.now(); heading0 = heading; if (line) say(line); controls.autoRotate = false; }
document.getElementById("fl-b-leg").onclick = () => start("leg", "I can stand on one leg!");
document.getElementById("fl-b-wade").onclick = () => start("wade", "Splish splash, wading in the lagoon!");
document.getElementById("fl-b-dance").onclick = () => start("dance", "Flamingo dance! Left, right, left!");
document.getElementById("fl-b-snack").onclick = () => start("snack", "Upside down for a shrimp snack!");
const nameEl = document.getElementById("name");
try { const n = localStorage.getItem("flamingo-name"); if (n) nameEl.textContent = n; } catch (e) {}
document.getElementById("fl-b-name").onclick = () => {
  const names = ["Flora", "Mingo", "Rosie", "Bubblegum", "Twiggy", "Coral", "Pinky", "Sunny", "Lady Legs"];
  const n = takeName() || names[Math.floor(Math.random() * names.length)];
  nameEl.textContent = n; try { localStorage.setItem("flamingo-name", n); } catch (e) {}
  start("hop", "My name is " + n + "!");
};
canvas.addEventListener("pointerup", e => { if (isTap(e)) tapped(e, root, () => {
  start(Math.random() < 0.5 ? "hop" : "shake", ["Honk!", "Pink power!", "That tickles!", "Best friends!"][Math.floor(Math.random() * 4)]);
  popHearts(4, head.getWorldPosition(PV()));
}); });

const plush = plushAll(root, { mats: [[feather, 0.035], [wingTip, 0.025]] });
plush.buttons(eyes, 0.5, 0.03);
const clock = new THREE.Clock(), hp = V();
function frame() {
  plush.recolor();
  const t = clock.getElapsedTime(), now = performance.now(), m = calm ? 0 : 1;
  const a = act ? (now - actStart) / 1000 : 0, d = act ? DUR[act] : 1, p = clamp01(a / d);
  if (act && a > d) act = null;

  // idle: standing tall in the shallows, a slow sway, a look this way and that
  heading = camAngle() + 0.5 + Math.sin(t * 0.35) * 0.3 * m;
  let x = 0, z = 0, y = 0, roll = 0, sway = Math.sin(t * 0.7) * 0.15 * m, open = 0, headTurn = Math.sin(t * 0.5) * 0.4 * m, flip = 0;
  let lift = [0, 0], step = [0, 0];
  hp.copy(HEAD0).add(V(0, Math.sin(t * 1.1) * 0.03 * m, 0));
  if (act === "leg") {             // tucks one leg up under its body and balances, wobbling a little
    heading = camAngle() + 0.9; const up = Math.min(1, a / 0.6, (d - a) / 0.6);
    lift[0] = ease.inOut(clamp01(up)); roll = Math.sin(a * 3) * 0.05 * lift[0]; headTurn = Math.sin(a * 1.5) * 0.3;
  } else if (act === "wade") {     // a lap through the water, lifting each foot high
    const [lx, lz, h] = lap(ease.inOut(p) * Math.PI * 2, 1.3, heading0); x = lx; z = lz; heading = h;
    const ph = a * 6; step = [Math.sin(ph), Math.sin(ph + Math.PI)]; hp.y -= 0.08; hp.z += 0.08; sway = Math.sin(ph) * 0.1;
    if (t > nextRipple) { nextRipple = t + 0.33; ripple(x + Math.sin(heading) * 0.1, z + Math.cos(heading) * 0.1, t); }
  } else if (act === "dance") {    // the flamingo march: head flagging left and right, wings flashing their black tips
    heading = camAngle(); headTurn = Math.sin(a * 8) * 0.9; open = Math.max(0, Math.sin(a * 4)) ; step = [Math.sin(a * 8), Math.sin(a * 8 + Math.PI)].map(v => v * 0.5);
    hp.y += 0.05;
  } else if (act === "snack") {    // dips its head all the way down to the water, upside down, and sweeps it side to side
    heading = heading0; const down = Math.min(1, a / 0.8, (d - a) / 0.7), k = ease.inOut(clamp01(down));
    hp.lerp(V(Math.sin(a * 5) * 0.12 * k, WATER_Y + 0.12, 0.75), k); flip = k * Math.PI; sway = 0;
    if (k > 0.9 && t > nextRipple) { nextRipple = t + 0.25; const w = head.getWorldPosition(PV()); ripple(w.x, w.z, t); }
  } else if (act === "hop") {
    y = Math.sin(p * Math.PI) * 0.4; heading = heading0 + ease.inOut(p) * Math.PI * 2; open = Math.sin(p * Math.PI);
  } else if (act === "shake") {    // ruffles its feathers
    roll = Math.sin(a * 40) * 0.08 * (1 - p); heading = heading0; open = Math.sin(p * Math.PI) * 0.4;
  }

  root.position.set(x, y, z); root.rotation.set(0, heading, roll);
  placeNeck(hp, sway);
  head.rotation.set(flip ? 0 : 0.1, headTurn, flip);
  if (flip) head.rotation.x = -flip * 0.35;
  wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * open * 1.1);
  legs.forEach(([hip, knee], i) => {
    const s = Math.max(0, step[i]);
    hip.rotation.x = -0.9 * lift[i] - 0.5 * s + 0.15 * Math.max(0, -step[i]);
    knee.rotation.x = 2.3 * lift[i] + 1.1 * s;
  });
  body.position.y = lift[0] * 0.02;
  lagoonTick(t, m); tickPops(now);
  controls.update();
  renderer.render(scene, camera);
  if (myGen === GEN) requestAnimationFrame(frame);
}
frame();
