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

  let P = null, holder = null, mode = null, tidy = null, hat = null, copy = null, wantShot = false, shotUrl = "", shotBlob = null, marching = 0, date = null, pending = null;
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
    lobster: ["🐚", "clams"], manta: ["🦐", "tiny shrimp"], whale: ["🦐", "krill"], lion: ["🍖", "meat"] };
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
    whale: ["Whales breathe air through a blowhole.", "Humpback whales sing long songs.", "The blue whale is the biggest animal on Earth."],
    lion: ["A lion's roar can be heard from far away.", "Lions live in family groups called prides.", "Lions sleep most of the day."] };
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
    ["photo", "📷", "Photo"], ["fact", "💡", "Fun fact"], ["book", "📒", "Stickers"], ["parade", "🎉", "Parade"], ["date", "🤝", "Playdate"]];
  const ACTS = [["snack", "🍎"], ["count", "🔢"], ["math", "➕"], ["bath", "🛁"], ["sleep", "🌙"], ["hat", "🎩"], ["hide", "🙈"], ["peek", "👀"], ["copy", "🎵"], ["catch", "⭐"], ["find", "🎈"], ["spell", "🔤"],
    ["music", "🎹"], ["draw", "🖍️"], ["photo", "📷"], ["fact", "💡"], ["parade", "🎉"], ["date", "🤝"]];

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
      "Play me a song!", "Draw with your finger!", "Play with a pal first, then we can have a parade!", ...FACTS[id], "Spell this word!", "You spelled it!", ...DATE_LINES];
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
  function speak(t, set = "", id = who) {          // id: the guest, when it is the guest of a playdate that talks
    const c = audio(), mine = ++asked, name = id + set, t0 = performance.now(); if (!c || !soundOn) return;
    voiceOf(name).then(([map, buf]) => {
      if (map && !map[t]) missed.push(name + ": " + t);
      if (!map || !map[t] || !buf || mine !== asked || !soundOn || performance.now() - t0 > 1500) return;   // a line that comes late is worse than none
      hush(); const s = talking = c.createBufferSource(), g = c.createGain(); s.buffer = buf; g.gain.value = 0.9; s.connect(g).connect(c.destination);
      s.start(0, Math.max(0, map[t][0] - 0.03), map[t][1] + 0.08);
    });
  }
  let noteTimer;
  function note(t, ms = 3500, aloud = t, id = who) { const n = $("play-note"); n.textContent = t; n.hidden = false; clearTimeout(noteTimer); noteTimer = setTimeout(() => n.hidden = true, ms); if (aloud) speak(aloud, "", id); }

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
  function fly(ch, done, h = P, sk, bmp = bump) {     // a snack flies up from the bottom of the screen to the pal's face, shrinking as it is eaten, then "chomp"
    palBox(h.root); const cam = P.camera, to = C.clone(), size = Math.max(0.35, S.y * 0.22), arc = S.y * 0.35; if (h === P) { if (!skull) findSkull(); sk = skull; }
    if (sk) { B.setFromObject(sk); B.getCenter(to); B.getSize(S); to.y -= S.y * 0.12; } else to.y += S.y * 0.12;
    to.add(cam.position.clone().sub(to).setLength(Math.min(S.x, S.z) * 0.5));
    const from = new THREE.Vector3((Math.random() - .5) * 0.8, -1.15, to.clone().project(cam).z).unproject(cam);
    const s = sprite(ch, size), t0 = performance.now(); let reached = false; h.scene.add(s); whoosh(0, 0.3);
    things.push({ o: s, tick(now) {
      const k = Math.min(1, (now - t0) / 780), e = k * k * (3 - 2 * k); s.position.lerpVectors(from, to, e); s.position.y += Math.sin(e * Math.PI) * arc; s.material.rotation = (1 - e) * -2.4;
      s.scale.setScalar(size * (k < 0.25 ? 0.6 + 1.6 * k : k > 0.8 ? 1 - (k - 0.8) * 3.6 : 1));          // pops up, then gets smaller as it goes in
      if (k > 0.72 && !reached) { reached = true; bmp(-0.05); }                                         // the pal stretches up to meet it
      if (k >= 1) { bmp(0.1); noise(0.06, 900, 0.2, 0, 2); noise(0.06, 700, 0.2, 0.14, 2); done(); return false; }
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
  const findSkull = () => { skull = skullOf(P, who); };
  function skullOf(h, id) { const b = new THREE.Box3(), v = new THREE.Vector3(), c = new THREE.Vector3(), top = h.head || h.root, inv = new THREE.Matrix4(), m = new THREE.Matrix4(), all = []; top.updateWorldMatrix(true, true); inv.copy(top.matrixWorld).invert();
    top.traverse(o => { if (!o.isMesh || !o.geometry) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld)); b.getSize(v); b.getCenter(c);
      const vol = v.x * v.y * v.z; if (Math.abs(c.x) < v.x * 0.2 && !all.some(a => Math.abs(a[0] - vol) < vol * 0.001)) all.push([vol, o]); });          // on the pal's middle line (not a wing or an ear), and not the fur over a piece already counted
    all.sort((x, y) => y[0] - x[0]); return (all[(FIT[id] || {}).part || 0] || all[0] || [])[1] || null; }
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
    if (id && HATS[id]) { hat = HATS[id](); hat.name = id; hat.userData.t0 = quiet ? 0 : performance.now(); if (!skull) findSkull(); hat.userData.play = true; hat.traverse(o => { o.raycast = () => {}; o.castShadow = true; }); P.scene.add(hat); }
  }

  function seat(hat, skull, id, now, show, bmp = bump) {   // a hat on a skull, at the spot FIT names, sunk until its rim meets the fur, and turning with the head
    hat.visible = show && !!skull; if (!hat.visible) return;
    const f = FIT[id] || {}, hf = HATFIT[hat.name], g = skull.geometry.boundingBox, n = Nv.fromArray(hf[2] ? f.side || [0.5, 0.82, 0.25] : f.at || [0, 1, 0]).normalize();
    skull.getWorldScale(Wv); g.getSize(Rv).multiplyScalar(0.5); const wr = Wv.multiply(Rv), rn = Math.hypot(wr.x * n.x, wr.y * n.y, wr.z * n.z), rt = (wr.x + wr.y + wr.z - rn) / 2;
    const sc = (f.k || 1.6) * (hf[3] || 1) * Math.min(wr.x, wr.z), dip = rn * (1 - Math.sqrt(1 - Math.min(0.9, hf[0] * sc / rt) ** 2)) + hf[1] * sc - (f.up || 0) * rn;
    g.getCenter(hat.position).add(Rv.multiply(n)); skull.localToWorld(hat.position);
    Nv.set(n.x / wr.x, n.y / wr.y, n.z / wr.z).normalize(); skull.getWorldQuaternion(hat.quaternion); hat.position.addScaledVector(Tv.copy(Nv).applyQuaternion(hat.quaternion), -dip);
    hat.quaternion.multiply(Q.setFromUnitVectors(UP, Nv)); hat.scale.setScalar(sc);
    if (hat.userData.t0) { const k = (now - hat.userData.t0) / 380;          // just picked: it drops on from above, tipping, and lands with a little squash
      if (k < 1) { hat.position.addScaledVector(Tv, (1 - k) * (1 - k) * sc * 2.4); hat.rotateZ((1 - k) * 0.5); } else { hat.userData.t0 = 0; bmp(0.06); noise(0.05, 500, 0.12, 0, 1.5); } }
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
      const L = lvl(), won = load("pals-spelled") || 0, guide = !soundOn;   // the boxes start empty; with the sound off the word cannot be heard, so they show it faintly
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
    g.lineWidth = size * 0.28; g.strokeStyle = "rgba(43,36,87,.85)"; const label = date && date.A ? palName() + " and " + date.g.name : palName(); g.strokeText(label, w / 2, size * 1.7); g.fillStyle = "#fff"; g.fillText(label, w / 2, size * 1.7);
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
  function parade() {          // every pal goes by: the walkers walk, the water friends ride in tanks on wheels, the birds that fly fly, and the sloth floats under balloons
    const el = $("play-parade"), u = Math.min(innerHeight * 0.0007, innerWidth * 0.0015), line = document.createElement("div"), ready = [];
    const order = [...FRIENDS.filter(f => f[0] === who), ...FRIENDS.filter(f => f[0] !== who)];          // the pal on the screen leads
    el.innerHTML = '<i class="sun"></i><i class="cloud"></i><i class="cloud two"></i><i class="flags"></i><h2>Pal parade!</h2><i class="road"></i>'; line.className = "line"; el.append(line);
    order.forEach(([id, label]) => {
      const kind = TANKED.includes(id) ? "tank" : ["owl", "pigeon"].includes(id) ? "fly" : id === "sloth" ? "float" : "walk";
      const m = document.createElement("div"), box = document.createElement("div"), img = new Image(), b = document.createElement("b");
      m.className = "m " + kind + (id === "otter" ? " air" : ""); box.className = "box"; img.alt = ""; b.textContent = nameOf(id, label); box.append(img);
      ready.push(new Promise(done => { img.onerror = done; img.onload = () => { const h = img.naturalHeight * u; box.style.width = img.naturalWidth / (kind === "fly" ? 4 : 1) * u + "px"; box.style.height = img.style.height = h + "px"; m.style.fontSize = h + "px"; done(); }; }));
      img.src = "parade/" + id + (kind === "fly" ? "-fly" : "") + ".webp";          // tools/make_parade.py makes these
      if (kind === "tank") { if (id !== "otter") box.insertAdjacentHTML("beforeend", '<i class="bub"></i><i class="bub"></i><i class="bub"></i>'); m.append(box); m.insertAdjacentHTML("beforeend", '<i class="cart"><i class="wheel"></i><i class="wheel"></i></i>'); }
      else if (kind === "float") { m.insertAdjacentHTML("beforeend", '<span class="loons">🎈🎈🎈</span>'); m.append(box); }
      else m.append(box);
      m.append(b); line.append(m);
    });
    Promise.all(ready).then(() => { if (line.isConnected) line.animate([{ transform: "translateX(100vw)" }, { transform: "translateX(-100%)" }], { duration: (line.scrollWidth + innerWidth) / Math.max(75, innerWidth * 0.09) * 1000, iterations: Infinity }); });   // one long line, at a walk
    const tune = [523, 523, 659, 784, 784, 659, 523, 0, 587, 587, 698, 880, 880, 698, 587, 0]; let i = 0;
    clearInterval(marching); marching = setInterval(() => { const f = tune[i++ % tune.length]; if (f) tone(f, f, 0.2, "triangle", 0.16); if (i % 2) noise(0.05, 300, 0.08); }, 240);
    el.hidden = false; earn("parade");
  }
  function stopParade() { clearInterval(marching); $("play-parade").hidden = true; }

  // ---- playdates: another pal comes over, and the two play in a place that is nobody's home.
  // The guest is a whole second pal: its own function, run while PLAY.guest() is set, so it takes no canvas and no renderer of its
  // own. It keeps its own scene, which is drawn over the host's with the same camera and the same depth, so each pal can pass in
  // front of the other. Both homes are hidden for the visit; the place brings its own ground, things and light.
  const PLACES = [["park", "🛝", "Playground"], ["meadow", "🌼", "Meadow"], ["beach", "🏖️", "Beach"], ["snow", "⛄", "Snow day"], ["moon", "🌙", "The moon"]];
  // per place: the sky (top, bottom), the light from the sky and from the ground, the sun [color, strength], the ground, a sound to loop
  const LOOK = {
    park: { sky: ["#6fc3f0", "#e8f7ff"], hemi: [0xfff6d8, 0x5a8a3a, 0.8], sun: [0xfff0c8, 0.85], floor: 0x86c96a, amb: "amb-park" },
    meadow: { sky: ["#8fd0ff", "#fff3c4"], hemi: [0xfffbe0, 0x6a9a3a, 0.85], sun: [0xfff2c0, 0.8], floor: 0x9ad46a, amb: "amb-savanna" },
    beach: { sky: ["#4fbfee", "#fff0c2"], hemi: [0xfff8e0, 0xe0c080, 0.9], sun: [0xfff4d0, 0.9], floor: 0xf3dba0 },
    snow: { sky: ["#9fb8d8", "#f2f6fb"], hemi: [0xf0f6ff, 0xc8d4e8, 0.95], sun: [0xffffff, 0.7], floor: 0xf4f8ff },
    moon: { sky: ["#050818", "#27306a"], hemi: [0x9aa4ff, 0x30304a, 0.5], sun: [0xffffff, 1.0], floor: 0xb4b7c4, grav: 0.4 },
  };
  const DATE_LINES = ["Who should come over?", "Where should we play?", "My friend is here!", "Hi, friend!", "Hello!", "Best friends!", "Let's dance!",
    "Round and round we go!", "We all fall down!", "Catch!", "Got it!", "Let's share a snack!"];
  const PROFILE = ["fish", "axolotl", "whale", "manta"];          // pals that show their side, facing right, when at rest
  const TANKED = [...SEA, "otter"], PERCH = { sloth: "bar", owl: "stump" };
  const stubRenderer = () => new Proxy({ shadowMap: {} }, { get: (t, k) => k in t ? t[k] : () => {} });   // takes every call a pal makes to its renderer, and does nothing
  const rnd01 = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };     // the same "random" spots every time
  const scrap = o => o.traverse(c => { if (c.geometry) c.geometry.dispose(); for (const m of [].concat(c.material || [])) { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); } if (c.isLight && c.shadow && c.shadow.dispose) c.shadow.dispose(); });

  function sunlight(kind) {    // the light of a place: one copy for each pal's scene
    const L = LOOK[kind], g = new THREE.Group(), sun = new THREE.DirectionalLight(L.sun[0], L.sun[1]); g.add(new THREE.HemisphereLight(...L.hemi));
    sun.position.set(kind === "moon" ? 7 : 4, 9, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); g.add(sun);
    g.userData.play = true; return g;
  }
  function place(kind) {       // the ground and the things of a place, as one group; userData.tick(t) moves what moves
    const g = new THREE.Group(), moves = [], mats = {}, L = LOOK[kind];
    const GEO = { ball: new THREE.SphereGeometry(1, 20, 14), box: new THREE.BoxGeometry(1, 1, 1), rod: new THREE.CylinderGeometry(1, 1, 1, 14), cone: new THREE.ConeGeometry(1, 1, 14), disc: new THREE.CircleGeometry(1, 48) };
    const mat = c => mats[c] || (mats[c] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 }));
    const mk = (geo, color, x, y, z, sx = 1, sy = sx, sz = sx, parent = g) => { const m = new THREE.Mesh(GEO[geo], mat(color)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; m.raycast = () => {}; parent.add(m); return m; };
    const flat = (color, x, z, r, y = 0.012) => { const m = mk("disc", color, x, y, z, r); m.rotation.x = -Math.PI / 2; m.castShadow = false; return m; };
    const tree = (x, z, s = 1, leaf = 0x3f9a4a) => { mk("rod", 0x7a5a3a, x, 0.6 * s, z, 0.16 * s, 1.2 * s, 0.16 * s); mk("ball", leaf, x, 1.75 * s, z, 0.85 * s, 0.8 * s, 0.85 * s); mk("ball", leaf, x + 0.45 * s, 1.4 * s, z + 0.25 * s, 0.55 * s); };
    const flower = (x, z, c, h = 0.4) => { mk("rod", 0x4f9a3c, x, h / 2, z, 0.025, h, 0.025).castShadow = false; mk("ball", c, x, h, z, 0.12, 0.09, 0.12); mk("ball", 0xffd23f, x, h + 0.05, z, 0.05); };
    const dots = (n, spread, size, color, yLo, yHi) => { const p = []; for (let i = 0; i < n; i++) p.push((rnd01(i) - .5) * spread, yLo + rnd01(i + 500) * (yHi - yLo), (rnd01(i + 900) - .5) * spread);
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); const o = new THREE.Points(geo, new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.9 })); o.raycast = () => {}; g.add(o); return o; };
    flat(L.floor, 0, 0, 45, 0).receiveShadow = true;
    if (kind === "park") {     // a slide, a swing set, a sandbox, round trees
      mk("box", 0xe2453b, -4.9, 2.0, -3.8, 1.0, 0.12, 1.0); for (const [x, z] of [[-5.3, -4.2], [-5.3, -3.4], [-4.5, -4.2], [-4.5, -3.4]]) mk("rod", 0x4f74a3, x, 1.0, z, 0.06, 2, 0.06);
      for (let i = 1; i < 5; i++) mk("box", 0x4f74a3, -5.35, i * 0.4, -3.8, 0.06, 0.05, 0.8);
      mk("box", 0xf5c21b, -3.3, 1.02, -3.8, 2.95, 0.1, 0.85).rotation.z = -0.71; for (const z of [-4.22, -3.38]) mk("box", 0xe9a815, -3.3, 1.12, z, 2.95, 0.22, 0.06).rotation.z = -0.71;
      for (const x of [2.6, 5.2]) mk("rod", 0x4f74a3, x, 1.35, -4.0, 0.08, 2.7, 0.08); mk("rod", 0x4f74a3, 3.9, 2.7, -4.0, 0.07, 2.8, 0.07).rotation.z = Math.PI / 2;
      for (const [x, ph] of [[3.3, 0], [4.5, 1.6]]) { const s = new THREE.Group(); s.position.set(x, 2.7, -4.0); g.add(s); for (const dx of [-0.28, 0.28]) mk("rod", 0xf3ead8, dx, -0.9, 0, 0.018, 1.8, 0.018, s); mk("box", 0xe2453b, 0, -1.8, 0, 0.7, 0.07, 0.3, s); moves.push(t => s.rotation.x = Math.sin(t * 1.7 + ph) * 0.35); }
      mk("box", 0xb5895a, 0.2, 0.14, -4.6, 2.6, 0.28, 1.8); mk("box", 0xf1d9a0, 0.2, 0.2, -4.6, 2.3, 0.22, 1.5); mk("rod", 0x3f7fd0, 0.9, 0.5, -4.4, 0.2, 0.36, 0.2); mk("ball", 0xe2453b, -0.5, 0.52, -4.7, 0.22);
      tree(-7.2, -3.2, 1.3); tree(7.3, -3.0, 1.2); tree(-1.6, -7.2, 1.5, 0x4fae5a); tree(6.0, -6.4, 1.1, 0x4fae5a);
      for (let i = 0; i < 14; i++) flower(-8 + rnd01(i) * 16, 2.6 + rnd01(i + 40) * 3.5, [0xff6f91, 0xffffff, 0xb07cff][i % 3], 0.3);
    } else if (kind === "meadow") {   // flowers everywhere, far green hills, butterflies, a picnic
      for (const [x, z, r] of [[-7, -11, 6], [4, -12, 7], [12, -9, 5]]) mk("ball", 0x7fc25a, x, -2.2, z, r, r * 0.6, r * 0.6).castShadow = false;
      for (let i = 0; i < 60; i++) { const a = rnd01(i) * 6.283, r = 2.6 + rnd01(i + 200) * 6.6, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.9; if (Math.abs(z) < 2 && Math.abs(x) < 5.8) continue;
        flower(x, z, [0xff6f91, 0xffd23f, 0xffffff, 0xb07cff, 0xff9a3c][i % 5], 0.3 + rnd01(i + 70) * 0.35); }
      mk("box", 0xe2453b, 0.3, 0.02, -3.6, 2.6, 0.03, 1.8); for (const x of [-0.55, 0.3, 1.15]) mk("box", 0xffffff, x, 0.025, -3.6, 0.28, 0.03, 1.8); mk("rod", 0xb5895a, 0.9, 0.3, -3.5, 0.34, 0.5, 0.34); mk("ball", 0xe2453b, -0.2, 0.2, -3.3, 0.17);
      const sun = new THREE.Mesh(GEO.ball, new THREE.MeshBasicMaterial({ color: 0xfff1a8 })); sun.position.set(-7, 10, -14); sun.scale.setScalar(1.3); g.add(sun);
      for (let i = 0; i < 4; i++) { const b = new THREE.Group(), wings = [-1, 1].map(s => { const w = mk("box", [0xff9a3c, 0xb07cff, 0x4fb3ff, 0xff6f91][i], 0.09 * s, 0, 0, 0.18, 0.01, 0.2, b); w.castShadow = false; return w; }); g.add(b);
        moves.push(t => { const a = t * (0.5 + i * 0.13) + i * 1.7; b.position.set(Math.cos(a) * (3.5 + i), 1.2 + i * 0.35 + Math.sin(t * 2 + i) * 0.3, -2.6 + Math.sin(a) * 1.6); b.rotation.y = -a; wings.forEach((w, k) => w.rotation.z = (k ? -1 : 1) * Math.sin(t * 16 + i) * 0.9); }); }
      tree(-7.5, -4.5, 1.4); tree(7.6, -5.2, 1.6, 0x4fae5a);
    } else if (kind === "beach") {    // the sea behind, an umbrella, a sandcastle, a palm tree
      const sea = mk("box", 0x3fa9d8, 0, 0.03, -9.5, 26, 0.06, 11), foam = mk("box", 0xffffff, 0, 0.05, -4.0, 26, 0.05, 0.3); sea.castShadow = foam.castShadow = false;
      let wave = 2; moves.push(t => { foam.position.z = -4.0 + Math.sin(t * 0.9) * 0.45; sea.position.z = -9.5 + Math.sin(t * 0.9) * 0.45; if (t > wave) { wave = t + 5.5; noise(2.2, 500, 0.05, 0, 0.6, 1500); } });
      mk("rod", 0xf3ead8, -5.2, 1.25, -2.4, 0.05, 2.5, 0.05); mk("cone", 0xe2453b, -5.2, 2.6, -2.4, 1.6, 0.7, 1.6); mk("ball", 0xffffff, -5.2, 2.98, -2.4, 0.09); mk("box", 0x4fb3ff, -5.6, 0.02, -1.2, 1.0, 0.03, 2.0);
      for (const [x, z, s] of [[4.6, -2.9, 1], [5.5, -2.7, 0.75], [3.8, -2.7, 0.75]]) { mk("rod", 0xe8c98a, x, 0.35 * s, z, 0.42 * s, 0.7 * s, 0.42 * s); mk("cone", 0xe8c98a, x, 0.92 * s, z, 0.46 * s, 0.45 * s, 0.46 * s); }
      mk("rod", 0x7a5a3a, 4.6, 1.5, -2.9, 0.015, 0.5, 0.015); mk("box", 0xe2453b, 4.75, 1.65, -2.9, 0.3, 0.18, 0.02);
      for (let i = 0; i < 6; i++) mk("rod", 0x9a7a52, 7.0 - Math.sin(i * 0.22) * 1.2, 0.3 + i * 0.58, -4.6, 0.17 - i * 0.012, 0.62, 0.17 - i * 0.012).rotation.z = 0.12 + i * 0.07;
      for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, leaf = mk("ball", 0x3f9a4a, 5.95 + Math.cos(a) * 0.9, 3.6 - 0.25, -4.6 + Math.sin(a) * 0.9, 1.1, 0.07, 0.3); leaf.rotation.set(0, -a, -0.35); }
      mk("ball", 0x7a5a3a, 6.05, 3.45, -4.4, 0.16); mk("ball", 0xffffff, 1.6, 0.4, -3.2, 0.4); mk("ball", 0xe2453b, 1.6, 0.4, -3.2, 0.405, 0.405, 0.14); mk("rod", 0xf5c21b, -2.6, 0.2, -3.0, 0.2, 0.36, 0.2);
      for (let i = 0; i < 5; i++) mk("cone", 0xff8a4c, -1.8 + Math.cos(i * 1.257) * 0.2, 0.04, 2.9 + Math.sin(i * 1.257) * 0.2, 0.09, 0.3, 0.05).rotation.set(Math.PI / 2, 0, -i * 1.257 + Math.PI / 2);
    } else if (kind === "snow") {     // a snowman, pine trees with snowy tips, a sled, snow falling
      for (const [y, r] of [[0.7, 0.8], [1.75, 0.58], [2.55, 0.42]]) mk("ball", 0xffffff, -4.9, y, -3.0, r); mk("cone", 0xff8a2a, -4.9, 2.55, -2.45, 0.07, 0.4, 0.07).rotation.x = Math.PI / 2;
      for (const s of [-1, 1]) { mk("ball", 0x2a2433, -4.9 + 0.15 * s, 2.68, -2.63, 0.05); mk("rod", 0x7a5a3a, -4.9 + 0.95 * s, 1.95, -3.0, 0.03, 0.9, 0.03).rotation.z = -1.1 * s; }
      for (const y of [1.55, 1.85]) mk("ball", 0x2a2433, -4.9, y, -2.44, 0.05); mk("rod", 0x2b2457, -4.9, 2.92, -3.0, 0.46, 0.05, 0.46); mk("rod", 0x2b2457, -4.9, 3.12, -3.0, 0.3, 0.38, 0.3); mk("rod", 0xe2453b, -4.9, 2.2, -3.0, 0.47, 0.12, 0.47);
      for (const [x, z, s] of [[4.9, -3.6, 1.2], [6.6, -2.4, 0.9], [-7.4, -4.8, 1.3], [0.6, -5.8, 1.5], [-2.2, -6.6, 1.0]]) { mk("rod", 0x7a5a3a, x, 0.3 * s, z, 0.14 * s, 0.6 * s, 0.14 * s);
        for (let i = 0; i < 3; i++) { mk("cone", 0x2f6b4a, x, (1.0 + i * 0.62) * s, z, (0.95 - i * 0.24) * s, 0.95 * s, (0.95 - i * 0.24) * s); mk("cone", 0xffffff, x, (1.3 + i * 0.62) * s, z, (0.52 - i * 0.13) * s, 0.42 * s, (0.52 - i * 0.13) * s); } }
      mk("box", 0xe2453b, 3.0, 0.22, -2.8, 1.5, 0.08, 0.6); for (const z of [-3.05, -2.55]) mk("box", 0x7a5a3a, 3.0, 0.08, z, 1.7, 0.06, 0.06);
      for (const [x, z, r] of [[-1.8, -3.4, 0.9], [7.2, 1.2, 1.1], [-7.6, 0.8, 1.0], [2.2, 3.6, 0.8]]) mk("ball", 0xffffff, x, 0, z, r, r * 0.3, r);
      const snow = dots(240, 20, 0.1, 0xffffff, 0, 9), pos = snow.geometry.attributes.position; moves.push(() => { for (let i = 0; i < pos.count; i++) { let y = pos.getY(i) - 0.012 - (i % 5) * 0.002; if (y < 0) y += 9; pos.setY(i, y); } pos.needsUpdate = true; });
    } else if (kind === "moon") {     // craters, the Earth in the sky, a little rocket, a flag, stars
      for (let i = 0; i < 26; i++) { const a = rnd01(i + 3) * 6.283, r = 2.8 + rnd01(i + 300) * 6.4, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z) < 1.9 && Math.abs(x) < 5.8) continue; const s = 0.35 + rnd01(i + 60) * 0.9; flat(0xa3a6b4, x, z, s * 1.2); flat(0x8a8d9c, x, z, s, 0.02); }
      mk("ball", 0x3f7fd0, -6, 9, -15, 2); for (const [x, y, z, s] of [[-6.6, 9.6, -13.4, 0.8], [-5.2, 8.4, -13.3, 0.7], [-5.6, 10.2, -13.5, 0.5]]) mk("ball", 0x4fae5a, x, y, z, s, s, 0.4); mk("ball", 0xffffff, -6.4, 8.2, -13.25, 0.6, 0.3, 0.3);
      mk("rod", 0xf6f3ee, 5.2, 1.7, -3.2, 0.5, 2.0, 0.5); mk("cone", 0xe2453b, 5.2, 3.15, -3.2, 0.5, 0.9, 0.5); mk("ball", 0x4fb3ff, 5.2, 2.0, -2.72, 0.2, 0.2, 0.08); mk("cone", 0xf5c21b, 5.2, 0.55, -3.2, 0.3, 0.4, 0.3).rotation.x = Math.PI;
      for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; mk("box", 0xe2453b, 5.2 + Math.cos(a) * 0.6, 0.75, -3.2 + Math.sin(a) * 0.6, 0.5, 0.9, 0.06).rotation.y = -a; }
      mk("rod", 0xf6f3ee, -5.0, 1.0, -2.8, 0.03, 2.0, 0.03); mk("box", 0xffd77a, -4.52, 1.72, -2.8, 0.9, 0.52, 0.03);
      for (let i = 0; i < 9; i++) { const s = 0.15 + rnd01(i + 11) * 0.3; mk("ball", 0x9a9dab, -7 + rnd01(i + 20) * 14, s * 0.5, 2.4 + rnd01(i + 30) * 3.6, s, s * 0.7, s); }
      const stars = dots(260, 60, 0.3, 0xfff8ea, 4, 30); stars.position.z = -20; moves.push(t => stars.material.opacity = 0.75 + Math.sin(t * 1.3) * 0.2);
    }
    g.userData = { play: true, tick: t => moves.forEach(f => f(t)) }; return g;
  }
  function gear(a, lo, hi) {   // what a pal needs away from home: a tank on wheels for a water friend, a bar for the sloth to hang from, a stump for the owl
    const kind = TANKED.includes(a.id) ? "tank" : PERCH[a.id]; if (!kind) return;
    const g = new THREE.Group(), M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, o));
    const add = (geo, m, x, y, z, parent = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.raycast = () => {}; parent.add(o); return o; };
    const cx = (lo.x + hi.x) / 2, cz = (lo.z + hi.z) / 2, w = hi.x - lo.x + 0.5, d = hi.z - lo.z + 0.5;
    if (kind === "tank") {
      const bed = 0.5, air = a.id === "otter"; a.lift = Math.max(0, bed + (air ? 0.4 : 0.06) - lo.y);          // the otter breathes air: it floats on its water, and the glass stops below its head
      const wet = air ? a.lift + 0.18 - bed : (hi.y + a.lift + 0.25 - bed) * 0.9, tall = air ? wet + 0.22 : wet / 0.9;
      add(new THREE.BoxGeometry(w + 0.2, 0.16, d + 0.2), M(0xd8402f), cx, bed - 0.08, cz);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const wh = add(new THREE.CylinderGeometry(0.27, 0.27, 0.14, 18), M(0x2b2457), cx + sx * (w / 2 - 0.3), 0.27, cz + sz * (d / 2 + 0.13)); wh.rotation.x = Math.PI / 2;
        for (const y of [-0.08, 0.08]) add(new THREE.BoxGeometry(0.34, 0.03, 0.09), M(0xffd77a), 0, y, 0, wh).castShadow = false; a.wheels.push(wh); }
      add(new THREE.BoxGeometry(w, Math.max(0.05, wet), d), M(0x4fb7e8, { transparent: true, opacity: 0.3, roughness: 0.2, depthWrite: false }), cx, bed + Math.max(0.05, wet) / 2, cz).castShadow = false;
      const eg = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, tall, d)), ep = eg.attributes.position.array, open = [];          // no lid: the top four edges go
      for (let i = 0; i < ep.length; i += 6) if (ep[i + 1] < 0 || ep[i + 4] < 0) open.push(...ep.slice(i, i + 6)); eg.setAttribute("position", new THREE.Float32BufferAttribute(open, 3));
      const glass = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: 0xffffff })); glass.position.set(cx, bed + tall / 2, cz); glass.raycast = () => {}; g.add(glass);
    } else if (kind === "bar") {      // two posts and a bar across, at the height the sloth holds on
      const y = a.h.root.getWorldPosition(new THREE.Vector3()).y + 0.02; for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.08, 0.1, y + 0.1, 12), M(0x8a6a4a), cx + s * (w / 2 + 0.15), (y + 0.1) / 2, cz);
      add(new THREE.CylinderGeometry(0.075, 0.075, w + 0.6, 12), M(0x7a5a3a), cx, y, cz).rotation.z = Math.PI / 2;
    } else {                          // a stump, as tall as the branch the owl sits on at home
      add(new THREE.CylinderGeometry(0.4, 0.5, lo.y, 16), M(0x7a5a3a), cx, lo.y / 2, cz); add(new THREE.CylinderGeometry(0.37, 0.37, 0.03, 16), M(0xd9b98a), cx, lo.y, cz).castShadow = false;
    }
    g.applyMatrix4(new THREE.Matrix4().makeTranslation(0, -a.lift, 0)); g.applyMatrix4(a.holder.matrixWorld.clone().invert());   // built in the world; kept in the holder, so it rides along
    g.userData.play = true; a.holder.add(g); a.gear = g;
  }
  function actor(h, id, holder, side) {   // one of the two pals: where it stands, and its hops, leans and squashes
    holder.rotation.order = "ZYX"; holder.position.set(0, 0, 0); holder.rotation.set(0, 0, 0); holder.scale.setScalar(1); h.scene.updateMatrixWorld(true);
    palBox(h.root); const lo = B.min.clone(), hi = B.max.clone();
    const a = { h, id, holder, side, wheels: [], lift: 0, x: 0, tx: 0, z: 0, tz: 0, y: 0, vy: 0, turn: 0, tturn: 0, lean: 0, tlean: 0, q: 0, qv: 0, px: 0 };
    a.hop = v => { if (a.y < 0.25) a.vy = v; };          // no second hop on top of a first: on the moon they would add up
    gear(a, lo, hi); if (!a.gear && lo.y > 0.03 && lo.y < 1) a.lift = -lo.y;          // a pal that stands on something at home (the lion's rock) stands on the ground here
    if (a.gear) { h.scene.updateMatrixWorld(true); palBox(holder); } else B.set(lo, hi); B.getSize(S);
    a.r = S.x / 2 + (TANKED.includes(id) ? 0.35 + S.z * 0.1 : 0); a.k = Math.min(1, 1.6 / Math.max(a.r, S.z / 2.6)); a.top = B.max.y + a.lift; a.base = PROFILE.includes(id) && side > 0 ? Math.PI : 0; a.cx = (B.min.x + B.max.x) / 2 * Math.cos(a.base);
    a.fall = a.gear ? 0.3 : Math.min(1.25, 2.2 / a.top);          // how far it can tip over without landing on its friend
    a.put = (extraY = 0, squash = 0) => {
      holder.position.set(a.x - a.cx * a.k, a.lift * a.k + a.y + extraY, a.z); if (holder.parent !== h.scene) holder.position.applyQuaternion(holder.parent.getWorldQuaternion(Q).invert());
      holder.rotation.set(0, a.base + a.turn, a.lean); const q = a.q + squash; holder.scale.set(a.k * (1 + q), a.k * (1 - q), a.k * (1 + q));
    };
    return a;
  }
  function strip(h, keep) {    // hide the pal's home. It may add more as it goes (bubbles, fireflies), so sweep() runs every frame
    const d = { hid: new Set(), top: keep }; for (let o = keep; o.parent && o.parent !== h.scene; o = o.parent) { d.top = o.parent; for (const c of o.parent.children) if (c !== o && c.visible) { c.visible = false; d.hid.add(c); } }
    return d;
  }
  function sweep(h, d) { for (const c of h.scene.children) if (c.visible && c !== d.top && !c.userData.play && !c.isSprite && !(c.geometry && c.geometry.type === "ShapeGeometry")) { c.visible = false; d.hid.add(c); } }
  const actDo = (a, name, line) => { const w = who; who = a.id; try { a.h.start(name, line); } finally { who = w; } };   // its own trick, with its own sounds
  const sayAs = (a, t, ms = 2400) => note(t, ms, t, a.id);
  const topOf = a => new THREE.Vector3(a.x, a.top * a.k + a.y + 0.25, a.z);
  function love(a, n = 4) {     // hearts over one pal's head (a pal's own hearts know only its home)
    const w = who; who = a.id; try { sfx("pop"); } finally { who = w; }
    for (let i = 0; i < n; i++) { const s = sprite("💗", 0.5), p = topOf(a), t0 = performance.now() + i * 110, dx = (i - (n - 1) / 2) * 0.5; s.visible = false; a.h.scene.add(s);
      things.push({ o: s, tick(now) { const k = (now - t0) / 1300; s.visible = k >= 0; s.position.set(p.x + dx * (0.4 + k), p.y + k * 1.5, p.z + 0.3); s.material.opacity = 1 - k * k; if (k >= 1) return false; } }); }
  }

  function dateSheet() {       // first who comes over, then where
    const grid = $("play-date-grid"), ask = t => { $("play-date-ask").textContent = t; speak(t); };
    const tile = (pic, label, fn) => { const b = document.createElement("button"), s = document.createElement("span"); if (pic.length > 4) { const i = new Image(); i.src = pic; i.alt = ""; b.append(i); } else { s.className = "ch"; s.textContent = pic; b.append(s); }
      const n = document.createElement("span"); n.textContent = label; b.append(n); b.onclick = fn; return b; };
    grid.className = "pals"; grid.replaceChildren(...FRIENDS.filter(([id]) => id !== who).map(([id, label]) => tile("parade/" + id + ".webp", nameOf(id, label), () => {
      grid.className = "places"; grid.replaceChildren(...PLACES.map(([k, ch, name]) => tile(ch, name, () => { $("play-date").hidden = true; startDate(id, k); }))); ask("Where should we play?"); })));
    ask("Who should come over?"); $("play-date").hidden = false;
  }
  function startDate(id, kind) {
    begin("date"); const label = FRIENDS.find(f => f[0] === id)[1], gname = nameOf(id, label), host = P, cam = P.camera, ctl = P.controls;
    const d = date = { kind, grav: LOOK[kind].grav || 1, g: { id, name: gname, canvas: document.createElement("canvas"), renderer: stubRenderer(), gone: false, h: null }, A: null, t0: 0, run: null };
    const was = { pos: cam.position.clone(), tgt: ctl.target.clone(), lim: [ctl.minDistance, ctl.maxDistance, ctl.minAzimuthAngle, ctl.maxAzimuthAngle, ctl.maxPolarAngle], nm: $("name").textContent, say: $("say").textContent };
    note(gname + " is coming over!", 2600, "");
    tidy = () => {             // home again: the guest leaves, the place is cleared away, the pal's own home comes back
      date = null; d.g.gone = true; removeEventListener("resize", fit); P.canvas.removeEventListener("pointerdown", fwd); P.canvas.removeEventListener("pointerup", fwd);
      for (const k of ["--sky-top", "--sky-bot"]) document.body.style.removeProperty(k);
      if (d.g.h) scrap(d.g.h.scene);
      if (d.A && host === P) {
        for (const o of [d.env, d.sun, d.A[0].gear]) if (o) { o.parent.remove(o); scrap(o); }
        d.home.hid.forEach(c => c.visible = true); holder.rotation.set(0, 0, 0);
        cam.position.copy(was.pos); ctl.target.copy(was.tgt); [ctl.minDistance, ctl.maxDistance, ctl.minAzimuthAngle, ctl.maxAzimuthAngle, ctl.maxPolarAngle] = was.lim;
        stopAmbience(); startAmbience(AMBIENCE[who]);
      }
    };
    const fit = () => { if (!d.A) return; const [a, b] = d.A, half = Math.tan(cam.fov * Math.PI / 360), l = a.hx - a.r * a.k, r = b.hx + b.r * b.k, tall = Math.max(a.top * a.k, b.top * b.k);
      const band = cam.aspect < 1 ? 0.5 : 0.42, dist = Math.max(6, ((r - l) / 2 + 0.5) / (half * cam.aspect), (tall + 0.7) / (2 * half * band));   // the pals keep to the middle band of the screen: the name is above it and the buttons below
      const mid = (l + r) / 2, y = tall * 0.5 + (cam.aspect < 1 ? -0.02 : 0.04) * 2 * half * dist;
      ctl.target.set(mid, y, 0); cam.position.set(mid, y + dist * 0.2, dist); ctl.minDistance = dist * 0.6; ctl.maxDistance = dist * 1.3; ctl.minAzimuthAngle = -0.7; ctl.maxAzimuthAngle = 0.7; ctl.maxPolarAngle = Math.PI * 0.5; ctl.update(); };
    const fwd = e => { if (!d.g.h) return; const w = who; who = id; try { d.g.canvas.dispatchEvent(new PointerEvent(e.type, { clientX: e.clientX, clientY: e.clientY })); } finally { who = w; } };   // a tap reaches the guest too
    later(() => {              // after the note is on the screen: making a second pal takes a moment
      pending = d.g; try { FRIEND_FNS[id](); } finally { pending = null; $("name").textContent = was.nm; $("say").textContent = was.say; }
      if (d.g.h) later(meet, 300); else end();          // a few frames first, so the guest stands where it stands
    }, 80);
    function meet() {
      const h = d.g.h;
      const gh = new THREE.Group(); (h.root.parent || h.scene).add(gh); gh.add(h.root); h.controls.autoRotate = false; h.controls.enabled = false;
      d.home = strip(P, holder); d.away = strip(h, gh);
      d.A = [actor(P, who, holder, -1), actor(h, id, gh, 1)]; const [a, b] = d.A; a.hx = a.tx = a.x = -(0.4 + a.r * a.k); b.hx = b.tx = 0.4 + b.r * b.k; b.x = b.hx + 9;
      d.env = place(kind); P.scene.add(d.env); d.sun = sunlight(kind); P.scene.add(d.sun); h.scene.add(sunlight(kind));
      const shade = new THREE.Mesh(new THREE.CircleGeometry(12, 32), new THREE.ShadowMaterial({ opacity: 0.2 })); shade.rotation.x = -Math.PI / 2; shade.position.y = 0.014; shade.receiveShadow = true; shade.userData.play = true; shade.raycast = () => {}; h.scene.add(shade);
      const hid = (load("pals-hats") || {})[id]; if (hid && HATS[hid]) { d.hat = HATS[hid](); d.hat.name = hid; d.hat.userData.play = true; d.hat.traverse(o => { o.raycast = () => {}; o.castShadow = true; }); h.scene.add(d.hat); d.skull = skullOf(h, id); }
      document.body.style.setProperty("--sky-top", LOOK[kind].sky[0]); document.body.style.setProperty("--sky-bot", LOOK[kind].sky[1]);
      stopAmbience(); if (LOOK[kind].amb) startAmbience(LOOK[kind].amb);
      fit(); addEventListener("resize", fit); P.canvas.addEventListener("pointerdown", fwd); P.canvas.addEventListener("pointerup", fwd); voiceOf(id);
      for (let i = 0; i < 5; i++) later(() => { b.hop(0.05); noise(0.04, 300, 0.06); }, 150 + i * 330);          // the guest hops in from the side
      later(() => sayAs(a, "My friend is here!"), 500); later(() => { hello(); earn("date"); }, 2300); bar();
    }
    const busy = ms => { const now = performance.now(); if (now < d.until) return true; d.until = now + ms; return false; };
    const faceIn = on => d.A.forEach(a => a.tturn = on && !PROFILE.includes(a.id) ? -a.side * 0.55 : 0);
    const home = () => { d.run = null; d.A.forEach(a => { a.tx = a.hx; a.tz = 0; a.tlean = 0; }); faceIn(false); };
    function hello() { const [a, b] = d.A; faceIn(true); a.hop(0.07); sayAs(a, "Hi, friend!"); later(() => { b.hop(0.07); sayAs(b, "Hello!"); }, 1100); later(() => { love(a, 3); love(b, 3); }, 1700); later(home, 2900); }
    function hug() { const [a, b] = d.A, move = (b.hx - a.hx - (a.r * a.k + b.r * b.k) * 0.72) / 2; faceIn(true); a.tx = a.hx + move; b.tx = b.hx - move; a.tlean = -0.14; b.tlean = 0.14;
      later(() => { a.qv += 0.1; b.qv += 0.1; love(a, 5); love(b, 5); sayAs(a, "Best friends!"); }, 800); later(home, 2700); }
    function dance() { const [a, b] = d.A, tune = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047]; sayAs(a, "Let's dance!");
      tune.forEach((f, i) => later(() => { tone(f, f, 0.22, "triangle", 0.16); if (i % 2) noise(0.05, 300, 0.08); const c = d.A[i % 2], s = i % 4 < 2 ? 1 : -1; c.hop(0.06); a.tx = a.hx + 0.35 * s; b.tx = b.hx + 0.35 * s; a.tlean = b.tlean = -0.1 * s;
        if (i === 5) actDo(a, "hop"); if (i === 7) actDo(b, "hop"); }, 700 + i * 330));
      later(() => { home(); love(a, 3); love(b, 3); }, 700 + tune.length * 330 + 500); }
    function ring() { const [a, b] = d.A, mid = (a.hx + b.hx) / 2, R = (b.hx - a.hx) / 2, T = 5; sayAs(a, "Round and round we go!"); d.t0 = performance.now(); let step = 0;
      d.run = t => { const k = Math.min(1, t / T), th = (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k)) * Math.PI * 4;
        a.x = a.tx = mid - Math.cos(th) * R; a.z = a.tz = Math.sin(th) * R * 0.8; b.x = b.tx = mid + Math.cos(th) * R; b.z = b.tz = -Math.sin(th) * R * 0.8; a.turn = a.tturn = b.turn = b.tturn = -th;
        if (t > step) { step = t + 0.36; d.A[Math.round(t / 0.36) % 2].hop(0.045); noise(0.04, 300, 0.06); }
        if (k >= 1) { d.run = null; a.tturn = b.tturn = a.turn = b.turn = 0; sayAs(b, "We all fall down!"); a.tlean = a.fall; b.tlean = -b.fall; later(() => { a.qv += 0.12; b.qv += 0.12; boing(0, 0.7); boing(0.12, 0.9); }, 350); later(home, 2000); } }; }
    function ball() { const [a, b] = d.A, o = new THREE.Group(), geo = new THREE.SphereGeometry(0.34, 20, 14); o.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 })));
      [0xe2453b, 0x3f7fd0, 0xf5c21b].forEach((c, i) => { const band = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })); band.scale.set(1.01, 1.01, 0.3); band.rotation.y = i * Math.PI / 3; o.add(band); });
      o.traverse(m => { m.castShadow = true; m.raycast = () => {}; }); o.userData.play = true; P.scene.add(o); faceIn(true); sayAs(a, "Catch!"); let n = 0, from = a, to = b, t0 = performance.now() + 500; a.hop(0.05);
      things.push({ o, tick(now) { const k = Math.min(1, Math.max(0, (now - t0) / 950)), p = topOf(from), q = topOf(to); o.position.lerpVectors(p, q, k); o.position.y += Math.sin(k * Math.PI) * 2.2 / Math.sqrt(d.grav); o.rotation.z = -k * 6 * from.side * -1;
        if (k < 1) return; to.hop(0.06); to.qv += 0.08; boing(0, 1.2); if (++n >= 5) { sayAs(to, "Got it!"); love(to, 3); later(home, 900); scrap(o); return false; } [from, to] = [to, from]; t0 = now + 120; } }); }
    function share() { const [a, b] = d.A; sayAs(a, "Let's share a snack!");
      later(() => fly(FAV[a.id][0], () => { a.hop(0.06); careSet("fed"); note("Yum! I love " + FAV[a.id][1] + "!", 2400); love(a, 3); }), 1500);
      later(() => fly(FAV[b.id][0], () => { b.hop(0.06); later(() => sayAs(b, "Mmm! Thank you!"), 1500); love(b, 3); }, b.h, d.skull || (d.skull = skullOf(b.h, b.id)), n => b.qv += n), 2100); }
    function bar() { for (const [ch, title, fn, ms] of [["👋", "Say hi", hello, 3200], ["🤗", "Hug", hug, 3000], ["💃", "Dance", dance, 5400], ["🎠", "Round and round", ring, 7400], ["⚽", "Play ball", ball, 6800], ["🍎", "Share a snack", share, 4400]])
      barBtn(ch, "pb", title, () => { if (d.A && !busy(ms)) fn(); }); barBtn("📷", "pb", "Take a photo", () => { if (d.A) photo(); }); }
  }
  function dateStep(now) {     // every frame of a playdate, from the host's side
    const d = date; if (!d.A) return; if (d.run) d.run((now - d.t0) / 1000);
    const n = Math.min(12, (now - (d.last || now)) / 16.7), e = 1 - Math.pow(0.9, n), e2 = 1 - Math.pow(0.85, n); d.last = now;   // by the clock, so a slow phone gets the same playdate in fewer pictures
    for (const a of d.A) {
      a.x += (a.tx - a.x) * e; a.z += (a.tz - a.z) * e; a.turn += (a.tturn - a.turn) * e2; a.lean += (a.tlean - a.lean) * e2;
      a.y = Math.max(0, a.y + a.vy * n); a.vy = a.y > 0 ? a.vy - 0.006 * d.grav * n : 0; a.qv += -0.2 * a.q - 0.28 * a.qv; a.q += a.qv;
      a.wheels.forEach(w => w.rotation.y += (a.x - a.px) / (0.27 * a.k)); a.px = a.x;
    }
    d.A[0].put(0, sq.q); sweep(P, d.home); d.env.userData.tick(now / 1000);
  }
  function guestTick(G) {      // and from the guest's: it looks through the host's camera, and stands where the playdate puts it
    const d = date; if (!d || d.g !== G || !d.A) return; const h = G.h, a = d.A[1], cam = h.camera, now = performance.now();
    cam.position.copy(P.camera.position); cam.fov = P.camera.fov; cam.aspect = P.camera.aspect; cam.updateProjectionMatrix(); h.controls.target.copy(P.controls.target); cam.lookAt(h.controls.target); cam.updateMatrixWorld();
    a.put(); sweep(h, d.away); if (d.hat) seat(d.hat, d.skull, G.id, now, true);
  }

  // ---- the toy box sheet
  const RUN = { snack, count, math, bath, sleep, dress, hide, peek, copy: copyMe, catch: catchGame, find, spell, music, draw, photo, fact, book, parade, date: dateSheet };
  function openSheet() { if (!P) return; end(); warm(); const [need, line] = mood(); $("play-mood").textContent = palName() + ": " + line; document.querySelectorAll("#play-tiles button").forEach(b => b.classList.toggle("want", b.dataset.id === need)); $("play-sheet").hidden = false; }
  for (const [id, ch, label] of TILES) { const b = document.createElement("button"), s = document.createElement("span"); s.textContent = ch; b.dataset.id = id; b.append(s, label);
    b.onclick = () => { $("play-sheet").hidden = true; audio(); RUN[id](); }; $("play-tiles").append(b); }
  $("toybox").onclick = openSheet; $("play-close").onclick = () => $("play-sheet").hidden = true; $("play-done").onclick = end;
  $("play-book-close").onclick = () => $("play-book").hidden = true; $("play-date-close").onclick = () => $("play-date").hidden = true; $("play-photo-close").onclick = () => $("play-photo").hidden = true; $("play-parade").onclick = stopParade; $("play-shot").onload = () => $("play-photo").hidden = false;
  $("play-share").onclick = () => { try { navigator.share({ files: [new File([shotBlob], "creature-pal.png", { type: "image/png" })] }).catch(() => {}); } catch (e) {} };
  for (const id of ["play-sheet", "play-book", "play-photo", "play-date"]) $(id).addEventListener("click", e => { if (e.target === $(id)) $(id).hidden = true; });
  addEventListener("click", e => {          // every trick a pal does earns its sticker; Copy me listens here too
    const b = e.target.closest && e.target.closest('.panel button[id*="-b-"]'); if (!b || /-b-name$/.test(b.id)) return;
    if (copy) { if (!copy.showing) earn("t:" + trickName(b)); copy.tap(b); } else earn("t:" + trickName(b));
  });

  return {
    lines, spellLines, missed,          // for tools/make_voices.py and tools/play_test.py
    peek: () => ({ P, hat, off, FIT, skull, date }), setHat,
    guest: () => pending,          // a pal made while this is set is the guest of a playdate: no canvas and no renderer of its own          // for the look-over scripts (tools/look.py)
    attach(h) {
      if (pending) { pending.h = h; return; }
      end(); stopParade(); hush(); things.length = 0; hat = null; skull = null; P = h;
      for (const k in voices) if (k !== who && k !== who + "-spell") delete voices[k];          // one pal's voice in memory at a time
      P.born = performance.now(); Object.assign(off, { x: 0, tx: 0, s: 1, ts: 1, y: 0, vy: 0 });
      holder = new THREE.Group(); (h.root.parent || h.scene).add(holder); holder.add(h.root);   // between the pal and whatever held it
      setHat((load("pals-hats") || {})[who] || "", true); want();
    },
    tick(G) {
      if (G) { guestTick(G); return; }
      if (!P) return; const now = performance.now();
      for (let i = things.length - 1; i >= 0; i--) if (things[i].tick(now) === false) { drop(things[i].o); things.splice(i, 1); }
      off.x += (off.tx - off.x) * 0.18; off.s += (off.ts - off.s) * 0.2; off.y = Math.max(0, off.y + off.vy); off.vy = off.y > 0 ? off.vy - 0.006 : 0;
      holder.position.setFromMatrixColumn(P.camera.matrixWorld, 0).multiplyScalar(off.x); holder.position.y += off.y;
      if (holder.parent !== P.scene) holder.position.applyQuaternion(holder.parent.getWorldQuaternion(Q).invert());
      sq.v += -0.2 * sq.q - 0.28 * sq.v; sq.q += sq.v;          // ponytail: a spring stepped per frame, not per second; make it time-based if it ever looks different on a 120 Hz screen
      const hs = Math.max(0.001, off.s); holder.scale.set(hs * (1 + sq.q), hs * (1 - sq.q), hs * (1 + sq.q));
      if (date) dateStep(now);          // before the hat: it sits where the pal is now, not where it was
      if (hat) seat(hat, skull, who, now, off.s > 0.05);
    },
    after(G) {
      if (G || !P) return;
      if (date && date.A) { const r = P.renderer; r.autoClear = false; r.render(date.g.h.scene, P.camera); r.autoClear = true; }   // the guest, over the same picture and the same depth
      if (wantShot) { wantShot = false; shoot(); }
      else if (!triedPic[who] && !mode && performance.now() - P.born > 3000 && !getPic(who)) portrait();
    },
  };
})();
// ==== end toy box ====
