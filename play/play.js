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
  // Spelling words: the Dolch word lists, the sight words and nouns children meet in kindergarten and first grade, as listed at
  // en.wikipedia.org/wiki/Dolch_word_list (read 2026-12-05). The game uses the ones of two to five plain letters:
  // up to four letters at level K; the first grade list and the five-letter words at level 1st.
  const DOLCH = {
    pre: "a, and, away, big, blue, can, come, down, find, for, funny, go, help, here, I, in, is, it, jump, little, look, make, me, my, not, one, play, red, run, said, see, the, three, to, two, up, we, where, yellow, you",
    primer: "all, am, are, at, ate, be, black, brown, but, came, did, do, eat, four, get, good, have, he, into, like, must, new, no, now, on, our, out, please, pretty, ran, ride, saw, say, she, so, soon, that, there, they, this, too, under, want, was, well, went, what, white, who, will, with, yes",
    first: "after, again, an, any, as, ask, by, could, every, fly, from, give, going, had, has, her, him, his, how, just, know, let, live, may, of, old, once, open, over, put, round, some, stop, take, thank, them, then, think, walk, were, when",
    nouns: "apple, baby, back, ball, bear, bed, bell, bird, birthday, boat, box, boy, bread, brother, cake, car, cat, chair, chicken, children, Christmas, coat, corn, cow, day, dog, doll, door, duck, egg, eye, farm, farmer, father, feet, fire, fish, floor, flower, game, garden, girl, goat, grass, ground, hand, head, hill, home, horse, house, kitty, leg, letter, man, men, milk, money, morning, mother, name, nest, night, paper, party, picture, pig, rabbit, rain, ring, robin, Santa Claus, school, seed, sheep, shoe, sister, snow, song, squirrel, stick, street, sun, table, thing, time, top, toy, tree, watch, water, way, wind, window, woman, women, wood" };
  const dolch = k => DOLCH[k].split(", ").filter(w => /^[a-z]{2,5}$/.test(w)), early = [...dolch("pre"), ...dolch("primer"), ...dolch("nouns")];
  const SPELL = { k: early.filter(w => w.length < 5), 1: [...dolch("first"), ...early.filter(w => w.length === 5)] }, ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const PICS = { apple: "🍎", baby: "👶", ball: "⚽", bear: "🐻", bed: "🛏️", bell: "🔔", bird: "🐦", boat: "⛵", box: "📦", boy: "👦", bread: "🍞", cake: "🎂", car: "🚗", cat: "🐱", coat: "🧥",
    corn: "🌽", cow: "🐮", dog: "🐶", door: "🚪", duck: "🦆", egg: "🥚", eye: "👁️", farm: "🚜", feet: "👣", fire: "🔥", fish: "🐟", game: "🎲", girl: "👧", goat: "🐐", hand: "✋", hill: "⛰️",
    home: "🏡", horse: "🐴", house: "🏠", kitty: "🐈", leg: "🦵", man: "👨", milk: "🥛", money: "💰", night: "🌃", paper: "📄", party: "🎉", pig: "🐷", rain: "🌧️", ring: "💍", seed: "🌱",
    sheep: "🐑", shoe: "👟", snow: "❄️", song: "🎵", sun: "☀️", toy: "🧸", tree: "🌳", watch: "⌚", water: "💧", wind: "💨", woman: "👩", grass: "🌿",
    blue: "🔵", red: "🔴", black: "⚫", brown: "🟤", white: "⚪", one: "1️⃣", two: "2️⃣", three: "3️⃣", four: "4️⃣", eat: "🍽️", run: "🏃", see: "👀", look: "🔍", stop: "🛑", walk: "🚶",
    yes: "✅", up: "⬆️", down: "⬇️", funny: "🤣", good: "👍", ride: "🚲", thank: "🙏", jump: "🦘", help: "🆘", find: "🔎", round: "⭕", open: "📂", old: "👴" };
  const TILES = [["snack", "🍎", "Snack"], ["count", "🔢", "Count"], ["math", "➕", "Math"], ["bath", "🛁", "Bath"], ["sleep", "🌙", "Bedtime"], ["dress", "🎩", "Dress up"], ["hide", "🙈", "Hide and seek"],
    ["peek", "👀", "Peekaboo"], ["copy", "🎵", "Copy me"], ["catch", "⭐", "Catch"], ["find", "🎈", "Find it"], ["spell", "🔤", "Spell it"], ["music", "🎹", "Music"], ["draw", "🖍️", "Draw"],
    ["photo", "📷", "Photo"], ["fact", "💡", "Fun fact"], ["book", "📒", "Stickers"], ["parade", "🎉", "Parade"]];
  const ACTS = [["snack", "🍎"], ["count", "🔢"], ["math", "➕"], ["bath", "🛁"], ["sleep", "🌙"], ["hat", "🎩"], ["hide", "🙈"], ["peek", "👀"], ["copy", "🎵"], ["catch", "⭐"], ["find", "🎈"], ["spell", "🔤"],
    ["music", "🎹"], ["draw", "🖍️"], ["photo", "📷"], ["fact", "💡"], ["parade", "🎉"]];

  // ---- talking: a card of words, said aloud in the pal's own voice. Each pal has one recording of all its lines
  // (sounds/voice/<pal>.mp3) and a list of where each line starts (<pal>.json); tools/make_voices.py makes both.
  const NUM = "Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen Twenty".split(" ");
  const lvl = () => load("pals-level") === 1 ? 1 : "k";      // one level for counting, math and spelling: Kindergarten, or 1st grade
  function levelBtn(again) {   // shows the level; a tap changes it and starts a new round
    const b = document.createElement("button"); b.className = "lv"; b.textContent = lvl() === 1 ? "Level: 1st grade" : "Level: Kindergarten"; b.setAttribute("aria-label", "Change the level");
    b.onclick = () => { save("pals-level", lvl() === 1 ? "k" : 1); again(); }; return b;
  }
  const voices = {}, missed = [];
  let talking = null, asked = 0;
  function lines(id) {         // every line a pal can say aloud
    const nm = FAV[id][1];
    return ["What would I like to eat?", "Yum! I love " + nm + "!", "Hee hee! That's people food!", "Mmm! Thank you!",
      ...NUM.slice(3).map(n => "Feed me " + n + " " + nm + "!"), ...NUM.map(n => n + "!"), "More, please!", "Oops! Too many! Let's try again.",
      "How many altogether?", "How many are left?",
      "Scrub me with your finger!", "All clean!", "Night night!", "Good morning!", "Pick a hat for me!", "I love my hat!",
      "I'm going to hide! One, two, three!", "Where am I?", "Not here! Try again!", "You found me!", "Peekaboo!",
      "Watch me!", "Your turn! Copy me!", "Oops! Watch again.", "You did it!", "Catch the falling stars! Slide your finger.", "Great catching!", "Let's try again!",
      ...Object.keys(HUES).map(c => "Pop the " + c + " balloon!"), ...Object.keys(SHAPES).map(c => "Tap the " + c + "!"), "Great job!",
      "Play me a song!", "Draw with your finger!", "Play with a pal first, then we can have a parade!", ...FACTS[id], "Spell this word!", "You spelled it!"];
  }
  const spellLines = () => [...ABC, ...SPELL.k, ...SPELL[1]];          // letters and words, in the second recording (<pal>-spell)
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  function decode(bytes) {     // at half the usual rate: speech needs no more, and a pal's lines then take half the memory
    let c; try { c = new Off(1, 1, 24000); } catch (e) { c = audio(); }
    return new Promise((ok, no) => c.decodeAudioData(bytes, ok, no));
  }
  const voiceOf = name => voices[name] || (voices[name] = Promise.all([fetch("sounds/voice/" + name + ".json").then(r => r.ok ? r.json() : null),
    fetch("sounds/voice/" + name + ".mp3").then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(decode)]).catch(() => [null, null]));
  const warm = (set = "") => { if (soundOn && audio()) voiceOf(who + set); };      // fetch a voice before it is needed
  function hush() { if (talking) { try { talking.stop(); } catch (e) {} talking = null; } }
  function speak(t, set = "") {
    const c = audio(), mine = ++asked, name = who + set, t0 = performance.now(); if (!c || !soundOn) return;
    voiceOf(name).then(([map, buf]) => {
      if (map && !map[t]) missed.push(name + ": " + t);
      if (!map || !map[t] || !buf || mine !== asked || !soundOn || performance.now() - t0 > 1500) return;   // a line that comes late is worse than none
      hush(); const s = talking = c.createBufferSource(), g = c.createGain(); s.buffer = buf; g.gain.value = 0.9; s.connect(g).connect(c.destination);
      s.start(0, Math.max(0, map[t][0] - 0.03), map[t][1] + 0.08);
    });
  }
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
  // a squash that springs back, for the whole pal: bump(0.09) is a soft short-and-wide squeeze, bump(-0.05) a little stretch up
  const sq = { q: 0, v: 0 }, bump = n => { sq.v += n; };
  function fly(ch, done) {     // a snack flies up from the bottom of the screen to the pal's face, shrinking as it is eaten, then "chomp"
    palBox(); const cam = P.camera, to = C.clone(), size = Math.max(0.35, S.y * 0.22), arc = S.y * 0.35; if (!skull) findSkull();
    if (skull) { B.setFromObject(skull); B.getCenter(to); B.getSize(S); to.y -= S.y * 0.12; } else to.y += S.y * 0.12;
    to.add(cam.position.clone().sub(to).setLength(Math.min(S.x, S.z) * 0.5));
    const from = new THREE.Vector3((Math.random() - .5) * 0.8, -1.15, to.clone().project(cam).z).unproject(cam);
    const s = sprite(ch, size), t0 = performance.now(); let reached = false; P.scene.add(s); whoosh(0, 0.3);
    things.push({ o: s, tick(now) {
      const k = Math.min(1, (now - t0) / 780), e = k * k * (3 - 2 * k); s.position.lerpVectors(from, to, e); s.position.y += Math.sin(e * Math.PI) * arc; s.material.rotation = (1 - e) * -2.4;
      s.scale.setScalar(size * (k < 0.25 ? 0.6 + 1.6 * k : k > 0.8 ? 1 - (k - 0.8) * 3.6 : 1));          // pops up, then gets smaller as it goes in
      if (k > 0.72 && !reached) { reached = true; bump(-0.05); }                                         // the pal stretches up to meet it
      if (k >= 1) { bump(0.1); noise(0.06, 900, 0.2, 0, 2); noise(0.06, 700, 0.2, 0.14, 2); done(); return false; }
    } });
  }

  // ---- hats: small soft shapes, one unit wide, sitting on y = 0
  const hatMesh = (g, geo, color, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.75 })); m.position.set(x, y, z); g.add(m); return m; };
  // How a hat fits. HATFIT, per hat: [the radius of its rim, how far its underside is above its own floor, true = worn to one side, size].
  // FIT, per pal (only where the plain fit is wrong): at = the spot for a hat and side = the spot for a bow or flower, each a
  // direction from the middle of the skull in the skull's own axes ([0, 1, 0] is the top, z is forward); k = the hat's size
  // against the skull's width (1.6 unless given); up = lift it by this share of the skull (for fur, a comb, a fin);
  // part = 1 to use the second biggest piece on the pal's middle line as the skull, not the biggest.
  const HATFIT = { party: [0.33, 0], top: [0.36, 0], crown: [0.37, 0], cap: [0.42, 0], bow: [0.1, 0.08, true, 0.8], flower: [0.2, 0.05, true, 0.8] };
  const FIT = {
    possum: { side: [0.22, 0.85, 0.5] },                                    // a bow between the ears, not on one
    giraffe: { at: [0, 0.9, -0.43], side: [0.75, 0.6, 0.3], k: 1.9 },       // behind its two horns
    chicken: { at: [0, 0.96, -0.28], side: [0.6, 0.7, -0.1], k: 1.4 },      // behind its comb
    tarantula: { part: 1, at: [0, 0.93, -0.37], side: [0.45, 0.85, -0.2], k: 1.35 },   // on the front part, behind the eyes, not on the big back end
    crab: { at: [0, 0.9, -0.45], side: [0.5, 0.8, -0.3], k: 1.3 },          // behind the eyes on their stalks
    fish: { at: [0, 0.92, 0.4], side: [0.4, 0.85, 0.5] }, whale: { at: [0, 0.93, 0.36], side: [0.45, 0.8, 0.4], k: 1.3 },   // toward the face
  };
  const UP = new THREE.Vector3(0, 1, 0), Nv = new THREE.Vector3(), Wv = new THREE.Vector3(), Rv = new THREE.Vector3(), Tv = new THREE.Vector3();
  let skull = null;          // the biggest piece of the pal's head (of its body, when it has no head): the thing a hat sits on
  function findSkull() { const b = new THREE.Box3(), v = new THREE.Vector3(), c = new THREE.Vector3(), top = P.head || P.root, inv = new THREE.Matrix4(), m = new THREE.Matrix4(), all = []; top.updateWorldMatrix(true, true); inv.copy(top.matrixWorld).invert();
    top.traverse(o => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld)); b.getSize(v); b.getCenter(c);
      const vol = v.x * v.y * v.z; if (Math.abs(c.x) < v.x * 0.2 && !all.some(a => Math.abs(a[0] - vol) < vol * 0.001)) all.push([vol, o]); });          // on the pal's middle line (not a wing or an ear), and not the fur over a piece already counted
    all.sort((x, y) => y[0] - x[0]); skull = (all[(FIT[who] || {}).part || 0] || all[0] || [])[1] || null; }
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
    if (id && HATS[id]) { hat = HATS[id](); hat.name = id; hat.userData.t0 = quiet ? 0 : performance.now(); if (!skull) findSkull(); hat.traverse(o => { o.raycast = () => {}; o.castShadow = true; }); P.scene.add(hat); }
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
        else { careSet("fed"); P.say("Mmm!"); note("Mmm, " + nm + ". Thank you!", 2400, "Mmm! Thank you!"); }
      });
    }));
    note("What would I like to eat?", 3000);
  }
  function count() {           // count out a number of the pal's favourite food: 3 to 10 in Kindergarten, 11 to 20 in 1st grade. The child says when it is enough.
    begin("count"); const [ch, nm] = FAV[who]; let goal = 0, n = 0, flying = 0, over = false;
    const ask = () => note("Feed me " + goal + " " + nm + "!", 6000, "Feed me " + NUM[goal] + " " + nm + "!");
    const round = same => {
      const won = load("pals-counted") || 0; if (!same) goal = lvl() === 1 ? 11 + rnd(10) : won < 3 ? 3 + rnd(3) : 3 + rnd(8);
      n = flying = 0; over = false; timers.splice(0).forEach(clearTimeout); $("play-row").replaceChildren();
      barBtn(ch, "pb big", nm, () => {
        if (over) return; flying++;
        fly(ch, () => {
          if (over) return; flying--; n++;
          if (n <= goal) return note(n + "  " + NUM[n] + "!", 2600, NUM[n] + "!");
          over = true; P.start("shake", "Too many!"); note("Oops! Too many! Let's try again.", 3200); later(() => round(true), 3400);   // one past the number: start it again
        });
      });
      barBtn("✔", "pb", "That is all of them", () => {
        if (over || flying) return;
        if (n < goal) return note(n ? "That is " + n + ". More, please!" : "More, please!", 3000, "More, please!");
        over = true; note(goal + " " + nm + "! Thank you!", 2800, "Mmm! Thank you!"); hearts(); P.start("hop", "Yum yum!"); careSet("fed"); earn("count"); save("pals-counted", won + 1); later(round, 3800);
      });
      $("play-row").append(levelBtn(round)); ask();
    };
    round();
  }
  function math() {            // adding and taking away, with the pal's favourite food to count: to 10 in Kindergarten (to 5 at first), to 20 in 1st grade
    begin("math"); const field = $("play-field"), ch = FAV[who][0]; field.hidden = false; let last = "";
    const mk = (tag, cls, text = "") => { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; };
    const round = () => {
      const first = lvl() === 1, won = load("pals-math") || 0, top = first ? 20 : won < 4 ? 5 : 10, minus = rnd(2) === 1 && (first || won >= 2); let a, b;
      do { if (minus) { a = 1 + rnd(top); b = 1 + rnd(a); } else { a = 1 + rnd(top - 1); b = 1 + rnd(top - a); } } while (a + "," + b + minus === last || (first && (minus ? a : a + b) < 7));
      last = a + "," + b + minus; const ans = minus ? a - b : a + b, text = a + (minus ? " − " : " + ") + b + " = ";
      const card = mk("div", "sum"), pics = mk("div", "pics"), eq = mk("p", "", text + "?"); let said = 0, slips = 0, done = false;
      const group = (n, gone) => {   // n pictures in rows of five, the last `gone` of them crossed out. Tap a picture to count it aloud.
        const g = mk("div", "grp");
        for (let i = 0; i < n; i++) {
          const pic = mk("button", i >= n - gone ? "gone" : "", ch); pic.setAttribute("aria-label", i >= n - gone ? "Taken away" : "Count this one");
          if (i >= n - gone) pic.disabled = true; else pic.onclick = () => { if (done || pic.dataset.n) return; pic.dataset.n = ++said; speak(NUM[said] + "!"); };
          g.append(pic);
        }
        return g;
      };
      if (minus) pics.append(group(a, b)); else pics.append(group(a, 0), mk("b", "", "+"), group(b, 0));
      card.append(pics, eq, levelBtn(round)); field.replaceChildren(card); $("play-row").replaceChildren(); timers.splice(0).forEach(clearTimeout);
      const near = shuffle([ans - 2, ans - 1, ans + 1, ans + 2].filter(v => v >= 0 && v <= 20)).slice(0, 2);
      const tiles = [ans, ...near].sort((x, y) => x - y).map(v => { const t = barBtn(String(v), "pb tile", "Answer " + v, () => {
        if (done) return;
        if (v !== ans) {             // not this one: a wobble, and after two slips the right number lights up
          t.classList.remove("no"); void t.offsetWidth; t.classList.add("no"); boing(0, 0.7);
          if (++slips >= 2) tiles.find(x => x.v === ans).t.classList.add("hint"); return;
        }
        done = true; t.classList.add("hint"); eq.textContent = text + ans; eq.classList.add("on"); speak(NUM[ans] + "!"); off.vy = 0.04;
        later(() => { note(text + ans + "! Great job!", 3000, "Great job!"); hearts(); P.start("hop", "Hooray!"); earn("math"); save("pals-math", won + 1); later(round, 3400); }, 1000);
      }); return { v, t }; });
      note(minus ? "How many are left?" : "How many altogether?", 2800);
    };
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
      const s = suds(), big = unit * (0.7 + Math.random() * 0.9), born = now; s.scale.setScalar(big * 0.2);
      things.push({ o: new THREE.Object3D(), tick(t) { const k = Math.min(1, (t - born) / 180); s.scale.setScalar(big * (0.2 + 0.8 * k * (2 - k))); return k < 1; } });          // each bubble swells up
      s.position.copy(hit.point).add(P.camera.position.clone().sub(hit.point).setLength(unit * 0.3)); P.root.worldToLocal(s.position); P.root.add(s);
      all.push(s); if (all.length > 70) drop(all.shift()); noise(0.05, 2600, 0.05, 0, 2); if (++n >= 45) rinse();
    };
    touch.onpointerdown = e => { down = true; scrub(e); }; touch.onpointermove = scrub; touch.onpointerup = touch.onpointercancel = () => down = false;
    tidy = () => all.splice(0).forEach(drop); note("Scrub me with your finger!", 3200);
  }
  function sleep() {
    begin("sleep"); const night = $("play-night"), t0 = performance.now(); night.hidden = false; note("Night night, " + palName() + ".", 2600, "Night night!");
    const song = [659, 659, 784, 0, 659, 659, 784, 0, 659, 784, 1047, 988, 880, 880, 784, 0]; let i = 0;
    const hum = () => { const f = song[i++ % song.length]; if (f) tone(f / 2, f / 2, 0.55, "sine", 0.1); later(hum, 620); }; later(hum, 900);
    night.onclick = () => { const slept = performance.now() - t0 > 2500; end(); P.start("hop", "Good morning!"); note("Good morning!", 2200); if (slept) { earn("sleep"); careSet("slept"); } };
  }
  function dress() {
    begin("dress"); const cur = (load("pals-hats") || {})[who] || "";
    const btns = [["", "🚫", "no hat"], ["party", "🥳", "party hat"], ["top", "🎩", "top hat"], ["crown", "👑", "crown"], ["bow", "🎀", "bow"], ["flower", "🌸", "flower"], ["cap", "🧢", "cap"]].map(([id, ch, title]) => {
      const b = barBtn(ch, "pb", title, () => { setHat(id); btns.forEach(x => x.setAttribute("aria-pressed", x === b)); if (id) { P.start("hop", "Ooh!"); note("I love my " + title + "!", 2400, "I love my hat!"); earn("hat"); } });
      b.setAttribute("aria-pressed", id === cur); return b;
    });
    note("Pick a hat for me!", 2600);
  }
  function hide() {
    begin("hide"); const field = $("play-field");
    const round = () => {
      const hw = halfW(); field.replaceChildren(); field.hidden = true; note("I'm going to hide! One, two, three!", 2600); bump(-0.1); later(() => { off.ts = 0; whoosh(0, 0.5); }, 260);          // a little stretch up first, then away
      later(() => {
        field.hidden = false; note("Where am I?", 5000); const where = rnd(3);
        ["🌳", "🎁", "🧺"].forEach((ch, i) => {
          const b = document.createElement("button"); b.className = "spot"; b.textContent = ch; b.style.left = (20 + i * 30) + "%"; b.setAttribute("aria-label", "Look here");
          b.onclick = () => {
            if (b.classList.contains("no")) return;
            if (i !== where) { b.classList.add("no"); boing(0, 0.7); note("Not here! Try again!", 2200); return; }
            field.hidden = true; off.x = off.tx = (i - 1) * 0.6 * hw * 0.8; off.ts = 1; bump(-0.12); later(() => off.tx = 0, 1000);          // pops out tall, then settles
            P.start("hop", "You found me!"); note("You found me!", 2600); later(hearts, 350); earn("hide"); later(round, 4400);
          };
          field.append(b);
        });
      }, 2700);
    };
    round();
  }
  function peek() {
    begin("peek"); const cur = $("play-curtain"), words = "Where is " + palName() + "? Tap!"; cur.querySelector("p").textContent = words; cur.classList.remove("open"); cur.hidden = false; speak("Where am I?");
    cur.onclick = () => {
      if (cur.classList.contains("open")) return; cur.classList.add("open"); P.start("hop", "Peekaboo!"); note("Peekaboo!", 2000); later(hearts, 250); earn("peek");
      later(() => { cur.classList.remove("open"); speak("Where am I?"); }, 3200);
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
        if (hit || it.y > innerHeight + 60) { items.splice(i, 1); if (hit) { got++; boing(0, 1.4 + got * 0.08); off.vy = 0.05; bump(0.08); it.el.classList.add("got"); later(() => it.el.remove(), 300); } else it.el.remove(); }
      }
      if (sent >= 12 && !items.length) {
        over = true; note(got ? "You caught " + got + "!" : "Let's try again!", 2800, got ? "Great catching!" : "Let's try again!"); if (got) { hearts(); P.start("hop", "Hooray!"); earn("catch"); }
        later(catchGame, 4200); return false;
      }
    } });
  }
  function find() {            // colours one round, shapes the next
    begin("find"); const field = $("play-field"); field.hidden = false; let n = 0;
    const round = () => {
      field.replaceChildren(); const byColour = n % 2 === 0, names = shuffle(Object.keys(byColour ? HUES : SHAPES)).slice(0, 4), goal = pickOf(names), ask = byColour ? "Pop the " + goal + " balloon!" : "Tap the " + goal + "!";
      note(ask, 7000);
      names.forEach((nm, i) => {
        const b = document.createElement("button"); b.className = "pick"; b.style.left = (14 + i * 24) + "%"; b.style.animationDelay = (-i * 0.6) + "s"; b.setAttribute("aria-label", nm);
        b.innerHTML = '<svg viewBox="0 0 100 100" fill="' + (byColour ? HUES[nm] : pickOf(Object.values(HUES))) + '">' + (byColour ? '<ellipse cx="50" cy="42" rx="36" ry="40"/><polygon points="50,80 42,94 58,94"/>' : SHAPES[nm]) + "</svg>";
        b.onclick = () => {
          if (nm !== goal) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); boing(0, 0.7); note((byColour ? "That one is " + nm + ". Find " : "That is a " + nm + ". Find the ") + goal + "!", 4500, ask); return; }
          b.classList.add("yes"); sfx("pop"); n++;
          if (n % 5) later(round, 900); else { note("Great job!", 2600); hearts(); P.start("hop", "Hooray!"); earn("find"); later(round, 3200); }
        };
        field.append(b);
      });
    };
    round();
  }
  function spell() {           // the pal says a word; tap its letters in order. Tap the picture (or the speaker) to hear the word again.
    begin("spell"); warm("-spell"); const field = $("play-field"); field.hidden = false; let last = "";
    const round = () => {
      const L = lvl(), won = load("pals-spelled") || 0, guide = !soundOn || (L === "k" && won < 5);   // the first words show faint letters to match
      const word = last = pickOf(SPELL[L].filter(w => w !== last && (L === 1 || won >= 5 || w.length <= 3)));
      const card = document.createElement("div"), face = document.createElement("button"), row = document.createElement("div"), lv = levelBtn(round); let at = 0, slips = 0;
      card.className = "spell"; row.className = "slots"; face.className = "pic"; face.textContent = PICS[word] || "🔊"; face.setAttribute("aria-label", "Say the word again"); face.onclick = () => speak(word, "-spell");
      const slots = [...word].map(ch => { const s = document.createElement("span"); if (guide) s.textContent = ch.toUpperCase(); row.append(s); return s; });
      slots[0].classList.add("next"); card.append(face, row, lv); field.replaceChildren(card); $("play-row").replaceChildren(); timers.splice(0).forEach(clearTimeout);
      const others = shuffle([...ABC.toLowerCase()].filter(ch => !word.includes(ch))).slice(0, 2);
      const tiles = shuffle([...word, ...others]).map(ch => { const b = barBtn(ch.toUpperCase(), "pb tile", "Letter " + ch.toUpperCase(), () => {
        if (at >= word.length) return;
        if (ch !== word[at]) {       // not this one: a wobble, and after two slips the right letter lights up
          b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); boing(0, 0.7);
          if (++slips >= 2) tiles.find(t => t.ch === word[at] && !t.b.disabled).b.classList.add("hint"); return;
        }
        b.disabled = true; b.classList.remove("hint"); b.style.visibility = "hidden"; slots[at].textContent = ch.toUpperCase(); slots[at].className = "on"; speak(ch.toUpperCase(), "-spell"); off.vy = 0.04; slips = 0;
        if (++at < word.length) { slots[at].classList.add("next"); return; }
        later(() => speak(word, "-spell"), 700);   // the letters, then the whole word, then the cheer
        later(() => { note(word.toUpperCase() + "! You spelled it!", 3000, "You spelled it!"); hearts(); P.start("hop", "Hooray!"); earn("spell"); save("pals-spelled", won + 1); later(round, 3400); }, 1600);
      }); return { ch, b }; });
      note("Spell this word!", 2400); later(() => speak(word, "-spell"), 1500);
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
  const RUN = { snack, count, math, bath, sleep, dress, hide, peek, copy: copyMe, catch: catchGame, find, spell, music, draw, photo, fact, book, parade };
  function openSheet() { if (!P) return; end(); warm(); const [need, line] = mood(); $("play-mood").textContent = palName() + ": " + line; document.querySelectorAll("#play-tiles button").forEach(b => b.classList.toggle("want", b.dataset.id === need)); $("play-sheet").hidden = false; }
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
    lines, spellLines, missed,          // for tools/make_voices.py and tools/play_test.py
    peek: () => ({ P, hat, off, FIT, skull }), setHat,          // for the look-over scripts (tools/look.py)
    attach(h) {
      end(); stopParade(); hush(); things.length = 0; hat = null; skull = null; P = h;
      for (const k in voices) if (k !== who && k !== who + "-spell") delete voices[k];          // one pal's voice in memory at a time
      P.born = performance.now(); Object.assign(off, { x: 0, tx: 0, s: 1, ts: 1, y: 0, vy: 0 });
      holder = new THREE.Group(); (h.root.parent || h.scene).add(holder); holder.add(h.root);   // between the pal and whatever held it
      setHat((load("pals-hats") || {})[who] || "", true); want();
    },
    tick() {
      if (!P) return; const now = performance.now();
      for (let i = things.length - 1; i >= 0; i--) if (things[i].tick(now) === false) { drop(things[i].o); things.splice(i, 1); }
      off.x += (off.tx - off.x) * 0.18; off.s += (off.ts - off.s) * 0.2; off.y = Math.max(0, off.y + off.vy); off.vy = off.y > 0 ? off.vy - 0.006 : 0;
      holder.position.setFromMatrixColumn(P.camera.matrixWorld, 0).multiplyScalar(off.x); holder.position.y += off.y;
      if (holder.parent !== P.scene) holder.position.applyQuaternion(holder.parent.getWorldQuaternion(Q).invert());
      sq.v += -0.2 * sq.q - 0.28 * sq.v; sq.q += sq.v;          // ponytail: a spring stepped per frame, not per second; make it time-based if it ever looks different on a 120 Hz screen
      const hs = Math.max(0.001, off.s); holder.scale.set(hs * (1 + sq.q), hs * (1 - sq.q), hs * (1 + sq.q));
      if (hat) {
        hat.visible = off.s > 0.05 && !!skull;
        if (hat.visible) {               // on the skull, at the spot FIT names, sunk until its rim meets the fur, and turning with the head
          const f = FIT[who] || {}, hf = HATFIT[hat.name], g = skull.geometry.boundingBox, n = Nv.fromArray(hf[2] ? f.side || [0.5, 0.82, 0.25] : f.at || [0, 1, 0]).normalize();
          skull.getWorldScale(Wv); g.getSize(Rv).multiplyScalar(0.5); const wr = Wv.multiply(Rv), rn = Math.hypot(wr.x * n.x, wr.y * n.y, wr.z * n.z), rt = (wr.x + wr.y + wr.z - rn) / 2;
          const sc = (f.k || 1.6) * (hf[3] || 1) * Math.min(wr.x, wr.z), dip = rn * (1 - Math.sqrt(1 - Math.min(0.9, hf[0] * sc / rt) ** 2)) + hf[1] * sc - (f.up || 0) * rn;
          g.getCenter(hat.position).add(Rv.multiply(n)); skull.localToWorld(hat.position);
          Nv.set(n.x / wr.x, n.y / wr.y, n.z / wr.z).normalize(); skull.getWorldQuaternion(hat.quaternion); hat.position.addScaledVector(Tv.copy(Nv).applyQuaternion(hat.quaternion), -dip);
          hat.quaternion.multiply(Q.setFromUnitVectors(UP, Nv)); hat.scale.setScalar(sc);
          if (hat.userData.t0) { const k = (now - hat.userData.t0) / 380;          // just picked: it drops on from above, tipping, and lands with a little squash
            if (k < 1) { hat.position.addScaledVector(Tv, (1 - k) * (1 - k) * sc * 2.4); hat.rotateZ((1 - k) * 0.5); } else { hat.userData.t0 = 0; bump(0.06); noise(0.05, 500, 0.12, 0, 1.5); } }
        }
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
