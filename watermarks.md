# Watermarks

*The art, in five pages:* [Characters](characters.md) · [Illustrations](illustrations.md) · [Scenes](scenes.md) · **Watermarks** · [Easter eggs](eastereggs.md)

The little line drawings that sit in the margins beside the sections of the Work, About and 404 pages: **36 doodles** and **2 cursors**. They are plain SVG, drawn once in the ink of the page and tilted and scaled a little differently wherever they are placed, so they scatter instead of forming a column. 26 of them do something when you find them; those are the Easter eggs, listed (and spoiled) in **[eastereggs.md](eastereggs.md)**.

**Where and when.** Laptop and desktop only: the layers are hidden below 1280 px wide and the engine does not even attach (it starts and stops as the window crosses that width). Pointer-driven doodles also need a fine pointer. There are none in the hero or in any Contact section. A doodle hangs just outside its section's frame (left marks may use the whole gutter; right marks leave room for the scroll rail), so none sits on text or on the section's own art. Everything animated is CSS, so reduced motion is handled in the stylesheet: hidden parts still appear, without the movement.

**Colour.** Ink comes from the page (`--fg` mixed with the scene ink), the warm accent from `--scene-warm`. Each SVG below is baked in both themes: `<id>.svg` in Nature's ink, `<id>-dark.svg` in Space's.

**Jump to:** [How a doodle is wired](#how-a-doodle-is-wired) · [The doodles](#the-doodles) · [The cursors](#the-cursors) · [The files](#the-files)

**Nature mode (light)**

![All the watermark doodles, Nature](art/sheets/watermarks-light.svg)

**Space mode (dark)**

![All the watermark doodles, Space](art/sheets/watermarks-dark.svg)

---

## How a doodle is wired

Each placed doodle carries one *trigger*. This is what the engine (`app/components/watermarks/WatermarkEngine.tsx`) does for each kind; the placements are in `presets.ts`.

| Trigger | What starts it | What happens |
|---|---|---|
| *(none)* | nothing | Always visible; purely decorative. |
| `hover` | the pointer over a named element (`data-wm-on`); with `near`, only doodles level with it | The hidden doodle fades up and in (`.is-on`). |
| `word` | typing a word anywhere that is not a field (an optional off-word, “pause”) | The doodle appears (`.is-on`), or stops. |
| `chain` | clicking another doodle (`data-wm-from`) | The hidden doodle toggles. |
| `click` | clicking the doodle | `.is-on` toggles (the duck’s glasses). |
| `charge` | clicking the pizza slice | The battery runs once, 4.4 s (`.is-charging`). |
| `burst` | clicking the doodle (the Ctrl keys also fire on a real copy or paste) | A one-off animation restarts for its set time (`.is-burst`). The glider takes a lock: clicks during its flight are ignored. |
| `bug` | hover, then click | Hover shows the bug and swaps the cursor for a magnifier; click catches it (`.is-caught`) and prints a new quip. |
| `cat` | hover, then click | Hover peeks the cat; click snips it into view (alive, dead, alive…); click again or wait about 3.2 s and it hides. |
| `self` | the doodle’s own hover (pure CSS) | The sticky note flips; the engine only counts it as found. |
| `lit` | the torch beam (inside the blacklight zone) | The doodle lights whole: full strength under the beam, fading out over about 130 px. |
| `konami` | ↑ ↑ ↓ ↓ ← → ← → B A | The Game Boy appears beside the Konami cue, and stays. |
| `undo` | clicking the Ctrl+Z keycap, or pressing Ctrl+Z | Everything uncovered on the page hides again, the logo puzzle scatters and the found-count goes back to 0. **Ctrl+Shift+Z** brings it all back, until something new is found. |
| `tap` | clicking | A pointer cursor, nothing more (the atom, which chains to the Feynman diagram). |

Ctrl+C anywhere on the page also thumps every “works on my machine” stamp.

---

## The doodles

Each one below: the SVG at rest, what it is, what it does, where it sits, and a filmstrip of the action filmed in a browser with the site's own stylesheet (so a changed colour or timing shows up the next time `tools/build.sh watermarks` runs). Frames named with seconds are one-off animations paused at that moment. Doodles that are hidden until triggered are shown at rest as empty, then revealed.

### CRT monitor

`crt` · decoration

[<img src="art/watermarks/crt.svg" width="150" alt="CRT monitor">](art/watermarks/crt.svg) [<img src="art/watermarks/crt-dark.svg" width="150" alt="CRT monitor, Space">](art/watermarks/crt-dark.svg)

**What it is.** A CRT monitor with a blinking prompt on its screen.

**What it does.** Always visible. The prompt blinks; nothing to click.

**Where.** **404 (page not found)**: left margin, lower part; **Work (the home page)**: Projects, right margin, upper part; **About**: Handbook, left margin, upper part

### The bug

`bug` · wears 1 egg: “Bug hunt”

[<img src="art/watermarks/bug.svg" width="150" alt="The bug">](art/watermarks/bug.svg) [<img src="art/watermarks/bug-dark.svg" width="150" alt="The bug, Space">](art/watermarks/bug-dark.svg)

**What it is.** A beetle hiding in the margin, invisible until the pointer comes near.

**What it does.** Hover: its outline fades in and the cursor becomes a magnifying glass. Click: you catch it (a green bug under a magnifier) and a quip prints underneath; click again for the next of six quips.

**Where.** **404 (page not found)**: right margin, middle part; **Work (the home page)**: Projects, right margin, upper part; **About**: Handbook, left margin, lower part

**Caption.** “Found a bug! It’s a feature.”

![The bug, filmed](art/watermarks/strips/bug.png)

### Haloed semicolon

`semicolon` · wears 1 egg: “The haloed semicolon”

[<img src="art/watermarks/semicolon.svg" width="150" alt="Haloed semicolon">](art/watermarks/semicolon.svg) [<img src="art/watermarks/semicolon-dark.svg" width="150" alt="Haloed semicolon, Space">](art/watermarks/semicolon-dark.svg)

**What it is.** A semicolon with a halo and two sparkles.

**What it does.** Hidden. Hover the scrolling tech marquee and it fades in.

**Where.** **404 (page not found)**: right margin, middle part; **Work (the home page)**: Projects, right margin, upper part

![Haloed semicolon, filmed](art/watermarks/strips/semicolon.png)

### HTTP 418

`teapot` · wears 1 egg: “HTTP 418”

[<img src="art/watermarks/teapot.svg" width="150" alt="HTTP 418">](art/watermarks/teapot.svg) [<img src="art/watermarks/teapot-dark.svg" width="150" alt="HTTP 418, Space">](art/watermarks/teapot-dark.svg)

**What it is.** A teapot with the status code 418 on its belly.

**What it does.** Hidden. Hover the Projects heading and it appears: a teapot that refuses to brew coffee.

**Where.** **404 (page not found)**: right margin, middle part; **Work (the home page)**: Projects, left margin, upper part

![HTTP 418, filmed](art/watermarks/strips/teapot.png)

### “Works on my machine” stamp

`stamp` · wears 1 egg: “Works on my machine”

[<img src="art/watermarks/stamp.svg" width="150" alt="“Works on my machine” stamp">](art/watermarks/stamp.svg) [<img src="art/watermarks/stamp-dark.svg" width="150" alt="“Works on my machine” stamp, Space">](art/watermarks/stamp-dark.svg)

**What it is.** A dashed rubber stamp reading “works on my machine”, on its handle.

**What it does.** Hover a project card (or an About card) and any stamp level with it thumps down. A real Ctrl+C anywhere on the page thumps every stamp at once.

**Where.** **404 (page not found)**: left margin, middle part; **Work (the home page)**: Projects, left margin, upper part · Projects, left margin, upper part · Projects, left margin, lower part; **About**: Handbook, left margin, middle part

![“Works on my machine” stamp, filmed](art/watermarks/strips/stamp.png)

### Ctrl+Z keycap

`keycap` · decoration

[<img src="art/watermarks/keycap.svg" width="150" alt="Ctrl+Z keycap">](art/watermarks/keycap.svg) [<img src="art/watermarks/keycap-dark.svg" width="150" alt="Ctrl+Z keycap, Space">](art/watermarks/keycap-dark.svg)

**What it is.** The Ctrl + Z key, captioned “Handle with care: no coming back.”

**What it does.** Click it, or press Ctrl+Z: it undoes everything you have uncovered on the page (revealed doodles hide, the logo puzzle scatters, the found-count returns to 0). Ctrl+Shift+Z brings it all back.

**Where.** **Work (the home page)**: Projects, left margin, lower part; **About**: Sports, left margin, lower part

**Caption.** “Handle with care: no coming back.”

### Ctrl+C keycap

`keyc` · wears 1 egg: “Ctrl+C”

[<img src="art/watermarks/keyc.svg" width="150" alt="Ctrl+C keycap">](art/watermarks/keyc.svg) [<img src="art/watermarks/keyc-dark.svg" width="150" alt="Ctrl+C keycap, Space">](art/watermarks/keyc-dark.svg)

**What it is.** The Ctrl + C key.

**What it does.** Click it, or really copy something: the key presses and a “works on my machine” stamp thumps over it for 2.8 s.

**Where.** **Work (the home page)**: Projects, left margin, middle part; **About**: Handbook, right margin, middle part

![Ctrl+C keycap, filmed](art/watermarks/strips/keyc.png)

### Ctrl+V keycap

`keyv` · wears 1 egg: “Ctrl+V”

[<img src="art/watermarks/keyv.svg" width="150" alt="Ctrl+V keycap">](art/watermarks/keyv.svg) [<img src="art/watermarks/keyv-dark.svg" width="150" alt="Ctrl+V keycap, Space">](art/watermarks/keyv-dark.svg)

**What it is.** The Ctrl + V key.

**What it does.** Click it, or really paste something: the key presses and the same stamp thumps over it for 2.8 s.

**Where.** **Work (the home page)**: Projects, right margin, middle part; **About**: Handbook, left margin, middle part

![Ctrl+V keycap, filmed](art/watermarks/strips/keyv.png)

### Debug duck

`duck` · wears 1 egg: “Debug duck”

[<img src="art/watermarks/duck.svg" width="150" alt="Debug duck">](art/watermarks/duck.svg) [<img src="art/watermarks/duck-dark.svg" width="150" alt="Debug duck, Space">](art/watermarks/duck-dark.svg)

**What it is.** A rubber duck in headphones.

**What it does.** Click: nerd glasses, taped up in the middle, go on. Click again and they come off.

**Where.** **Work (the home page)**: Projects, left margin, middle part

![Debug duck, filmed](art/watermarks/strips/duck.png)

### Leaf

`leaf` · decoration

[<img src="art/watermarks/leaf.svg" width="150" alt="Leaf">](art/watermarks/leaf.svg) [<img src="art/watermarks/leaf-dark.svg" width="150" alt="Leaf, Space">](art/watermarks/leaf-dark.svg)

**What it is.** A leaf: a pointed blade with a midrib, side veins and a short curved stem.

**What it does.** Always visible. A purely decorative doodle.

**Where.** **Work (the home page)**: Projects, right margin, lower part

### Rubik’s cube

`rubik` · decoration

[<img src="art/watermarks/rubik.svg" width="150" alt="Rubik’s cube">](art/watermarks/rubik.svg) [<img src="art/watermarks/rubik-dark.svg" width="150" alt="Rubik’s cube, Space">](art/watermarks/rubik-dark.svg)

**What it is.** A Rubik’s cube.

**What it does.** Always visible. A purely decorative doodle.

**Where.** **Work (the home page)**: Projects, right margin, middle part; **About**: Handbook, left margin, upper part

### Logo jigsaw

`puzzle` · wears 1 egg: “Logo jigsaw”

[<img src="art/watermarks/puzzle.svg" width="150" alt="Logo jigsaw">](art/watermarks/puzzle.svg) [<img src="art/watermarks/puzzle-dark.svg" width="150" alt="Logo jigsaw, Space">](art/watermarks/puzzle-dark.svg)

**What it is.** One jigsaw piece, standing in for the site’s own dg + fox logo, which is cut into four pieces and scattered down the gutter.

**What it does.** Drag the pieces together, anywhere, within a small tolerance: they lock into the whole logo. Dragging a piece of the solved logo moves all of it; double-click it, or press Ctrl+Z, to scatter it again.

**Where.** **404 (page not found)**: left margin, upper part; **Work (the home page)**: Projects, left margin, middle part

### TODO: sleep

`sticky` · wears 1 egg: “TODO: sleep”

[<img src="art/watermarks/sticky.svg" width="150" alt="TODO: sleep">](art/watermarks/sticky.svg) [<img src="art/watermarks/sticky-dark.svg" width="150" alt="TODO: sleep, Space">](art/watermarks/sticky-dark.svg)

**What it is.** A sticky note with three dots where the text should be.

**What it does.** Hover: the text flips down line by line like a desk calendar (“TODO:” then “sleep”) and flips back up when you leave.

**Where.** **404 (page not found)**: right margin, upper part; **Work (the home page)**: Projects, left margin, lower part; **About**: Building Under Pressure, left margin, upper part

![TODO: sleep, filmed](art/watermarks/strips/sticky.png)

### Pizza and battery

`pizza` · wears 1 egg: “Pizza and battery”

[<img src="art/watermarks/pizza.svg" width="150" alt="Pizza and battery">](art/watermarks/pizza.svg) [<img src="art/watermarks/pizza-dark.svg" width="150" alt="Pizza and battery, Space">](art/watermarks/pizza-dark.svg)

**What it is.** A pizza slice beside a flat red battery (it used to be an energy drink).

**What it does.** Click the slice: the battery charges red, then yellow, then green, and drains again after about 4.4 s.

**Where.** **Work (the home page)**: Projects, right margin, middle part; **About**: Building Under Pressure, right margin, upper part

![Pizza and battery, filmed](art/watermarks/strips/pizza.png)

### “milk” cup

`cup` · wears 1 egg: “Holy-Cow! Moo!”

[<img src="art/watermarks/cup.svg" width="150" alt="“milk” cup">](art/watermarks/cup.svg) [<img src="art/watermarks/cup-dark.svg" width="150" alt="“milk” cup, Space">](art/watermarks/cup-dark.svg)

**What it is.** A takeaway coffee cup with the single word “milk” printed on it.

**What it does.** Hidden. Type “milk” anywhere on the page (not in a field) and it appears with “Holy-Cow! Moo!”.

**Where.** **Work (the home page)**: Projects, left margin, lower part; **About**: Building Under Pressure, left margin, middle part

**Caption.** “Holy-Cow! Moo!”

![“milk” cup, filmed](art/watermarks/strips/cup.png)

### Notebook

`notebook` · decoration

[<img src="art/watermarks/notebook.svg" width="150" alt="Notebook">](art/watermarks/notebook.svg) [<img src="art/watermarks/notebook-dark.svg" width="150" alt="Notebook, Space">](art/watermarks/notebook-dark.svg)

**What it is.** A notebook with a margin doodle and a coffee ring.

**What it does.** Always visible. A purely decorative doodle.

**Where.** **About**: Handbook, right margin, lower part

### Wax-sealed letter

`letter` · decoration

[<img src="art/watermarks/letter.svg" width="150" alt="Wax-sealed letter">](art/watermarks/letter.svg) [<img src="art/watermarks/letter-dark.svg" width="150" alt="Wax-sealed letter, Space">](art/watermarks/letter-dark.svg)

**What it is.** A letter with a wax seal.

**What it does.** Always visible. A purely decorative doodle.

**Where.** **About**: Handbook, left margin, upper part

### Screwdriver and loose screw

`screwdriver` · decoration

[<img src="art/watermarks/screwdriver.svg" width="150" alt="Screwdriver and loose screw">](art/watermarks/screwdriver.svg) [<img src="art/watermarks/screwdriver-dark.svg" width="150" alt="Screwdriver and loose screw, Space">](art/watermarks/screwdriver-dark.svg)

**What it is.** A screwdriver with the screw that came loose.

**What it does.** Always visible. A purely decorative doodle.

**Where.** **About**: Handbook, right margin, upper part

### Walkman

`walkman` · wears 1 egg: “Walkman”

[<img src="art/watermarks/walkman.svg" width="150" alt="Walkman">](art/watermarks/walkman.svg) [<img src="art/watermarks/walkman-dark.svg" width="150" alt="Walkman, Space">](art/watermarks/walkman-dark.svg)

**What it is.** A walkman with wired headphones: both earpieces hang above the player and their cables meet in a plug on top of it.

**What it does.** Shown from the start. Type “play”: the cassette keeps turning and musical notes drift out; type “pause” to stop it.

**Where.** **About**: Handbook, right margin, middle part

![Walkman, filmed](art/watermarks/strips/walkman.png)

### Game Boy

`gameboy` · wears 1 egg: “Game Boy”

[<img src="art/watermarks/gameboy.svg" width="150" alt="Game Boy">](art/watermarks/gameboy.svg) [<img src="art/watermarks/gameboy-dark.svg" width="150" alt="Game Boy, Space">](art/watermarks/gameboy-dark.svg)

**What it is.** A handheld console with a screen and a D-pad.

**What it does.** Hidden. Type the Konami code (↑ ↑ ↓ ↓ ← → ← → B A) and it appears beside the Konami cue, and stays.

**Where.** **About**: Sports, left margin, middle part

![Game Boy, filmed](art/watermarks/strips/gameboy.png)

### Tender coconut

`coconut` · wears 1 egg: “Tender coconut”

[<img src="art/watermarks/coconut.svg" width="150" alt="Tender coconut">](art/watermarks/coconut.svg) [<img src="art/watermarks/coconut-dark.svg" width="150" alt="Tender coconut, Space">](art/watermarks/coconut-dark.svg)

**What it is.** A tender coconut: green husk, a faceted pale cap and a bent blue straw.

**What it does.** Every click squirts coconut water out of the straw (1.9 s).

**Where.** **Work (the home page)**: Projects, right margin, lower part; **About**: Handbook, left margin, lower part

![Tender coconut, filmed](art/watermarks/strips/coconut.png)

### Tent

`tent` · decoration

[<img src="art/watermarks/tent.svg" width="150" alt="Tent">](art/watermarks/tent.svg) [<img src="art/watermarks/tent-dark.svg" width="150" alt="Tent, Space">](art/watermarks/tent-dark.svg)

**What it is.** The camping tent, reused from the scenery.

**What it does.** Always visible. A purely decorative doodle.

**Where.** **Work (the home page)**: Projects, right margin, lower part; **About**: Sports, right margin, middle part

### Appa’s paw print

`paw` · wears 1 egg: “Appa’s paw print”

[<img src="art/watermarks/paw.svg" width="150" alt="Appa’s paw print">](art/watermarks/paw.svg) [<img src="art/watermarks/paw-dark.svg" width="150" alt="Appa’s paw print, Space">](art/watermarks/paw-dark.svg)

**What it is.** One muddy paw print: Appa’s, left behind in Ba Sing Se when the Dai Li took him (“Appa’s Lost Days”).

**What it does.** Click: the other five prints appear, so all six feet are there (three left, three right), set the way a six-legged bison would leave them. Caption: “6 legs, 0 Appa. One muddy print in Ba Sing Se. Find him, gang!”

**Where.** **404 (page not found)**: left margin, middle part; **About**: Handbook, right margin, upper part

**Caption.** “6 legs, 0 Appa. One muddy print in Ba Sing Se. Find him, gang!”

![Appa’s paw print, filmed](art/watermarks/strips/paw.png)

### Telescope

`telescope` · decoration

[<img src="art/watermarks/telescope.svg" width="150" alt="Telescope">](art/watermarks/telescope.svg) [<img src="art/watermarks/telescope-dark.svg" width="150" alt="Telescope, Space">](art/watermarks/telescope-dark.svg)

**What it is.** A telescope on a tripod, with one star.

**What it does.** Always visible. A purely decorative doodle.

**Where.** **404 (page not found)**: left margin, upper part; **Work (the home page)**: Projects, left margin, upper part; **About**: Inspiration, right margin, lower part

### Atom

`atom` · decoration

[<img src="art/watermarks/atom.svg" width="150" alt="Atom">](art/watermarks/atom.svg) [<img src="art/watermarks/atom-dark.svg" width="150" alt="Atom, Space">](art/watermarks/atom-dark.svg)

**What it is.** An atom: three orbits and one electron in the warm colour.

**What it does.** Click it: the Feynman diagram elsewhere on the page draws itself (and click again to hide it).

**Where.** **About**: Handbook, left margin, middle part

### Schrödinger’s box

`box` · wears 2 eggs: “Schrödinger’s box”, “The unlucky cat”

[<img src="art/watermarks/box.svg" width="150" alt="Schrödinger’s box">](art/watermarks/box.svg) [<img src="art/watermarks/box-dark.svg" width="150" alt="Schrödinger’s box, Space">](art/watermarks/box-dark.svg)

**What it is.** A box with a question mark on it.

**What it does.** Hover: the cat peeks out (“Alive? Dead? Click to look.”). Click: the cat is snipped into view for about 3.2 s, alive the first time and dead the next, alive again after that. The dead cat has X eyes, and the ? turns into a skull, or, the time after, a poison bottle. Each look comes with a different quip.

**Where.** **404 (page not found)**: left margin, middle part; **About**: Handbook, right margin, lower part

**Caption.** “Alive? Dead? Click to look.”

![Schrödinger’s box, filmed](art/watermarks/strips/box.png)

### Feynman diagram

`feynman` · wears 1 egg: “Feynman diagram”

[<img src="art/watermarks/feynman.svg" width="150" alt="Feynman diagram">](art/watermarks/feynman.svg) [<img src="art/watermarks/feynman-dark.svg" width="150" alt="Feynman diagram, Space">](art/watermarks/feynman-dark.svg)

**What it is.** A Feynman diagram, drawn as plain strokes.

**What it does.** Hidden. It draws itself, stroke by stroke, when you click the atom.

**Where.** **About**: Handbook, left margin, lower part

![Feynman diagram, filmed](art/watermarks/strips/feynman.png)

### Aang’s glider

`glider` · wears 1 egg: “Aang’s glider”

[<img src="art/watermarks/glider.svg" width="150" alt="Aang’s glider">](art/watermarks/glider.svg) [<img src="art/watermarks/glider-dark.svg" width="150" alt="Aang’s glider, Space">](art/watermarks/glider-dark.svg)

**What it is.** Aang’s glider, the same open glider as in the scenery art, resting tipped to the right.

**What it does.** Click: a dotted figure-8 appears, the glider flies it (turning to face the way it is going) over 5.2 s, the path fades, and it lands back in its place. Clicks during the flight are ignored.

**Where.** **Work (the home page)**: Projects, right margin, upper part; **About**: Building Under Pressure, right margin, lower part

![Aang’s glider, filmed](art/watermarks/strips/glider.png)

### Fire Nation emblem

`firenation` · wears 1 egg: “Fire Nation emblem”

[<img src="art/watermarks/fire-nation.svg" width="150" alt="Fire Nation emblem">](art/watermarks/fire-nation.svg) [<img src="art/watermarks/fire-nation-dark.svg" width="150" alt="Fire Nation emblem, Space">](art/watermarks/fire-nation-dark.svg)

**What it is.** A round dark-rimmed disc holding the Fire Nation symbol traced from a reference image: a tall central flame and two thinner flames rising out of a deep bowl, split by two gaps, the right one ending in a small curl, in flame orange.

**What it does.** Click: the emblem burns for 3.6 s: a ring of layered flames (red, orange, yellow) all the way round it, tallest at the top, each swaying from its base; sparks lift off and a dotted golden ribbon curls up above it all.

**Where.** **Work (the home page)**: Projects, left margin, upper part; **About**: Sports, right margin, upper part

![Fire Nation emblem, filmed](art/watermarks/strips/fire-nation.png)

### Earth Kingdom emblem

`earthkingdom` · wears 1 egg: “Earth Kingdom emblem”

[<img src="art/watermarks/earth-kingdom.svg" width="150" alt="Earth Kingdom emblem">](art/watermarks/earth-kingdom.svg) [<img src="art/watermarks/earth-kingdom-dark.svg" width="150" alt="Earth Kingdom emblem, Space">](art/watermarks/earth-kingdom-dark.svg)

**What it is.** A thin gold rim round a dark olive disc, a rounded olive-gold square holding a dark circle, and a small rounded square at the centre.

**What it does.** Click: the emblem stomps for 4.2 s. Cracks run out across the ground all round it, faceted rocks burst up from behind it like earthbending, loose chunks lift off and hang in the air, dust puffs out, then it all settles back.

**Where.** **Work (the home page)**: Projects, right margin, middle part; **About**: Building Under Pressure, left margin, lower part

![Earth Kingdom emblem, filmed](art/watermarks/strips/earth-kingdom.png)

### Air Nomads emblem

`airnomads` · wears 1 egg: “Air Nomads emblem”

[<img src="art/watermarks/air-nomads.svg" width="150" alt="Air Nomads emblem">](art/watermarks/air-nomads.svg) [<img src="art/watermarks/air-nomads-dark.svg" width="150" alt="Air Nomads emblem, Space">](art/watermarks/air-nomads-dark.svg)

**What it is.** A round silver-rimmed disc of slate blue with the pale Air Nomads swirl: one spiral arm winding in from a thin tip to a round centre, the dark arm ending in a small hook.

**What it does.** Click: the swirl spins a full turn for 3.4 s while the emblem lifts and settles, wind streaks sweep round it one after another and little puffs of air blow outwards.

**Where.** **Work (the home page)**: Projects, left margin, middle part; **About**: Handbook, right margin, middle part

![Air Nomads emblem, filmed](art/watermarks/strips/air-nomads.png)

### Water Tribe emblem

`watertribe` · wears 1 egg: “Water Tribe emblem”

[<img src="art/watermarks/water-tribe.svg" width="150" alt="Water Tribe emblem">](art/watermarks/water-tribe.svg) [<img src="art/watermarks/water-tribe-dark.svg" width="150" alt="Water Tribe emblem, Space">](art/watermarks/water-tribe-dark.svg)

**What it is.** A round disc of soft blue inside a navy ring and a thin light-blue rim; a navy circle (cut off by the ring on the right) holding three waves, and the crescent it leaves on the left.

**What it does.** Click: the waves flow sideways for 3 s, the emblem squashes like a splash, ripples spread out round it and droplets leap off and fall back.

**Where.** **Work (the home page)**: Projects, right margin, upper part; **About**: Building Under Pressure, right margin, middle part

![Water Tribe emblem, filmed](art/watermarks/strips/water-tribe.png)

### Marauder’s Map footprints

`footprints` · wears 1 egg: “Marauder’s Map”

[<img src="art/watermarks/footprints.svg" width="150" alt="Marauder’s Map footprints">](art/watermarks/footprints.svg) [<img src="art/watermarks/footprints-dark.svg" width="150" alt="Marauder’s Map footprints, Space">](art/watermarks/footprints-dark.svg)

**What it is.** Footprints along a dotted path.

**What it does.** Hidden. Type “mischief” and the footprints walk in, one step at a time, with “I solemnly swear that I am up to no good”.

**Where.** **About**: Handbook, left margin, upper part

**Caption.** “I solemnly swear that I am up to no good”

![Marauder’s Map footprints, filmed](art/watermarks/strips/footprints.png)

### Bill Cipher

`bill` · wears 1 egg: “Bill Cipher”

[<img src="art/watermarks/bill.svg" width="150" alt="Bill Cipher">](art/watermarks/bill.svg) [<img src="art/watermarks/bill-dark.svg" width="150" alt="Bill Cipher, Space">](art/watermarks/bill-dark.svg)

**What it is.** The Gravity Falls triangle: top hat, bow tie, cane, one eye, in a soft glow.

**What it does.** Lives in the dark. Inside the Inspiration section the cursor is a torch; the lit doodles only show where the beam falls.

**Where.** **404 (page not found)**: right margin, upper part; **About**: Inspiration, left margin, upper part

![Bill Cipher, filmed](art/watermarks/strips/bill.png)

### Konami cue

`konami` · decoration

[<img src="art/watermarks/konami.svg" width="150" alt="Konami cue">](art/watermarks/konami.svg) [<img src="art/watermarks/konami-dark.svg" width="150" alt="Konami cue, Space">](art/watermarks/konami-dark.svg)

**What it is.** The ten Konami-code keycaps: ↑ ↑ ↓ ↓ ← → ← → B A.

**What it does.** Click: the caption lights up. Typing the code reveals the Game Boy beside it.

**Where.** **About**: Sports, left margin, upper part

**Caption.** “↑ ↑ ↓ ↓ ← → ← → B A”

### Question mark

`question` · decoration

[<img src="art/watermarks/question.svg" width="150" alt="Question mark">](art/watermarks/question.svg) [<img src="art/watermarks/question-dark.svg" width="150" alt="Question mark, Space">](art/watermarks/question-dark.svg)

**What it is.** A question mark with a sparkle.

**What it does.** Lives in the dark, like Bill: only the torch’s beam lights it.

**Where.** **404 (page not found)**: right margin, upper part · left margin, upper part; **About**: Inspiration, left margin, lower part · Inspiration, right margin, upper part

![Question mark, filmed](art/watermarks/strips/question.png)

---

## The cursors

Two doodles are not placed anywhere: they replace the pointer.

### The torch cursor

[<img src="art/watermarks/cursors/torch.svg" width="96" alt="The torch cursor">](art/watermarks/cursors/torch.svg)

**What it is.** A flashlight with a lens and a hint of beam, in place of the pointer.

**What it does.** Move across the Inspiration (blacklight) section on a desktop with a mouse: the cursor becomes a torch and lights the hidden doodles near it, whole, fading out over about 130 px.

### The magnifier cursor

[<img src="art/watermarks/cursors/lens.svg" width="96" alt="The magnifier cursor">](art/watermarks/cursors/lens.svg)

**What it is.** A magnifying glass, in place of the pointer.

**What it does.** Shown while the pointer is over the bug: hover and the cursor becomes a magnifier.

---

## The files

| Path | What |
|---|---|
| `art/watermarks/<id>.svg`, `<id>-dark.svg` | each doodle at rest, baked into one self-contained SVG (Nature ink, Space ink) |
| `art/watermarks/frames/<id>-<n>.png` | one frame per stage of the action, 2×, transparent |
| `art/watermarks/strips/<id>.png` | those frames side by side, named (what this page embeds) |
| `art/watermarks/cursors/` | the torch and the magnifier |
| `art/sheets/watermarks-<theme>.svg` | the contact sheets at the top of this page |
| `tools/watermarks.json` | the *what it is / what it does* notes above, by hand; the build fails if a doodle has none |
| `tools/watermarks.py` · `watermarks_dump.tsx` | film the doodles (`tools/build.sh watermarks`) |

Source: `app/components/watermarks/` (`marks.tsx` the drawings, `presets.ts` the placements, `eggInfo.ts` the checklist text, `WatermarkEngine.tsx` the behaviour, `LogoPuzzle.tsx` the jigsaw) and `app/styles/watermarks.css`.

---

> **A note on the cast.** Fan tribute, strictly non-commercial. The characters belong to their creators and studios; the drawings are my own, made from scratch.
