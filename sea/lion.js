// ---- the golden savanna at sundown: a flat warm rock to stand on, tall golden grass, one flat-topped acacia, a low
// orange sun sitting on far purple hills (the giraffe's savanna is a sunny midday with clouds; this one is evening)
controls.target.set(0, 1.25, 0); camera.position.set(2.4, 2.5, 6.5);
scene.children.filter(o => o.isHemisphereLight).forEach(h => { h.color.setHex(0xffe2b8); h.groundColor.setHex(0x8a5a2a); h.intensity = 0.8; });
sunLight.color.setHex(0xffc48a); sunLight.intensity = 0.95; sunLight.position.set(-5, 5, 6);
const hm = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 });
const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 48), hm(0xe6c372)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const rockMat = new THREE.MeshStandardMaterial({ color: 0xb98676, roughness: 1, flatShading: true });
const ROCK_Y = 0.42;
part(new THREE.CylinderGeometry(1.55, 1.85, ROCK_Y, 9), rockMat, scene, 0, ROCK_Y / 2, 0);                      // the flat warm rock
for (const [x, z, s] of [[1.7, 1.0, 0.35], [-1.9, 0.6, 0.28], [1.2, -1.7, 0.45]]) part(new THREE.DodecahedronGeometry(1), rockMat, scene, x, s * 0.5, z, s, s * 0.8, s);
const bark = hm(0x5e3f2a), crownMat = hm(0x6f8a3a);
const tree = new THREE.Group(); tree.position.set(3.1, 0, -3.0); scene.add(tree);
part(new THREE.CylinderGeometry(0.1, 0.16, 2.0, 8), bark, tree, 0, 1.0, 0);
for (const s of [-1, 1]) part(new THREE.CylinderGeometry(0.06, 0.09, 1.3, 8), bark, tree, 0.35 * s, 2.45, 0).rotation.z = -0.55 * s;   // the fork
part(ball, crownMat, tree, 0, 3.05, 0, 1.9, 0.22, 1.4); part(ball, crownMat, tree, -0.5, 3.3, 0.2, 1.1, 0.18, 0.9); part(ball, crownMat, tree, 0.7, 3.25, -0.2, 0.9, 0.16, 0.8);
const sun = part(ball, new THREE.MeshBasicMaterial({ color: 0xff9a3c }), scene, -7, 2.0, -22, 2.2, 2.2, 2.2); sun.castShadow = false;
const halo = part(ball, new THREE.MeshBasicMaterial({ color: 0xffd38a, transparent: true, opacity: 0.3 }), scene, -7, 2.0, -22.5, 3.4, 3.4, 3.4); halo.castShadow = false;
for (const [x, z, w, h] of [[-16, -30, 9, 1.6], [-4, -32, 8, 1.1], [9, -30, 10, 1.9], [20, -24, 7, 1.3]]) part(ball, new THREE.MeshBasicMaterial({ color: 0xc98a8e }), scene, x, 0, z, w, h, 3).castShadow = false;   // far hills
const grassMats = [hm(0xe8c15a), hm(0xd8a640), hm(0xf0d27a)], tufts = [];
for (let i = 0; i < 60; i++) {           // golden grass in clumps, kept off the rock
  const a = Math.random() * Math.PI * 2, r = 2.1 + Math.random() * 5.5, g = new THREE.Group(); g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); scene.add(g);
  const tall = 0.4 + Math.random() * 0.5;
  for (let k = 0; k < 5; k++) part(new THREE.ConeGeometry(0.035, tall * (0.7 + Math.random() * 0.5), 4), grassMats[(i + k) % 3], g, Math.cos(k * 1.3) * 0.07, tall * 0.4, Math.sin(k * 1.3) * 0.07).rotation.z = (k - 2) * 0.18;
  tufts.push([g, Math.random() * 6]);
}
function savannaTick(t, m) { tufts.forEach(([g, ph]) => { g.rotation.z = Math.sin(t * 1.1 + ph) * 0.08 * m; g.rotation.x = Math.sin(t * 0.8 + ph) * 0.05 * m; }); }

// ---- the lion: a round plush cub with a big fluffy mane (longer, darker fur), round ears peeping out of it, a cream muzzle,
// button eyes, blush, a little "w" smile, soft cream paws and a tufted tail
const COLORS = { Golden: [0xf0b452, 0xb0621f], Snowy: [0xf7efe2, 0xe2c79c], Cocoa: [0xa0704a, 0x4e2e1a], Bubblegum: [0xffc4d6, 0xe0709a], Starry: [0xb9a8ec, 0x5d48a8] };
const coat = new THREE.MeshStandardMaterial({ color: COLORS.Golden[0], roughness: 0.9 });
const maneMat = new THREE.MeshStandardMaterial({ color: COLORS.Golden[1], roughness: 0.9 });
const cream = new THREE.MeshStandardMaterial({ color: 0xfbe6c2, roughness: 0.9 });
const earIn = new THREE.MeshStandardMaterial({ color: 0xf5b3a8, roughness: 0.9 });
const noseMat = new THREE.MeshStandardMaterial({ color: 0x7a3f3a, roughness: 0.4 });
const tongueMat = new THREE.MeshStandardMaterial({ color: 0xff7f95, roughness: 0.6 });
const root = new THREE.Group(); root.rotation.order = "YXZ"; scene.add(root);
const body = new THREE.Group(); root.add(body);
part(ball, coat, body, 0, 0.72, -0.08, 0.5, 0.44, 0.68);                         // the round body
part(ball, coat, body, 0, 0.86, 0.36, 0.42, 0.42, 0.4);                          // the chest
part(ball, cream, body, 0, 0.6, 0.18, 0.36, 0.28, 0.48);                         // the pale tummy
const legs = [];
for (const [x, z] of [[-0.25, 0.42], [0.25, 0.42], [-0.27, -0.46], [0.27, -0.46]]) {
  const hip = new THREE.Group(); hip.position.set(x, 0.55, z); body.add(hip);
  if (z < 0) part(ball, coat, hip, 0, 0.05, 0, 0.2, 0.24, 0.24);                // round haunches
  part(new THREE.CylinderGeometry(0.13, 0.12, 0.44, 12), coat, hip, 0, -0.2, 0);
  part(ball, cream, hip, 0, -0.45, 0.04, 0.14, 0.1, 0.17);                         // a soft paw
  legs.push(hip);
}
const tail = new THREE.Group(); tail.position.set(0, 0.82, -0.7); body.add(tail);
part(new THREE.CylinderGeometry(0.035, 0.03, 0.55, 8), coat, tail, 0, 0.19, -0.2).rotation.x = -0.8;
part(ball, maneMat, tail, 0, 0.4, -0.42, 0.1, 0.12, 0.1);                         // the tuft
const head = new THREE.Group(); head.position.set(0, 1.28, 0.6); body.add(head);
part(ball, coat, head, 0, 0, 0, 0.4, 0.36, 0.35);                                // the round head
for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; part(ball, maneMat, head, Math.cos(a) * 0.4, Math.sin(a) * 0.37, -0.1, 0.17, 0.17, 0.16); }   // the mane, a fluffy ring round the face
part(ball, maneMat, head, 0, 0, -0.2, 0.44, 0.42, 0.24);                         // and the back of it
for (const s of [-1, 1]) part(ball, cream, head, 0.1 * s, -0.12, 0.27, 0.14, 0.11, 0.1);   // muzzle puffs
part(ball, cream, head, 0, -0.22, 0.22, 0.1, 0.07, 0.08);                         // chin
const nose = part(ball, noseMat, head, 0, -0.04, 0.38, 0.065, 0.045, 0.035);
const smiles = [];
for (const s of [-1, 1]) { const sm = part(smileGeo, dark, head, 0.045 * s, -0.15, 0.37, 0.6, 0.6, 0.6); sm.rotation.z = Math.PI; smiles.push(sm); }
const mouth = new THREE.Group(); mouth.position.set(0, -0.17, 0.36); head.add(mouth);
part(ball, dark, mouth, 0, 0, 0, 0.1, 0.09, 0.035); part(ball, tongueMat, mouth, 0, -0.045, 0.012, 0.065, 0.035, 0.03); mouth.scale.setScalar(0.001);
const eyes = [], ears = [], cheeks = [];
for (const s of [-1, 1]) {
  eyes.push(cartoonEye(head, 0.15 * s, 0.08, 0.3, s, 0.8));
  cheeks.push(part(ball, blush, head, 0.25 * s, -0.08, 0.25, 0.06, 0.035, 0.03));
  const ear = new THREE.Group(); ear.position.set(0.3 * s, 0.42, 0.04); head.add(ear);
  part(ball, coat, ear, 0, 0, 0, 0.12, 0.12, 0.07); part(ball, earIn, ear, 0, 0, 0.05, 0.075, 0.075, 0.03); ears.push(ear);
}

const colorRow = document.getElementById("li-colors");
for (const [label, [c1, c2]] of Object.entries(COLORS)) {
  const b = document.createElement("button");
  b.className = "swatch"; b.style.background = `radial-gradient(circle at 50% 50%, ${swatchHex(c1)} 42%, ${swatchHex(c2)} 45%)`;
  b.setAttribute("aria-label", label); b.setAttribute("aria-pressed", label === "Golden");
  b.onclick = () => { coat.color.setHex(c1); maneMat.color.setHex(c2); colorRow.querySelectorAll(".swatch").forEach(x => x.setAttribute("aria-pressed", x === b)); start("shake", label + " lion! Rawr!"); };
  colorRow.append(b);
}
let act = null, actStart = 0, heading = 0, heading0 = 0;
const DUR = { roar: 2.6, pounce: 3.2, chase: 3.4, stretch: 3.6, hop: 1.2, shake: 0.9 };
function start(name, line) { sfx(name); act = name; actStart = performance.now(); heading0 = heading; if (line) say(line); controls.autoRotate = false; }
document.getElementById("li-b-roar").onclick = () => start("roar", "Rawr! I'm a big brave lion!");
document.getElementById("li-b-pounce").onclick = () => start("pounce", "Wiggle wiggle... pounce!");
document.getElementById("li-b-chase").onclick = () => start("chase", "Come back here, tail!");
document.getElementById("li-b-stretch").onclick = () => start("stretch", "A big stretch, and a big yawn!");
const nameEl = document.getElementById("name");
try { const n = localStorage.getItem("lion-name"); if (n) nameEl.textContent = n; } catch (e) {}
document.getElementById("li-b-name").onclick = () => {
  const names = ["Leo", "Sunny", "Roary", "Mango", "Goldie", "Biscuit", "Marmalade", "Nugget", "Sir Fluffs-a-lot"];
  const n = takeName() || names[Math.floor(Math.random() * names.length)];
  nameEl.textContent = n; try { localStorage.setItem("lion-name", n); } catch (e) {}
  start("hop", "My name is " + n + "!");
};
canvas.addEventListener("pointerup", e => { if (isTap(e)) tapped(e, root, () => {
  start(Math.random() < 0.5 ? "hop" : "roar", ["Rawr!", "Lion hug!", "That tickles!", "Best friends!"][Math.floor(Math.random() * 4)]);
  popHearts(4, head.getWorldPosition(PV()));
}); });

const plush = plushAll(root, { mats: [[coat, 0.035], [maneMat, 0.09], [cream, 0.02], [earIn, 0]] });
plush.buttons(eyes, 0.8, 0.035); plush.resurface([nose, ...smiles, ...cheeks], 0.004); plush.resurface([mouth], -0.01);
const clock = new THREE.Clock();
function frame() {
  if (myGen !== GEN) return;          // another pal has taken the stage: this one's picture is gone, so draw nothing more
  plush.recolor();
  const t = clock.getElapsedTime(), now = performance.now(), m = calm ? 0 : 1;
  const a = act ? (now - actStart) / 1000 : 0, d = act ? DUR[act] : 1, p = clamp01(a / d);
  if (act && a > d) act = null;

  // idle: sits up proud on the rock, breathing, tail swishing, looking about, an ear flick now and then
  heading = camAngle() + Math.sin(t * 0.3) * 0.25 * m;
  let fwd = 0, y = 0, pitch = 0, roll = 0, hx = Math.sin(t * 0.6) * 0.05 * m, hy = Math.sin(t * 0.4) * 0.3 * m, hz = 0, open = 0;
  let tailSw = Math.sin(t * 1.8) * 0.4 * m, tailUp = 0, legF = 0, legB = 0, breathe = 1 + Math.sin(t * 2) * 0.012 * m;
  let earFlick = Math.max(0, Math.sin(t * 0.8)) > 0.97 ? Math.sin(t * 40) * 0.3 : 0;
  const hold = (k0, k1) => ease.inOut(clamp01(Math.min(a / k0, (d - a) / k1)));   // eases in over k0 s, out over the last k1 s
  if (act === "roar") {            // head back, mouth wide, the mane shakes
    heading = camAngle(); const k = hold(0.4, 0.4);
    hx = -0.6 * k; pitch = -0.08 * k; hy = Math.sin(a * 9) * 0.08 * k; hz = Math.sin(a * 22) * 0.14 * k; open = k; tailUp = 0.5 * k; tailSw = Math.sin(a * 14) * 0.3;
  } else if (act === "pounce") {   // crouch and wiggle, leap forward, land, pad back
    heading = heading0;
    if (a < 1.2) { const k = ease.inOut(clamp01(a / 0.4)); y = -0.1 * k; pitch = 0.1 * k; roll = Math.sin(a * 16) * 0.06 * k; tailSw = Math.sin(a * 20) * 0.5; hx = 0.1 * k; legF = -0.2 * k; legB = 0.25 * k; }
    else if (a < 2.0) { const s = (a - 1.2) / 0.8; fwd = 0.9 * ease.out(s); y = Math.sin(s * Math.PI) * 0.7; pitch = -0.35 * Math.cos(s * Math.PI); legF = -0.9 * Math.sin(s * Math.PI); legB = 0.7 * Math.sin(s * Math.PI); tailUp = 0.6; open = Math.sin(s * Math.PI) * 0.6; }
    else { const s = ease.inOut(clamp01((a - 2.0) / 1.1)); fwd = 0.9 * (1 - s); const st = Math.sin(a * 14) * 0.35 * Math.sin(s * Math.PI); legF = st; legB = -st; }
  } else if (act === "chase") {    // round and round after its own tail
    heading = heading0 + ease.inOut(p) * Math.PI * 4; const k = hold(0.3, 0.4);
    hy = 0.7 * k; roll = -0.12 * k; tailSw = -1.0 * k; tailUp = 0.3 * k; const st = Math.sin(a * 16) * 0.45 * k; legF = st; legB = -st; y = Math.abs(Math.sin(a * 8)) * 0.06 * k;
  } else if (act === "stretch") {  // front paws out, chest down, bottom up, then a big yawn
    const k = hold(0.8, 0.8); heading = camAngle() + 0.95 * k; const yawn = Math.sin(clamp01((a - 1.0) / 1.8) * Math.PI);
    legF = -1.1 * k; legB = -0.18 * k; pitch = 0.22 * k; y = -0.12 * k; hx = -0.25 * k - 0.25 * yawn; open = yawn; tailUp = 0.8 * k;
  } else if (act === "hop") {
    y = Math.sin(p * Math.PI) * 0.6; heading = heading0 + ease.inOut(p) * Math.PI * 2; legF = -0.4 * Math.sin(p * Math.PI); legB = 0.4 * Math.sin(p * Math.PI);
  } else if (act === "shake") {    // fluffs its whole mane
    roll = Math.sin(a * 40) * 0.08 * (1 - p); heading = heading0; hz = Math.sin(a * 34) * 0.2 * (1 - p); tailSw = Math.sin(a * 30) * 0.8;
  }

  root.position.set(Math.sin(heading) * fwd, ROCK_Y + y, Math.cos(heading) * fwd); root.rotation.set(pitch, heading, roll);
  body.scale.set(breathe, 1, breathe);
  head.rotation.set(hx, hy, hz); mouth.scale.setScalar(Math.max(0.001, open));
  smiles.forEach(s => s.visible = open < 0.2);
  ears.forEach((e, i) => e.rotation.z = (i ? -1 : 1) * (0.1 + earFlick));
  tail.rotation.set(-tailUp, 0, tailSw);
  legs.forEach((l, i) => l.rotation.x = i < 2 ? legF : legB);
  savannaTick(t, m); tickPops(now);
  controls.update();
  renderer.render(scene, camera);
  if (myGen === GEN) requestAnimationFrame(frame);
}
frame();
