// ==== toy box ====
// Play that every pal shares: snack, counting, bath, bedtime, dress-up, games, drawing, photo, stickers, parade.
// A pal joins in with three lines (tools/add_play.py puts them in): PLAY.attach({...}) once before its first frame, and
// PLAY.tick() / PLAY.after() around its render. Everything here works from those handles, so no pal needs its own copy.
const PLAY = (() => {
  const $ = id => document.getElementById(id);
  const load = k => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const rnd = n => Math.floor(Math.random() * n), pickOf = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let P = null, holder = null, mode = null, tidy = null, hat = null, copy = null, wantShot = false, shotUrl = "", shotBlob = null, marching = 0;
  const things = [], timers = [], pics = {}, triedPic = {};
  const off = { x: 0, tx: 0, s: 1, ts: 1, y: 0, vy: 0 };      // where the holder puts the pal: sideways, size, a little hop
  const later = (fn, ms) => { const p = P, id = setTimeout(() => { if (P === p) fn(); }, ms); timers.push(id); return id; };
  const palName = () => $("name").textContent;
  const nameOf = (id, label) => { try { return localStorage.getItem(id + "-name") || label; } catch (e) { return label; } };
  const tricksOf = id => [...document.querySelectorAll("#panel-" + id + " button")].filter(b => /-b-/.test(b.id) && !/-b-name$/.test(b.id));
  const trickName = b => b.id.split("-b-")[1];

  // what each pal likes best, and treats: [picture, word, people food?]
  const FAV = { possum: ["🍇", "grapes"], giraffe: ["🍃", "leaves"], gorilla: ["🥬", "leafy greens"], otter: ["🐟", "fish"], sloth: ["🌿", "leaves"],
    monkey: ["🍌", "bananas"], chicken: ["🌽", "corn"], cow: ["🌾", "hay"], pigeon: ["🌻", "seeds"], flamingo: ["🦐", "shrimp"], owl: ["🐛", "bugs"],
    tarantula: ["🦗", "crickets"], octopus: ["🦐", "shrimp"], fish: ["🐛", "worms"], axolotl: ["🐛", "worms"], crab: ["🌿", "seaweed"],
    lobster: ["🐚", "clams"], manta: ["🦐", "tiny shrimp"], whale: ["🦐", "krill"] };
  const TREATS = [["🍎", "apples"], ["🥕", "carrots"], ["🍉", "watermelon"], ["🍓", "strawberries"], ["🥦", "broccoli"], ["🍕", "pizza", 1], ["🍪", "cookies", 1], ["🧀", "cheese", 1]];
  const FACTS = {
    possum: ["Possums play dead when they are scared.", "Baby possums ride on their mom's back.", "A possum can grab branches with its tail."],
    giraffe: ["Giraffes are the tallest animals on land.", "A giraffe's tongue is dark and very long.", "Every giraffe has its own pattern of spots."],
    gorilla: ["Gorillas beat their chests to say, here I am!", "Gorillas build a new nest to sleep in every night.", "Gorillas eat mostly plants."],
    otter: ["Sea otters hold hands when they sleep, so they don't drift apart.", "Otters use rocks to crack open shells.", "Otters have very thick fur to keep warm."],
    sloth: ["Sloths move so slowly that green algae grows in their fur.", "Sloths are good swimmers.", "Sloths spend most of their life hanging in trees."],
    monkey: ["Many monkeys use their tails to hold on to branches.", "Monkeys live in groups called troops.", "Monkeys groom each other to stay friends."],
    chicken: ["Hens talk to their chicks before they hatch.", "Chickens take dust baths to keep clean.", "Birds like chickens are living relatives of dinosaurs."],
    cow: ["A cow chews its food twice.", "Cows have best friends.", "A cow spends most of the day eating and chewing."],
    pigeon: ["Pigeons can find their way home from far away.", "Pigeons bob their heads to help them see while walking.", "Both pigeon parents feed their babies."],
    flamingo: ["Flamingos turn pink from the food they eat.", "Flamingos eat with their heads upside down.", "Flamingos can sleep standing on one leg."],
    owl: ["Owls can turn their heads most of the way around.", "Owls fly almost silently.", "Most owls are awake at night."],
    tarantula: ["Tarantulas have eight legs and eight eyes.", "Tarantulas are covered in tiny hairs that help them feel.", "A young tarantula can grow back a lost leg."],
    octopus: ["An octopus has three hearts.", "An octopus has eight arms.", "Octopuses can change color to hide."],
    fish: ["Fish breathe underwater with gills.", "Many fish swim together in groups called schools.", "Most fish have no eyelids, so they sleep with their eyes open."],
    axolotl: ["Axolotls can grow back a lost leg.", "Axolotls keep their feathery gills their whole life.", "Wild axolotls come from lakes near Mexico City."],
    crab: ["Most crabs walk sideways.", "Crabs have ten legs, counting their claws.", "A crab wears its skeleton on the outside."],
    lobster: ["Lobsters taste with their legs.", "Lobsters keep growing their whole lives.", "Blue lobsters are very rare."],
    manta: ["Manta rays have the biggest brain of any fish.", "Manta rays swim by flapping their fins like wings.", "Little fish clean manta rays, like a car wash."],
    whale: ["Whales breathe air through a blowhole.", "Humpback whales sing long songs.", "The blue whale is the biggest animal on Earth."] };
  const HUES = { red: "#e2453b", blue: "#3f7fd0", yellow: "#f5c21b", green: "#3fae5a", purple: "#8a5fd0", orange: "#f08a3c", pink: "#f07fb0" };
  const SHAPES = { circle: '<circle cx="50" cy="50" r="42"/>', square: '<rect x="10" y="10" width="80" height="80" rx="8"/>', triangle: '<polygon points="50,8 94,90 6,90"/>',
    star: '<polygon points="50,5 61,38 96,38 68,59 79,93 50,72 21,93 32,59 4,38 39,38"/>', heart: '<path d="M50 90C8 60 0 32 24 17c14-8 26 2 26 14 0-12 12-22 26-14 24 15 16 43-26 73z"/>' };
  const TILES = [["snack", "🍎", "Snack"], ["count", "🔢", "Count"], ["bath", "🛁", "Bath"], ["sleep", "🌙", "Bedtime"], ["dress", "🎩", "Dress up"], ["hide", "🙈", "Hide and seek"],
    ["peek", "👀", "Peekaboo"], ["copy", "🎵", "Copy me"], ["catch", "⭐", "Catch"], ["find", "🎈", "Find it"], ["music", "🎹", "Music"], ["draw", "🖍️", "Draw"],
    ["photo", "📷", "Photo"], ["fact", "💡", "Fun fact"], ["book", "📒", "Stickers"], ["parade", "🎉", "Parade"]];
  const ACTS = [["snack", "🍎"], ["count", "🔢"], ["bath", "🛁"], ["sleep", "🌙"], ["hat", "🎩"], ["hide", "🙈"], ["peek", "👀"], ["copy", "🎵"], ["catch", "⭐"], ["find", "🎈"],
    ["music", "🎹"], ["draw", "🖍️"], ["photo", "📷"], ["fact", "💡"], ["parade", "🎉"]];

  // ---- talking: a card of words
  function speak(t) {}   // ponytail: silent for now. The browser's computer voice was scary (Nick, 2026-12-05); recorded pal voices get played here.
  let noteTimer;
  function note(t, ms = 3500, aloud = t) { const n = $("play-note"); n.textContent = t; n.hidden = false; clearTimeout(noteTimer); noteTimer = setTimeout(() => n.hidden = true, ms); if (aloud) speak(aloud); }

  // ---- where the pal is: its box in the world (B), with centre C and size S
  const B = new THREE.Box3(), C = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion();
  function palBox(o) { B.setFromObject(o || P.root); B.getCenter(C); B.getSize(S); }
  function hearts(n = 4) { palBox(); P.popHearts(n, new THREE.Vector3(C.x, C.y + S.y * 0.2, C.z)); }
  function halfW() { palBox(); return Math.tan(P.camera.fov * Math.PI / 360) * P.camera.position.distanceTo(C) * P.camera.aspect; }   // half the screen's width, in world units, at the pal

  // ---- stickers and care, kept on this device
  function earn(key) {
    const s = load("pals-stickers") || {}, mine = s[who] = s[who] || {}; if (mine[key]) return;
    mine[key] = 1; save("pals-stickers", s); sparkle(0.1);
    const b = $("toybox"); b.classList.remove("earned"); void b.offsetWidth; b.classList.add("earned");
  }
  const careOf = () => (load("pals-care") || {})[who] || {};
  function careSet(k) { const c = load("pals-care") || {}; (c[who] = c[who] || {})[k] = Date.now(); save("pals-care", c); want(); }
  function mood() {            // gentle: a pal is only ever a little hungry, sleepy or ready for a bath
    const c = careOf(), now = Date.now(), H = 3600e3;
    if (!c.fed || now - c.fed > 3 * H) return ["snack", "I'm a little hungry!"];
    if (!c.slept || now - c.slept > 14 * H) return ["sleep", "I'm a bit sleepy."];
    if (!c.bath || now - c.bath > 24 * H) return ["bath", "I could use a bath!"];
    return [null, "I feel great today!"];
  }
  function want() { const need = mood()[0], t = TILES.find(x => x[0] === need); if (t) $("toybox").dataset.want = t[1]; else delete $("toybox").dataset.want; }

  // ---- my own things in the pal's scene
  function drop(o) { if (o.parent) o.parent.remove(o); if (o.material) { if (o.material.map && !o.userData.shared) o.material.map.dispose(); o.material.dispose(); } }
  function sprite(ch, size) {
    const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d");
    g.font = '100px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, 64, 70);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, transparent: true }));
    s.scale.setScalar(size); s.renderOrder = 999; s.raycast = () => {}; return s;
  }
  function fly(ch, done) {     // a snack flies up from the bottom of the screen to the pal, then "chomp"
    palBox(); const cam = P.camera, to = C.clone(); to.y += S.y * 0.12; to.add(cam.position.clone().sub(C).setLength(Math.min(S.x, S.z) * 0.35));
    const from = new THREE.Vector3((Math.random() - .5) * 0.8, -1.15, to.clone().project(cam).z).unproject(cam), arc = S.y * 0.35;
    const s = sprite(ch, Math.max(0.35, S.y * 0.22)), t0 = performance.now(); P.scene.add(s); whoosh(0, 0.3);
    things.push({ o: s, tick(now) {
      const k = Math.min(1, (now - t0) / 650); s.position.lerpVectors(from, to, k); s.position.y += Math.sin(k * Math.PI) * arc; s.material.rotation = k * 3;
      if (k >= 1) { noise(0.06, 900, 0.2, 0, 2); noise(0.06, 700, 0.2, 0.14, 2); done(); return false; }
    } });
  }

  // ---- hats: small soft shapes, one unit wide, sitting on y = 0
  const hatMesh = (g, geo, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.75 })); m.position.set(x, y, z); g.add(m); return m; };
  const HATS = {
    party() { const g = new THREE.Group(); hatMesh(g, new THREE.ConeGeometry(0.34, 0.85, 28), 0x4fb3ff, 0, 0.42); hatMesh(g, new THREE.TorusGeometry(0.33, 0.05, 10, 28), 0xff5fa2, 0, 0.03).rotation.x = Math.PI / 2;
      hatMesh(g, new THREE.SphereGeometry(0.1, 16, 12), 0xffd23f, 0, 0.87); for (let i = 0; i < 5; i++) hatMesh(g, new THREE.SphereGeometry(0.045, 10, 8), 0xffd23f, Math.cos(i * 1.257) * 0.2, 0.35, Math.sin(i * 1.257) * 0.2); return g; },
    top() { const g = new THREE.Group(); hatMesh(g, new THREE.CylinderGeometry(0.56, 0.56, 0.06, 32), 0x2b2457, 0, 0.03); hatMesh(g, new THREE.CylinderGeometry(0.33, 0.36, 0.62, 32), 0x2b2457, 0, 0.36);
      hatMesh(g, new THREE.CylinderGeometry(0.37, 0.37, 0.12, 32), 0xe2453b, 0, 0.13); return g; },
    crown() { const g = new THREE.Group(); hatMesh(g, new THREE.CylinderGeometry(0.4, 0.36, 0.26, 28), 0xf5c21b, 0, 0.13);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; hatMesh(g, new THREE.ConeGeometry(0.1, 0.24, 10), 0xf5c21b, Math.cos(a) * 0.33, 0.36, Math.sin(a) * 0.33); hatMesh(g, new THREE.SphereGeometry(0.05, 10, 8), i % 2 ? 0xe2453b : 0x3f7fd0, Math.cos(a + 0.52) * 0.39, 0.13, Math.sin(a + 0.52) * 0.39); } return g; },
    bow() { const g = new THREE.Group(); for (const s of [-1, 1]) hatMesh(g, new THREE.ConeGeometry(0.24, 0.44, 18), 0xf07fb0, 0.24 * s, 0.2).rotation.z = Math.PI / 2 * s; hatMesh(g, new THREE.SphereGeometry(0.11, 16, 12), 0xd9538f, 0, 0.2); return g; },
    flower() { const g = new THREE.Group(); hatMesh(g, new THREE.SphereGeometry(0.15, 16, 12), 0xf5c21b, 0, 0.16);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = hatMesh(g, new THREE.SphereGeometry(0.17, 14, 10), 0xff8fc0, Math.cos(a) * 0.27, 0.12, Math.sin(a) * 0.27); p.scale.y = 0.4; } return g; },
    cap() { const g = new THREE.Group(); hatMesh(g, new THREE.SphereGeometry(0.42, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), 0xe2453b); const brim = hatMesh(g, new THREE.CylinderGeometry(0.3, 0.3, 0.04, 24), 0xb5302a, 0, 0.03, 0.42); brim.scale.z = 0.9;
      hatMesh(g, new THREE.SphereGeometry(0.06, 10, 8), 0xffffff, 0, 0.42); return g; },
  };
  function setHat(id, quiet) {
    if (hat) { hat.traverse(o => { if (o.material) o.material.dispose(); if (o.geometry) o.geometry.dispose(); }); P.scene.remove(hat); hat = null; }
    if (!quiet) { const h = load("pals-hats") || {}; h[who] = id; save("pals-hats", h); }
    if (id && HATS[id]) { hat = HATS[id](); hat.traverse(o => { o.raycast = () => {}; o.castShadow = true; }); P.scene.add(hat); }
  }

  // ---- an activity: it takes over the bottom bar until Done
  function begin(name, opts = {}) {
    end(); mode = name; document.body.classList.add("playing"); document.body.classList.toggle("keep-panel", !!opts.keepPanel);
    $("play-row").replaceChildren(); $("play-bar").hidden = false; $("play-touch").hidden = !opts.touch; P.controls.autoRotate = false;
  }
  function end() {
    timers.splice(0).forEach(clearTimeout); if (!mode) return;
    mode = null; const f = tidy; tidy = null; if (f) f();
    for (const id of ["play-bar", "play-touch", "play-draw", "play-field", "play-night", "play-curtain", "play-note"]) $(id).hidden = true;
    $("play-field").replaceChildren(); document.body.classList.remove("playing", "keep-panel"); off.tx = 0; off.ts = 1; want();
  }
  function barBtn(text, cls, title, fn) { const b = document.createElement("button"); b.className = cls; b.textContent = text; b.setAttribute("aria-label", title); b.onclick = fn; $("play-row").append(b); return b; }

  function snack() {
    begin("snack"); let busy = false;
    const menu = [[...FAV[who], "fav"], [...pickOf(TREATS.filter(t => t[2])).slice(0, 2), "people"], ...shuffle(TREATS.filter(t => !t[2])).slice(0, 2).map(t => [t[0], t[1], "ok"])];
    shuffle(menu).forEach(([ch, nm, kind]) => barBtn(ch, "pb", nm, () => {
      if (busy) return; busy = true;
      fly(ch, () => {
        busy = false; earn("snack");
        if (kind === "fav") { careSet("fed"); P.start("hop", "Yum!"); note("Yum! I love " + nm + "!", 2600); hearts(); }
        else if (kind === "people") { P.start("shake", "Hee hee!"); note("Hee hee! That's people food!", 2600); }
        else { careSet("fed"); P.say("Mmm!"); note("Mmm, " + nm + ". Thank you!", 2400); }
      });
    }));
    note("What would I like to eat?", 3000);
  }
  function count() {
    begin("count"); const [ch, nm] = FAV[who], W = ["", "One", "Two", "Three", "Four", "Five"]; let goal = 0, n = 0, flying = 0;
    const round = () => { goal = 2 + rnd(4); n = 0; note("Feed me " + goal + " " + nm + "!", 6000, "Feed me " + W[goal] + " " + nm + "!"); };
    barBtn(ch, "pb big", nm, () => {
      if (n + flying >= goal) return; flying++;
      fly(ch, () => {
        flying--; n++;
        if (n < goal) note(n + "  " + W[n] + "!", 1600, W[n] + "!");
        else { note(n + "  " + W[n] + "! Thank you!", 2800, W[n] + "! Thank you!"); hearts(); P.start("hop", "Yum yum!"); careSet("fed"); earn("count"); later(round, 3800); }
      });
    });
    round();
  }
  let sudsTex = null;
  function suds() {
    if (!sudsTex) { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), r = g.createRadialGradient(24, 22, 2, 32, 32, 30);
      r.addColorStop(0, "#ffffff"); r.addColorStop(0.75, "rgba(232,246,255,.95)"); r.addColorStop(1, "rgba(160,205,240,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); sudsTex = new THREE.CanvasTexture(c); }
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sudsTex, transparent: true, depthWrite: false })); s.userData.shared = true; s.raycast = () => {}; return s;
  }
  function bath() {
    begin("bath", { touch: true }); palBox();
    const touch = $("play-touch"), ray = new THREE.Raycaster(), v = new THREE.Vector2(), all = [], unit = Math.max(0.14, Math.min(S.x, S.y, S.z) * 0.2);
    let n = 0, lastAt = 0, down = false, rinsing = false;
    const rinse = () => {
      rinsing = true; note("All clean!", 2600); sparkle(); P.start("shake", "All clean!"); earn("bath"); careSet("bath"); const t0 = performance.now();
      things.push({ o: new THREE.Object3D(), tick(now) {
        const k = (now - t0) / 1400; all.forEach(s => { s.position.y += unit * 0.05; s.material.opacity = Math.max(0, 1 - k); });
        if (k >= 1) { all.splice(0).forEach(drop); n = 0; rinsing = false; return false; }
      } });
    };
    const scrub = e => {
      const now = performance.now(); if (!down || rinsing || now - lastAt < 45) return; lastAt = now;
      v.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(v, P.camera);
      const hit = ray.intersectObject(P.root, true)[0]; if (!hit) return;
      const s = suds(); s.scale.setScalar(unit * (0.7 + Math.random() * 0.9));
      s.position.copy(hit.point).add(P.camera.position.clone().sub(hit.point).setLength(unit * 0.3)); P.root.worldToLocal(s.position); P.root.add(s);
      all.push(s); if (all.length > 70) drop(all.shift()); noise(0.05, 2600, 0.05, 0, 2); if (++n >= 45) rinse();
    };
    touch.onpointerdown = e => { down = true; scrub(e); }; touch.onpointermove = scrub; touch.onpointerup = touch.onpointercancel = () => down = false;
    tidy = () => all.splice(0).forEach(drop); note("Scrub me with your finger!", 3200);
  }
  function sleep() {
    begin("sleep"); const night = $("play-night"), t0 = performance.now(); night.hidden = false; note("Night night, " + palName() + ".", 2600);
    const song = [659, 659, 784, 0, 659, 659, 784, 0, 659, 784, 1047, 988, 880, 880, 784, 0]; let i = 0;
    const hum = () => { const f = song[i++ % song.length]; if (f) tone(f / 2, f / 2, 0.55, "sine", 0.1); later(hum, 620); }; later(hum, 900);
    night.onclick = () => { const slept = performance.now() - t0 > 2500; end(); P.start("hop", "Good morning!"); note("Good morning!", 2200); if (slept) { earn("sleep"); careSet("slept"); } };
  }
  function dress() {
    begin("dress"); const cur = (load("pals-hats") || {})[who] || "";
    const btns = [["", "🚫", "no hat"], ["party", "🥳", "party hat"], ["top", "🎩", "top hat"], ["crown", "👑", "crown"], ["bow", "🎀", "bow"], ["flower", "🌸", "flower"], ["cap", "🧢", "cap"]].map(([id, ch, title]) => {
      const b = barBtn(ch, "pb", title, () => { setHat(id); btns.forEach(x => x.setAttribute("aria-pressed", x === b)); if (id) { P.start("hop", "Ooh!"); note("I love my " + title + "!", 2400); earn("hat"); } });
      b.setAttribute("aria-pressed", id === cur); return b;
    });
    note("Pick a hat for me!", 2600);
  }
  function hide() {
    begin("hide"); const field = $("play-field");
    const round = () => {
      const hw = halfW(); field.replaceChildren(); field.hidden = true; note("I'm going to hide! One, two, three!", 2600); off.ts = 0; whoosh(0.1, 0.5);
      later(() => {
        field.hidden = false; note("Where am I?", 5000); const where = rnd(3);
        ["🌳", "🎁", "🧺"].forEach((ch, i) => {
          const b = document.createElement("button"); b.className = "spot"; b.textContent = ch; b.style.left = (20 + i * 30) + "%"; b.setAttribute("aria-label", "Look here");
          b.onclick = () => {
            if (b.classList.contains("no")) return;
            if (i !== where) { b.classList.add("no"); boing(0, 0.7); note("Not here! Try again!", 2200); return; }
            field.hidden = true; off.x = off.tx = (i - 1) * 0.6 * hw * 0.8; off.ts = 1; later(() => off.tx = 0, 1000);
            P.start("hop", "You found me!"); note("You found me!", 2600); later(hearts, 350); earn("hide"); later(round, 4400);
          };
          field.append(b);
        });
      }, 2700);
    };
    round();
  }
  function peek() {
    begin("peek"); const cur = $("play-curtain"), words = "Where is " + palName() + "? Tap!"; cur.querySelector("p").textContent = words; cur.classList.remove("open"); cur.hidden = false; speak(words);
    cur.onclick = () => {
      if (cur.classList.contains("open")) return; cur.classList.add("open"); P.start("hop", "Peekaboo!"); note("Peekaboo!", 2000); later(hearts, 250); earn("peek");
      later(() => { cur.classList.remove("open"); speak(words); }, 3200);
    };
  }
  function copyMe() {          // the pal does some of its own tricks; the child taps the same buttons back
    begin("copy", { keepPanel: true }); const btns = tricksOf(who), dur = b => ((P.DUR && P.DUR[trickName(b)]) || 2.5) * 1000;
    const c = copy = { seq: [], i: 0, showing: true, len: 2 };
    const show = () => {
      c.showing = true; c.i = 0; note("Watch me!", 2000); let t = 1500;
      c.seq.forEach(b => { later(() => { b.classList.add("glow"); b.click(); }, t); t += dur(b) + 300; later(() => b.classList.remove("glow"), t - 250); });
      later(() => { c.showing = false; note("Your turn! Copy me!", 3000); }, t);
    };
    const fresh = () => { c.seq = Array.from({ length: c.len }, () => pickOf(btns)); show(); };
    c.tap = b => {
      if (c.showing) return;
      if (b !== c.seq[c.i]) { c.showing = true; later(() => { note("Oops! Watch again.", 2000); later(show, 1500); }, dur(b)); return; }
      if (++c.i === c.seq.length) { c.showing = true; later(() => { note("You did it!", 2400); hearts(); earn("copy"); c.len = Math.min(4, c.len + 1); later(fresh, 2800); }, dur(b)); }
    };
    tidy = () => { btns.forEach(b => b.classList.remove("glow")); copy = null; };
    fresh();
  }
  function catchGame() {       // stars fall; slide a finger to move the pal under them. Nothing is lost by missing.
    begin("catch", { touch: true }); const field = $("play-field"), touch = $("play-touch"), items = []; field.hidden = false;
    let got = 0, sent = 0, last = performance.now(), over = false; note("Catch the falling stars! Slide your finger.", 3500);
    touch.onpointerdown = touch.onpointermove = e => { off.tx = (e.clientX / innerWidth * 2 - 1) * halfW() * 0.85; };
    const spawn = () => {
      if (sent >= 12) return; sent++; const el = document.createElement("div"), x = (0.12 + Math.random() * 0.76) * innerWidth;
      el.className = "faller"; el.textContent = sent % 4 ? "⭐" : FAV[who][0]; el.style.left = x + "px"; el.style.top = "-40px"; field.append(el); items.push({ el, x, y: -40 }); later(spawn, 950);
    };
    later(spawn, 1600);
    things.push({ o: new THREE.Object3D(), tick(now) {
      if (mode !== "catch" || over) return false; const dt = Math.min(50, now - last); last = now; palBox();
      const p = C.clone().project(P.camera), px = (p.x + 1) / 2 * innerWidth, py = (1 - p.y) / 2 * innerHeight, reach = Math.max(64, innerWidth * 0.13);
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i]; it.y += dt * innerHeight / 2600; it.el.style.top = it.y + "px";
        const hit = it.y > py - reach && it.y < py + reach * 0.6 && Math.abs(it.x - px) < reach;
        if (hit || it.y > innerHeight + 60) { it.el.remove(); items.splice(i, 1); if (hit) { got++; boing(0, 1.4 + got * 0.08); off.vy = 0.05; } }
      }
      if (sent >= 12 && !items.length) {
        over = true; note(got ? "You caught " + got + "!" : "Let's try again!", 2800); if (got) { hearts(); P.start("hop", "Hooray!"); earn("catch"); }
        later(catchGame, 4200); return false;
      }
    } });
  }
  function find() {            // colours one round, shapes the next
    begin("find"); const field = $("play-field"); field.hidden = false; let n = 0;
    const round = () => {
      field.replaceChildren(); const byColour = n % 2 === 0, names = shuffle(Object.keys(byColour ? HUES : SHAPES)).slice(0, 4), goal = pickOf(names);
      note(byColour ? "Pop the " + goal + " balloon!" : "Tap the " + goal + "!", 7000);
      names.forEach((nm, i) => {
        const b = document.createElement("button"); b.className = "pick"; b.style.left = (14 + i * 24) + "%"; b.style.animationDelay = (-i * 0.6) + "s"; b.setAttribute("aria-label", nm);
        b.innerHTML = '<svg viewBox="0 0 100 100" fill="' + (byColour ? HUES[nm] : pickOf(Object.values(HUES))) + '">' + (byColour ? '<ellipse cx="50" cy="42" rx="36" ry="40"/><polygon points="50,80 42,94 58,94"/>' : SHAPES[nm]) + "</svg>";
        b.onclick = () => {
          if (nm !== goal) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); boing(0, 0.7); note((byColour ? "That one is " + nm + ". Find " : "That is a " + nm + ". Find the ") + goal + "!", 4500); return; }
          b.classList.add("yes"); sfx("pop"); n++;
          if (n % 5) later(round, 900); else { note("Great job!", 2600); hearts(); P.start("hop", "Hooray!"); earn("find"); later(round, 3200); }
        };
        field.append(b);
      });
    };
    round();
  }
  function music() {
    begin("music"); let n = 0; const hue = Object.values(HUES).concat("#4fc3c8");
    [523, 587, 659, 698, 784, 880, 988, 1047].forEach((f, i) => {
      const b = barBtn("", "key", "Note " + (i + 1), null); b.style.height = (124 - i * 8) + "px"; b.style.background = hue[i];
      b.onpointerdown = e => { e.preventDefault(); tone(f, f, 0.6, "triangle", 0.3); off.vy = 0.045; if (++n === 8) earn("music"); };
    });
    note("Play me a song!", 2600);
  }
  function draw() {
    begin("draw"); const c = $("play-draw"), g = c.getContext("2d"), dpr = Math.min(devicePixelRatio, 2); c.width = innerWidth * dpr; c.height = innerHeight * dpr; c.hidden = false;
    let ink = HUES.red, last = null, len = 0; g.lineCap = g.lineJoin = "round"; g.lineWidth = 12 * dpr;
    c.onpointerdown = e => { last = [e.clientX * dpr, e.clientY * dpr]; g.fillStyle = ink; g.beginPath(); g.arc(last[0], last[1], 6 * dpr, 0, 7); g.fill(); };
    c.onpointermove = e => { if (!last) return; const p = [e.clientX * dpr, e.clientY * dpr]; g.strokeStyle = ink; g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke();
      len += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; if (len > 600 * dpr) earn("draw"); };
    c.onpointerup = c.onpointercancel = () => last = null;
    const dots = Object.entries(HUES).slice(0, 6).map(([nm, hex]) => { const b = barBtn("", "dot", nm, () => { ink = hex; dots.forEach(d => d.setAttribute("aria-pressed", d === b)); }); b.style.background = hex; return b; });
    dots[0].setAttribute("aria-pressed", true);
    barBtn("🧽", "pb", "Wipe it clean", () => g.clearRect(0, 0, c.width, c.height)); barBtn("📷", "pb", "Take a photo", photo);
    tidy = () => g.clearRect(0, 0, c.width, c.height); note("Draw with your finger!", 2600);
  }
  function fact() { const f = FACTS[who] || []; if (!f.length) return; const k = load("pals-fact") || 0; save("pals-fact", k + 1); note(f[k % f.length], 7000); earn("fact"); }

  // ---- pictures: the photo booth, and the small portrait each pal gets for the sticker book and the parade
  function sky(g, w, h) { const cs = getComputedStyle(document.body), grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, cs.getPropertyValue("--sky-top").trim() || "#2b2457"); grad.addColorStop(1, cs.getPropertyValue("--sky-bot").trim() || "#6a4f8c"); g.fillStyle = grad; g.fillRect(0, 0, w, h); }
  function portrait() {
    triedPic[who] = true;
    try { const src = P.canvas, w = src.width, h = src.height, side = Math.min(w, h) * 0.66, c = document.createElement("canvas"); c.width = c.height = 120; const g = c.getContext("2d");
      sky(g, 120, 120); g.drawImage(src, (w - side) / 2, h * 0.5 - side / 2, side, side, 0, 0, 120, 120); pics[who] = c.toDataURL("image/jpeg", 0.8); localStorage.setItem("pals-pic-" + who, pics[who]); } catch (e) {}
  }
  const getPic = id => { if (!(id in pics)) { try { pics[id] = localStorage.getItem("pals-pic-" + id) || ""; } catch (e) { pics[id] = ""; } } return pics[id]; };
  function photo() { wantShot = true; noise(0.05, 3000, 0.2); }
  function shoot() {           // runs right after the pal's render, while the picture is still in the canvas
    const src = P.canvas, w = src.width, h = src.height, c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
    sky(g, w, h); g.drawImage(src, 0, 0); if (!$("play-draw").hidden) g.drawImage($("play-draw"), 0, 0, w, h);
    const size = Math.round(Math.min(w, h) * 0.075); g.font = "700 " + size + 'px Fredoka, "Trebuchet MS", sans-serif'; g.textAlign = "center"; g.lineJoin = "round";
    g.lineWidth = size * 0.28; g.strokeStyle = "rgba(43,36,87,.85)"; g.strokeText(palName(), w / 2, size * 1.7); g.fillStyle = "#fff"; g.fillText(palName(), w / 2, size * 1.7);
    portrait(); earn("photo");
    c.toBlob(b => {
      if (!b) return; if (shotUrl) URL.revokeObjectURL(shotUrl); shotBlob = b; shotUrl = URL.createObjectURL(b); $("play-shot").src = shotUrl; $("play-save").href = shotUrl;
      let can = false; try { can = !!navigator.canShare && navigator.canShare({ files: [new File([b], "creature-pal.png", { type: "image/png" })] }); } catch (e) {}
      $("play-share").hidden = !can;
    }, "image/png");
  }
  function book() {
    const s = load("pals-stickers") || {}, wrap = $("play-pals"); wrap.replaceChildren(); let total = 0;
    for (const [id, label] of FRIENDS) {
      const mine = s[id] || {}, tricks = tricksOf(id).map(trickName), got = tricks.filter(t => mine["t:" + t]).length; total += got + ACTS.filter(([k]) => mine[k]).length;
      const b = document.createElement("button"), pic = getPic(id), face = document.createElement(pic ? "img" : "span"), nm = document.createElement("span"), line = document.createElement("small");
      if (pic) { face.src = pic; face.alt = ""; } else { face.className = "q"; face.textContent = "?"; }
      const won = document.createElement("b"); won.textContent = ACTS.filter(([k]) => mine[k]).map(a => a[1]).join("");   // the games played with this pal
      nm.textContent = nameOf(id, label); line.textContent = "⭐ " + got + " of " + tricks.length;
      b.append(face, nm, line, won); b.onclick = () => { $("play-book").hidden = true; switchTo(id); }; wrap.append(b);
    }
    $("play-total").textContent = total ? "You have " + total + (total === 1 ? " sticker!" : " stickers!") + " Tap a pal to visit." : "Play with a pal to earn stickers.";
    $("play-book").hidden = false;
  }
  function parade() {          // every pal met so far marches by, as its portrait
    const list = FRIENDS.map(([id, label]) => [getPic(id), nameOf(id, label)]).filter(p => p[0]);
    if (!list.length) { note("Play with a pal first, then we can have a parade!", 4000); return; }
    const el = $("play-parade"), h = document.createElement("h2"), cross = 8000, gap = 1700, lap = Math.max(cross, list.length * gap); h.textContent = "Pal parade!"; el.replaceChildren(h);
    list.forEach(([pic, name], i) => { const m = document.createElement("div"), img = new Image(), b = document.createElement("b"); m.className = "m"; img.src = pic; img.alt = ""; b.textContent = name;
      m.append(img, b); el.append(m);
      m.animate([{ left: "100%" }, { left: "-40%", offset: cross / lap }, { left: "-40%" }], { duration: lap, delay: i * gap, iterations: Infinity }); });
    const tune = [523, 523, 659, 784, 784, 659, 523, 0, 587, 587, 698, 880, 880, 698, 587, 0]; let i = 0;
    clearInterval(marching); marching = setInterval(() => { const f = tune[i++ % tune.length]; if (f) tone(f, f, 0.2, "triangle", 0.16); if (i % 2) noise(0.05, 300, 0.08); }, 240);
    el.hidden = false; earn("parade");
  }
  function stopParade() { clearInterval(marching); $("play-parade").hidden = true; }

  // ---- the toy box sheet
  const RUN = { snack, count, bath, sleep, dress, hide, peek, copy: copyMe, catch: catchGame, find, music, draw, photo, fact, book, parade };
  function openSheet() { if (!P) return; end(); const [need, line] = mood(); $("play-mood").textContent = palName() + ": " + line; document.querySelectorAll("#play-tiles button").forEach(b => b.classList.toggle("want", b.dataset.id === need)); $("play-sheet").hidden = false; }
  for (const [id, ch, label] of TILES) { const b = document.createElement("button"), s = document.createElement("span"); s.textContent = ch; b.dataset.id = id; b.append(s, label);
    b.onclick = () => { $("play-sheet").hidden = true; audio(); RUN[id](); }; $("play-tiles").append(b); }
  $("toybox").onclick = openSheet; $("play-close").onclick = () => $("play-sheet").hidden = true; $("play-done").onclick = end;
  $("play-book-close").onclick = () => $("play-book").hidden = true; $("play-photo-close").onclick = () => $("play-photo").hidden = true; $("play-parade").onclick = stopParade; $("play-shot").onload = () => $("play-photo").hidden = false;
  $("play-share").onclick = () => { try { navigator.share({ files: [new File([shotBlob], "creature-pal.png", { type: "image/png" })] }).catch(() => {}); } catch (e) {} };
  for (const id of ["play-sheet", "play-book", "play-photo"]) $(id).addEventListener("click", e => { if (e.target === $(id)) $(id).hidden = true; });
  addEventListener("click", e => {          // every trick a pal does earns its sticker; Copy me listens here too
    const b = e.target.closest && e.target.closest('.panel button[id*="-b-"]'); if (!b || /-b-name$/.test(b.id)) return;
    if (copy) { if (!copy.showing) earn("t:" + trickName(b)); copy.tap(b); } else earn("t:" + trickName(b));
  });

  return {
    attach(h) {
      end(); stopParade(); things.length = 0; hat = null; P = h; P.born = performance.now();
      holder = new THREE.Group(); (h.root.parent || h.scene).add(holder); holder.add(h.root);   // between the pal and whatever held it Object.assign(off, { x: 0, tx: 0, s: 1, ts: 1, y: 0, vy: 0 });
      setHat((load("pals-hats") || {})[who] || "", true); want();
    },
    tick() {
      if (!P) return; const now = performance.now();
      for (let i = things.length - 1; i >= 0; i--) if (things[i].tick(now) === false) { drop(things[i].o); things.splice(i, 1); }
      off.x += (off.tx - off.x) * 0.18; off.s += (off.ts - off.s) * 0.2; off.y = Math.max(0, off.y + off.vy); off.vy = off.y > 0 ? off.vy - 0.006 : 0;
      holder.position.setFromMatrixColumn(P.camera.matrixWorld, 0).multiplyScalar(off.x); holder.position.y += off.y;
      if (holder.parent !== P.scene) holder.position.applyQuaternion(holder.parent.getWorldQuaternion(Q).invert());
      holder.scale.setScalar(Math.max(0.001, off.s));
      if (hat) {
        palBox(P.head || P.root); hat.visible = off.s > 0.05 && isFinite(S.x) && S.x > 0;
        if (hat.visible) { hat.position.set(C.x, B.max.y - S.y * 0.1, C.z); hat.scale.setScalar(Math.min(1, Math.max(0.22, P.head ? Math.min(S.x, S.z) * 0.8 : Math.min(S.x, S.y, S.z) * 0.45)) * off.s); P.root.getWorldQuaternion(hat.quaternion); }
      }
    },
    after() {
      if (!P) return;
      if (wantShot) { wantShot = false; shoot(); }
      else if (!triedPic[who] && !mode && performance.now() - P.born > 3000 && !getPic(who)) portrait();
    },
  };
})();
// ==== end toy box ====
