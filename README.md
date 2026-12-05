# Creature Pals

A little 3D toy for kids: twenty animal friends in their own habitats, from a possum and a giraffe to a whale, an owl
and a lion. Tap one to say hi, press the buttons for tricks, give them names and colors.

**Play it:** https://nicklevasseur.github.io/creature-pals/

On a tablet or phone, open the link and choose **Add to Home Screen**. It then opens like an app and works with no
internet connection.

## How it's made

- `src/creature-pals.html` is the whole toy: [three.js](https://threejs.org) r128 shapes, animation and Web Audio sounds.
- `py -3 build.py --test` builds the offline app into `app/` (bundled three.js and Fredoka font, a service worker that keeps
  every file on the device, and the icons), and checks that nothing loads from the internet.
- `py -3 offline_test.py` serves the app, cuts the connection and checks every friend still loads.
- The toy box (snack, bath, bedtime, hats, games, drawing, photo, stickers) is one shared layer in `play/`. `py -3 tools/add_play.py`
  puts it into the page and hooks it to every friend (run it again after editing `play/` or adding a friend);
  `py -3 tools/play_test.py` plays every activity and fails on a page error. Stickers, hats and photos stay on the device.
- Each pal says its toy box lines in its own voice. `py -3 tools/make_voices.py` makes them with Kokoro, a free
  text-to-speech model that runs on the computer (credits in `app/sounds/CREDITS.md`); `py -3 tools/voice_check.py` checks them.
- Three toy box games are for Kindergarten and 1st grade, with one level button for all three. Count: count out the
  number of snacks the pal asks for and press the tick (3 to 10, or 11 to 20). Math: adding and taking away with pictures
  to count (to 10, or to 20). And Spell it, below.
- Spell it (in the toy box): the pal says a word and the child taps its letters in order. The words are the
  [Dolch word lists](https://en.wikipedia.org/wiki/Dolch_word_list) (pre-primer, primer, first grade and nouns) of two
  to five letters, about 200 of them, in `play/play.js`: short ones for Kindergarten, the first grade list and the
  five-letter words for 1st grade. Each pal says the letters and the words in its own voice too.
- Playdate (in the toy box): another pal comes over, and the two play at a place that is nobody's home (playground,
  meadow, beach, snow, the moon). The guest is a whole second pal run in guest mode (`PLAY.guest()`): it takes no canvas
  and no renderer, and its scene is drawn over the host's with the same camera and depth. Water pals ride in a tank on
  wheels, the sloth gets a bar to hang from and the owl a stump.
- Parade: every pal goes by as a cut-out picture of itself: walkers walk, water pals ride in tanks on wheels, the owl and
  the pigeon fly, and the sloth floats under balloons. `py -3 tools/make_parade.py` makes the pictures in `app/parade/`
  (run it after adding a pal or changing how one looks); the playdate picker uses them too.
- A new pal is added by a script like `tools/add_lion.py` (the pal's own code is in `sea/`), then `tools/add_play.py`,
  `tools/make_voices.py` and `tools/make_parade.py`.
- Hats sit on the pal's skull (the biggest piece of its head), not on the box around its ears and horns, and follow the head.
  The few pals that need tailoring (a comb, horns, eyes on stalks) have a line in `FIT` in `play/play.js`.
- `py -3 tools/look.py` makes picture sheets to check by eye: `hats` and `close` (every hat on every pal), `tricks`
  (every trick, 12 evenly spaced frames, with a hat on), `trick` and `toy` (one of them, more closely). They go in `look/` (not kept in git).
- The title screen has an **Update now** button: it throws away the saved copy of the app and loads the newest one from the
  website (names, hats and stickers stay; with no internet it changes nothing). `py -3 tools/update_test.py` checks it.
- The `gh-pages` branch is a copy of `app/`.

Credits: [three.js](https://github.com/mrdoob/three.js) (MIT), [Fredoka](https://fonts.google.com/specimen/Fredoka) font
(SIL Open Font License, `app/fonts/LICENSE`). Sound credits are in `app/sounds/CREDITS.md` once recorded sounds are added.
