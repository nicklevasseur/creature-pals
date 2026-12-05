// ---- the night forest: owls hunt at night, so a moonlit clearing, a big old tree with a branch to perch on, a full moon,
// stars, mushrooms and fireflies drifting about
controls.target.set(0, 2.0, 0); controls.minDistance = 3.5; camera.position.set(2.4, 2.8, 6.5);
scene.children.filter(o => o.isHemisphereLight).forEach(h => { h.color.setHex(0xb7c4ff); h.groundColor.setHex(0x2a2440); h.intensity = 0.7; });
sunLight.color.setHex(0xcfd8ff); sunLight.intensity = 0.75; sunLight.position.set(-4, 8, 4);
const hm = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 48), hm(0x3f5a3a)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const bark = hm(0x6b4a33), leafMat = hm(0x2f5a3b);
const tree = new THREE.Group(); tree.position.set(-2.7, 0, -0.3); scene.add(tree);
part(new THREE.CylinderGeometry(0.32, 0.45, 4.2, 12), bark, tree, 0, 2.1, 0);
part(ball, leafMat, tree, 0.2, 4.4, 0, 1.5, 1.0, 1.4); part(ball, leafMat, tree, -0.6, 4.0, 0.5, 1.0, 0.8, 1.0); part(ball, leafMat, tree, 0.9, 4.0, -0.4, 0.9, 0.7, 0.9);
part(ball, hm(0x2a1c14), tree, 0.3, 2.9, 0.27, 0.12, 0.18, 0.06);                 // a knot hole
const BRANCH_Y = 1.45;
part(new THREE.CylinderGeometry(0.08, 0.12, 3.4, 10), bark, scene, -1.0, BRANCH_Y, 0).rotation.z = Math.PI / 2;
part(ball, leafMat, scene, 0.75, BRANCH_Y + 0.12, 0, 0.22, 0.15, 0.2);          // a leafy tuft at the branch tip
for (const [x, z, s] of [[2.6, -2.4, 1.2], [3.6, -0.4, 0.9], [-3.8, 1.4, 1.0], [1.0, -4.2, 1.4]]) {
  part(new THREE.CylinderGeometry(0.12 * s, 0.18 * s, 1.8 * s, 8), bark, scene, x, 0.9 * s, z);
  part(new THREE.ConeGeometry(0.8 * s, 2.0 * s, 10), leafMat, scene, x, 2.4 * s, z);
}
for (const [x, z, s] of [[1.2, 0.9, 1], [1.45, 1.1, 0.7], [-1.2, 1.2, 0.8]]) {          // little red mushrooms
  part(new THREE.CylinderGeometry(0.03 * s, 0.04 * s, 0.14 * s, 8), hm(0xf3ead8), scene, x, 0.07 * s, z);
  part(new THREE.SphereGeometry(0.1 * s, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), hm(0xd8453a), scene, x, 0.13 * s, z);
}
const moon = part(ball, new THREE.MeshBasicMaterial({ color: 0xfff4cf }), scene, 4.5, 6.5, -12, 1.1, 1.1, 1.1); moon.castShadow = false;
const starPos = [];
for (let i = 0; i < 160; i++) { const a = Math.random() * Math.PI * 2, e = 0.15 + Math.random() * 0.9; starPos.push(Math.cos(a) * 30 * Math.cos(e), 30 * Math.sin(e), Math.sin(a) * 30 * Math.cos(e)); }
const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12 })));
const flies = [];
for (let i = 0; i < 10; i++) { const f = part(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xf6ff8a, transparent: true }), scene, 0, 0, 0); f.castShadow = false; flies.push([f, Math.random() * 10, 1.5 + Math.random() * 2.5]); }
function forestTick(t, m) {
  flies.forEach(([f, ph, r], i) => { const a = t * 0.25 * (m || 0.0001) + ph; f.position.set(Math.cos(a) * r, 0.6 + (i % 4) * 0.4 + Math.sin(t * 0.9 + ph) * 0.25 * m, Math.sin(a * 1.3) * r * 0.7); f.material.opacity = 0.4 + 0.6 * Math.max(0, Math.sin(t * 2 + ph * 3)); });
}

// ---- the owl: a round plush body with a pale speckled belly, a big head with a heart-shaped face disc, ear tufts,
// huge golden eyes, a little hooked beak, soft wings and yellow feet gripping the branch
const COLORS = { Brown: [0x8a6244, 0xf1e2c6], Snowy: [0xf4f4f0, 0xffffff], Grey: [0x8b8f99, 0xe4e3e0], Rusty: [0xb4643a, 0xf6dcc0], Starry: [0x5a5aa6, 0xd9d6f4] };
const feather = new THREE.MeshStandardMaterial({ color: COLORS.Brown[0], roughness: 0.9 });
const cream = new THREE.MeshStandardMaterial({ color: COLORS.Brown[1], roughness: 0.9 });
const spotMat = new THREE.MeshStandardMaterial({ color: 0x5a3c28, roughness: 0.9 });
const gold = new THREE.MeshStandardMaterial({ color: 0xffc23a, roughness: 0.35 }), beakMat = new THREE.MeshStandardMaterial({ color: 0x3d3430, roughness: 0.5 });
const feetMat = new THREE.MeshStandardMaterial({ color: 0xf2b43c, roughness: 0.6 });
const root = new THREE.Group(); root.rotation.order = "YXZ"; scene.add(root);
const body = new THREE.Group(); root.add(body);
part(ball, feather, body, 0, 0.42, -0.02, 0.34, 0.4, 0.31);                     // the round body
part(ball, cream, body, 0, 0.38, 0.12, 0.26, 0.31, 0.2);                         // the pale belly
for (const [x, y] of [[-0.1, 0.5], [0.08, 0.44], [-0.04, 0.32], [0.12, 0.26], [-0.13, 0.2]]) part(ball, spotMat, body, x, y, 0.31, 0.024, 0.02, 0.015);   // belly speckles
part(ball, feather, body, 0, 0.1, -0.24, 0.13, 0.08, 0.16);                      // the tail
const wings = [];
for (const s of [-1, 1]) {
  const w = new THREE.Group(); w.position.set(0.3 * s, 0.6, -0.02); body.add(w);
  part(ball, feather, w, 0.02 * s, -0.2, 0, 0.08, 0.28, 0.22);
  wings.push(w);
}
const head = new THREE.Group(); head.position.set(0, 0.95, 0.02); body.add(head);
part(ball, feather, head, 0, 0, 0, 0.36, 0.31, 0.31);                             // the big round head
const face = part(ball, cream, head, 0, -0.02, 0.17, 0.3, 0.25, 0.16);                         // the face disc
for (const s of [-1, 1]) { const tuft = part(ball, feather, head, 0.22 * s, 0.28, 0.02, 0.07, 0.15, 0.06); tuft.rotation.z = -0.45 * s; }   // ear tufts
const eyes = [];
for (const s of [-1, 1]) {        // big golden eyes with round black pupils; an eye group scales down to blink or wink
  const e = new THREE.Group(); e.position.set(0.135 * s, 0.03, 0.3); e.rotation.y = 0.25 * s; e.scale.setScalar(1.25); head.add(e);
  part(new THREE.CircleGeometry(0.105, 28), new THREE.MeshStandardMaterial({ color: 0x3d2a1e, roughness: 0.8 }), e, 0, 0, -0.002);   // a dark rim
  part(new THREE.CircleGeometry(0.09, 28), gold, e, 0, 0, 0.001);
  part(new THREE.CircleGeometry(0.052, 24), dark, e, 0, 0, 0.004);
  part(new THREE.CircleGeometry(0.018, 12), shine, e, 0.025 * s, 0.028, 0.006);
  eyes.push(e);
}
const beakGeo = new THREE.ConeGeometry(0.04, 0.12, 10); beakGeo.rotateX(Math.PI / 2 + 0.6);
const beak = part(beakGeo, beakMat, head, 0, -0.08, 0.32);
const feet = [];
for (const s of [-1, 1]) {
  const f = new THREE.Group(); f.position.set(0.12 * s, 0.03, 0.06); body.add(f); feet.push(f);
  for (const r of [-0.35, 0, 0.35]) { const toe = part(new THREE.CylinderGeometry(0.022, 0.016, 0.13, 6), feetMat, f, Math.sin(r) * 0.05, -0.02, Math.cos(r) * 0.06); toe.rotation.set(Math.PI / 2 + 0.5, 0, -r); }
}

const colorRow = document.getElementById("ow-colors");
for (const [label, [c1, c2]] of Object.entries(COLORS)) {
  const b = document.createElement("button");
  b.className = "swatch"; b.style.background = `radial-gradient(circle at 50% 60%, ${swatchHex(c2)} 38%, ${swatchHex(c1)} 40%)`;
  b.setAttribute("aria-label", label); b.setAttribute("aria-pressed", label === "Brown");
  b.onclick = () => { feather.color.setHex(c1); cream.color.setHex(c2); colorRow.querySelectorAll(".swatch").forEach(x => x.setAttribute("aria-pressed", x === b)); start("shake", label + " owl! Hoo hoo!"); };
  colorRow.append(b);
}
let act = null, actStart = 0, heading = 0, heading0 = 0;
const DUR = { hoot: 2.6, turn: 3.2, fly: 5.5, wink: 1.6, hop: 1.2, shake: 0.9 };
function start(name, line) { sfx(name); act = name; actStart = performance.now(); heading0 = heading; if (line) say(line); controls.autoRotate = false; }
document.getElementById("ow-b-hoot").onclick = () => start("hoot", "Hoo-hoo! Hoo-hoo!");
document.getElementById("ow-b-turn").onclick = () => start("turn", "I can turn my head almost all the way around!");
document.getElementById("ow-b-fly").onclick = () => start("fly", "Swooping through the night, quiet as a whisper!");
document.getElementById("ow-b-wink").onclick = () => start("wink", "Wink!");
const nameEl = document.getElementById("name");
try { const n = localStorage.getItem("owl-name"); if (n) nameEl.textContent = n; } catch (e) {}
document.getElementById("ow-b-name").onclick = () => {
  const names = ["Hootie", "Ollie", "Luna", "Professor", "Whoo", "Acorn", "Midnight", "Feathers", "Sage"];
  const n = takeName() || names[Math.floor(Math.random() * names.length)];
  nameEl.textContent = n; try { localStorage.setItem("owl-name", n); } catch (e) {}
  start("hop", "My name is " + n + "!");
};
canvas.addEventListener("pointerup", e => { if (isTap(e)) tapped(e, root, () => {
  start(Math.random() < 0.5 ? "hop" : "hoot", ["Hoo!", "Night night!", "That tickles!", "Best friends!"][Math.floor(Math.random() * 4)]);
  popHearts(4, head.getWorldPosition(PV()));
}); });

const plush = plushAll(root, { mats: [[feather, 0.04], [cream, 0.03], [spotMat, 0.03]], paint: [spotMat], felt: o => o === face });   // a smooth felt face so the eyes stand out
plush.resurface(eyes, 0.008); plush.resurface([beak], -0.02);
const clock = new THREE.Clock(), PERCH = BRANCH_Y + 0.09;
function frame() {
  plush.recolor();
  const t = clock.getElapsedTime(), now = performance.now(), m = calm ? 0 : 1;
  const a = act ? (now - actStart) / 1000 : 0, d = act ? DUR[act] : 1, p = clamp01(a / d);
  if (act && a > d) act = null;

  // idle: perched on the branch, a slow sway, a head tilt now and then
  heading = camAngle() + Math.sin(t * 0.25) * 0.2 * m;
  let x = 0, z = 0, y = PERCH, pitch = 0, roll = 0, puff = 1, flap = 0, open = 0, wink = -1;
  let hy = Math.sin(t * 0.4) * 0.35 * m, tilt = Math.sin(t * 0.3) * 0.15 * m;
  if (act === "hoot") {            // puffs out its chest and bows with each hoo
    heading = camAngle(); const beat = Math.max(0, Math.sin(a * 5.2)); puff = 1 + beat * 0.08; pitch = beat * 0.15; hy = 0; tilt = 0;
  } else if (act === "turn") {     // turns its head one way, then the other, almost all the way round
    heading = camAngle(); tilt = 0; hy = Math.sin(p * Math.PI * 2) * 2.4 * ease.inOut(Math.sin(p * Math.PI));
  } else if (act === "fly") {      // drops off the branch, swoops a lap round the clearing and lands back on the branch
    const up = a < 0.5 ? ease.out(a / 0.5) : a > d - 0.9 ? 1 - ease.inOut((a - (d - 0.9)) / 0.9) : 1;
    const [lx, lz, h] = lap(ease.inOut(clamp01((a - 0.3) / (d - 1.0))) * Math.PI * 2, 1.5, heading0); x = lx * up; z = lz * up; heading = h;
    y = PERCH + up * 0.5 + Math.sin(a * 2) * 0.15 * up; open = up; flap = Math.sin(a * 9) * 0.6 * up; pitch = 0.2 * up; roll = -0.35 * up * Math.sin(p * Math.PI);
  } else if (act === "wink") {
    heading = camAngle(); wink = Math.min(1, Math.sin(p * Math.PI) * 1.8); tilt = 0.25 * Math.sin(p * Math.PI);
  } else if (act === "hop") {
    y = PERCH + Math.sin(p * Math.PI) * 0.45; heading = heading0 + ease.inOut(p) * Math.PI * 2; open = Math.sin(p * Math.PI); flap = Math.sin(a * 24) * 0.5;
  } else if (act === "shake") {    // fluffs every feather
    roll = Math.sin(a * 40) * 0.08 * (1 - p); heading = heading0; puff = 1 + Math.sin(p * Math.PI) * 0.1;
  }

  root.position.set(x, y, z); root.rotation.set(pitch, heading, roll); body.scale.set(puff, puff, puff);
  head.rotation.set(0, hy, tilt);
  wings.forEach((w, i) => w.rotation.z = (i ? 1 : -1) * (open * 1.2 + Math.max(0, flap)));
  const blink = blinkAmount(t);
  eyes.forEach((e, i) => e.scale.y = 1.25 * Math.max(0.08, 1 - (i === 1 && wink >= 0 ? wink : blink)));
  forestTick(t, m); tickPops(now);
  controls.update();
  renderer.render(scene, camera);
  if (myGen === GEN) requestAnimationFrame(frame);
}
frame();
