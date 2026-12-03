/**
 * The checklist behind the found-counter: for every egg, what to show while it is still unfound (a mask and a cryptic hint)
 * and once it has been found (its name and how it works). One entry per id in EGGS (presets.ts).
 */
import type { MarkId } from './marks'

export type EggInfo = { name: string; hint: string; how: string; icon: MarkId | 'torch' }

export const EGG_INFO: Record<string, EggInfo> = {
  stamp:      { icon: 'stamp',      name: 'Works on my machine', hint: 'Stamps come down on cards… and on things you copy.', how: 'Hover a project card, or copy some text: the stamp thumps.' },
  teapot:     { icon: 'teapot',     name: 'HTTP 418',            hint: 'Ask the Projects heading about its errors.', how: 'Hover the Projects heading: a teapot refuses to brew coffee.' },
  semicolon:  { icon: 'semicolon',  name: 'The haloed semicolon', hint: 'Something small hides beside the scrolling tech names.', how: 'Hover the tech marquee: a semicolon with a halo appears.' },
  duck:       { icon: 'duck',       name: 'Debug duck',          hint: 'A rubber friend in headphones is waiting to be told things.', how: 'Click the duck: nerd glasses go on.' },
  sticky:     { icon: 'sticky',     name: 'TODO: sleep',         hint: 'Three dots hide a to-do list. Hover to flip the page.', how: 'Hover the note: the text flips down like a desk calendar.' },
  cup:        { icon: 'cup',        name: 'Holy-Cow! Moo!',      hint: 'A cup with a caption and no drink. What is it missing?', how: 'Type “milk” anywhere on the page.' },
  pizza:      { icon: 'pizza',      name: 'Pizza and battery',   hint: 'The battery is flat. The slice knows what to do.', how: 'Click the pizza slice: the battery charges red, yellow, green.' },
  puzzle:     { icon: 'puzzle',     name: 'Logo jigsaw',         hint: 'Four loose pieces of a logo are lying in the margin.', how: 'Drag the four pieces together.' },
  feynman:    { icon: 'feynman',    name: 'Feynman diagram',     hint: 'The atom is bored. Give it a click.', how: 'Click the atom: a Feynman diagram draws itself.' },
  footprints: { icon: 'footprints', name: 'Marauder’s Map',      hint: 'An oath with no map under it. Say what you are up to, in one word.', how: 'Type “mischief”: the footprints walk in. Type “managed” to send them off again.' },
  walkman:    { icon: 'walkman',    name: 'Walkman',             hint: 'There is a play button, but not on the screen.', how: 'Type “play” (and “pause” or “stop” to stop).' },
  box:        { icon: 'box',        name: 'Schrödinger’s box',   hint: 'Is it alive in there? You have to look.', how: 'Hover to peek, click to snip the cat into view.' },
  catdead:    { icon: 'box',        name: 'The unlucky cat',     hint: 'Looking changes things. Look more than once.', how: 'Click the box again: this time the cat is dead.' },
  bill:       { icon: 'bill',       name: 'Bill Cipher',         hint: 'Something is watching from the dark. Bring a light.', how: 'Shine the flashlight over him.' },
  gameboy:    { icon: 'gameboy',    name: 'Game Boy',            hint: 'Those arrow keys look like a cheat code.', how: 'Type the Konami code.' },
  torch:      { icon: 'torch',      name: 'The flashlight',      hint: 'Some corners of the page are dark. Your cursor wants a job.', how: 'Move across the Inspiration section: the cursor becomes a torch.' },
  paw:        { icon: 'paw',        name: 'Appa’s paw print',    hint: 'One muddy print… where are the other five?', how: 'Click the print: Appa’s six feet appear.' },
  bug:        { icon: 'bug',        name: 'Bug hunt',            hint: 'Something is hiding in the margin. Look closely.', how: 'Hover to spot the bug (the cursor becomes a magnifier), click to catch it.' },
  coconut:    { icon: 'coconut',    name: 'Tender coconut',      hint: 'It comes with a straw. Sip it. More than once.', how: 'Click the coconut: it squirts.' },
  firenation:      { icon: 'firenation',      name: 'Fire Nation emblem',   hint: 'It has been cold. Light it up.', how: 'Click the emblem: it burns.' },
  earthkingdom:  { icon: 'earthkingdom',  name: 'Earth Kingdom emblem',  hint: 'A square in a circle in a square, solid as a rock. Give the ground a reason to move.', how: 'Click the emblem: the ground cracks and rocks rise like earthbending.' },
  airnomads:  { icon: 'airnomads',  name: 'Air Nomads emblem',   hint: 'A swirl that is never quite still. Give it a reason to spin.', how: 'Click the emblem: it spins and the wind blows round it.' },
  watertribe: { icon: 'watertribe', name: 'Water Tribe emblem', hint: 'The tide is out. Call it back.', how: 'Click the emblem: the waves flow, ripples spread and droplets leap.' },
  glider:     { icon: 'glider',     name: 'Aang’s glider',       hint: 'Give it a nudge and watch the sky.', how: 'Click the glider: it flies a figure-8.' },
  keyc:       { icon: 'keyc',       name: 'Ctrl+C',              hint: 'Copy that.', how: 'Click the key, or really copy something.' },
  keyv:       { icon: 'keyv',       name: 'Ctrl+V',              hint: 'Paste in progress.', how: 'Click the key, or really paste something.' },
}

/** how hard an egg is to stumble on (1 easy … 3 hard): the next hint goes to the easiest unfound egg first */
export const EGG_DIFFICULTY: Record<string, 1 | 2 | 3> = {
  stamp: 1, teapot: 1, semicolon: 1, duck: 1, sticky: 1, pizza: 1, feynman: 1, paw: 1, coconut: 1, firenation: 1, earthkingdom: 1, airnomads: 1, watertribe: 1, glider: 1, keyc: 1, keyv: 1, torch: 1, bug: 1,
  puzzle: 2, box: 2, bill: 2, cup: 2, footprints: 2, walkman: 2,
  catdead: 3, gameboy: 3,
}

/** one line of trivia per egg, shown on its row once it is found */
export const EGG_FACT: Record<string, string> = {
  stamp: 'Rubber stamps only became practical once vulcanised rubber arrived in the 19th century.',
  teapot: 'HTTP status 418, “I’m a teapot”, began as an April Fools’ joke (RFC 2324) in 1998.',
  semicolon: 'In Greek, the question mark looks exactly like a semicolon.',
  duck: 'Rubber duck debugging was popularised by the book The Pragmatic Programmer: explain your code aloud and the bug often shows itself.',
  sticky: 'Post-it notes began with a glue that was too weak: 3M’s Spencer Silver made it in 1968.',
  cup: 'India is the world’s largest producer of milk.',
  pizza: 'Pizza Margherita is said to be named after Queen Margherita of Savoy, around 1889.',
  puzzle: 'The first jigsaw puzzles were maps cut into pieces by the London mapmaker John Spilsbury in the 1760s.',
  feynman: 'Feynman diagrams, from the late 1940s, turn pages of quantum maths into little pictures.',
  footprints: 'On the Marauder’s Map, every person shows up as a pair of moving footprints.',
  walkman: 'Sony’s first Walkman, the TPS-L2, went on sale in July 1979.',
  box: 'Schrödinger proposed his cat thought experiment in 1935.',
  catdead: 'Schrödinger meant the cat as a critique: he found “alive and dead at once” absurd.',
  bill: 'Gravity Falls hid ciphers in its credits and episodes, and Bill Cipher is the show’s dream-demon villain.',
  gameboy: 'The Konami code first appeared in the 1986 home version of Gradius.',
  torch: 'Blacklights give off long-wave UV (roughly 365–395 nm), which makes some inks glow.',
  paw: 'Appa, the sky bison, has six legs.',
  bug: 'Engineers were calling faults “bugs” long before the famous moth found in a Harvard computer in 1947.',
  coconut: 'Tender coconuts are picked young, at around six to seven months, for the sweetest water.',
  firenation: 'The Fire Nation is the home of firebending in Avatar: The Last Airbender.',
  earthkingdom: 'The Earth Kingdom is the largest of the four nations in Avatar: The Last Airbender, and the home of earthbending.',
  airnomads: 'The Air Nomads lived in four mountain-top air temples; Aang is the last of them.',
  watertribe: 'The Water Tribe is split into a Northern and a Southern tribe, near the two poles.',
  glider: 'Aang’s glider doubles as his staff.',
  keyc: 'Cut, copy and paste were popularised by Larry Tesler at Xerox PARC.',
  keyv: 'Larry Tesler, who helped bring us paste, had a licence plate that read “NO MODES”.',
}