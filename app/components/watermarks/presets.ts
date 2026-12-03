/**
 * Where each watermark lives. One shared pool of doodles, scattered at irregular heights, sizes, tilts and distances from the frame
 * (f: 0 hugs the frame, 1 is out towards the page edge) rather than lined up in a column.
 * k = size multiplier, r = tilt (°). Marks with text sit on the LEFT, where the gutter is wider (the right one shares its edge with the
 * scroll rail). Hidden ones carry a trigger (see WmLayer); everything else is always visible on desktop (≥ 1440px).
 * No watermarks in the hero (CH00) or in any contact section.
 */
import type { WmItem } from './WmLayer'

/** Every hidden egg, by mark id. Each page's found-counter counts only the eggs that live on that page (EGGS_BY_PAGE, below); progress is saved per page in the visitor's browser. */
export const EGGS = [
  'stamp', 'teapot', 'semicolon', 'duck', 'sticky', 'cup', 'pizza', 'puzzle',
  'feynman', 'footprints', 'walkman', 'box', 'catdead', 'bill', 'gameboy', 'torch',
  'paw', 'bug', 'coconut', 'firenation', 'earthkingdom', 'airnomads', 'watertribe', 'glider', 'keyc', 'keyv',
] as const

/** hovering a project card thumps down the stamp level with it */
const CARD = { kind: 'hover', on: '.project-card', near: true } as const

/* ───────── Work (the home page): the huge Projects frame ───────── */
export const WORK_PROJECTS: WmItem[] = [
  { id: 'keycap', side: 'l', top: 83, k: 1.5, r: -6, f: 0.38, trigger: { kind: 'undo' }, label: 'Handle with care:\nno coming back.' },
  { id: 'telescope', side: 'l', top: 13, k: 0.97, r: 4, f: 0.51 },
  { id: 'stamp', side: 'l', top: 7, k: 1.32, r: 13, f: 0.6, trigger: CARD },
  { id: 'stamp', side: 'l', top: 18, k: 1.46, r: -19, f: 0.18, trigger: CARD },
  { id: 'firenation', side: 'l', top: 27, k: 1.01, r: 23, f: 0.81, trigger: { kind: 'burst', ms: 3600 } },
  { id: 'stamp', side: 'l', top: 77, k: 1.37, r: -13, f: 0.09, trigger: CARD },
  { id: 'teapot', side: 'l', top: 2, k: 1.34, r: -16, f: 0.74, trigger: { kind: 'hover', on: '.projects-section h2', keep: true } },
  { id: 'puzzle', side: 'l', top: 52, k: 1.7, f: 0.1 },
  { id: 'duck', side: 'l', top: 66, k: 1.14, r: 7, f: 0.6, trigger: { kind: 'click' } },
  { id: 'cup', side: 'l', top: 71, k: 1.44, r: 6, f: 0.02, trigger: { kind: 'word', word: 'milk' }, label: 'Say “silk”\nthree times.\nWhat do\ncows drink?' },
  { id: 'semicolon', side: 'r', top: 2, k: 1.16, r: 12, f: 0.4, trigger: { kind: 'hover', on: '.marquee', keep: true } },
  { id: 'sticky', side: 'l', top: 91, k: 1.38, r: 9, f: 0.17, trigger: { kind: 'self' } },
  { id: 'bug', side: 'r', top: 9, k: 0.84, r: 16, f: 0.53, trigger: { kind: 'bug' }, label: 'Found a bug!\nIt’s a feature.' },
  { id: 'crt', side: 'r', top: 21, k: 0.92, r: 11, f: 0.56 },
  { id: 'watertribe', side: 'r', top: 27, k: 1.0, r: -6, f: 0.2, trigger: { kind: 'burst', ms: 3000 } },
  { id: 'glider', side: 'r', top: 33, k: 1.1, r: 0, f: 0.9, trigger: { kind: 'burst', ms: 5200, lock: true } },
  { id: 'pizza', side: 'r', top: 59, k: 0.93, r: 17, f: 0.02, trigger: { kind: 'charge' } },
  { id: 'rubik', side: 'r', top: 66, k: 0.87, r: 18, f: 0.35 },
  { id: 'coconut', side: 'r', top: 75, k: 0.94, r: 19, f: 0.41, trigger: { kind: 'burst', ms: 1900 } },
  { id: 'tent', side: 'r', top: 84, k: 0.85, r: -23, f: 0.35 },
  { id: 'leaf', side: 'r', top: 91, k: 1.08, r: -6, f: 0.68 },
  { id: 'keyc', side: 'l', top: 34, k: 1.25, r: -9, f: 0.3, trigger: { kind: 'burst', ms: 2800 } },
  { id: 'keyv', side: 'r', top: 44, k: 1.1, r: 12, f: 0.15, trigger: { kind: 'burst', ms: 2800 } },
  { id: 'earthkingdom', side: 'r', top: 51, k: 1.0, r: -8, f: 0.78, trigger: { kind: 'burst', ms: 4200 } },
  { id: 'airnomads', side: 'l', top: 43, k: 1.0, r: 7, f: 0.7, trigger: { kind: 'burst', ms: 3400 } },
]

/* ───────── About ───────── */

/** The Handbook frame (the tall one) */
export const ABOUT_HANDBOOK: WmItem[] = [
  { id: 'crt', side: 'l', top: 3, k: 1.15, r: -12, f: 0.86 },
  { id: 'footprints', side: 'l', top: 11, k: 1.0, r: -6, f: 0.22, trigger: { kind: 'word', word: 'mischief', off: 'managed' }, label: 'I solemnly swear\nthat I am up\nto no good' },
  { id: 'rubik', side: 'l', top: 24, k: 1.05, r: -20, f: 0.88 },
  { id: 'letter', side: 'l', top: 32, k: 0.99, r: 12, f: 0.1 },
  { id: 'atom', side: 'l', top: 55, k: 1.07, r: -12, f: 0.52, trigger: { kind: 'tap' } },
  { id: 'stamp', side: 'l', top: 63, k: 1.3, r: -5, f: 0.94, trigger: { kind: 'hover', on: '.about-card', near: true } },
  { id: 'feynman', side: 'l', top: 71, k: 0.95, r: 5, f: 0.62, trigger: { kind: 'chain', from: '.wm-atom' } },
  { id: 'coconut', side: 'l', top: 81, k: 0.99, r: -24, f: 0.33, trigger: { kind: 'burst', ms: 1900 } },
  { id: 'bug', side: 'l', top: 90, k: 0.87, r: -22, f: 0.08, trigger: { kind: 'bug' }, label: 'Found a bug!\nIt’s a feature.' },
  { id: 'paw', side: 'r', top: 21, k: 1.1, r: -6, f: 0.6, trigger: { kind: 'click' }, label: '6 legs, 0 Appa.\nOne muddy print\nin Ba Sing Se.\nFind him, gang!' },
  { id: 'screwdriver', side: 'r', top: 3, k: 1.0, r: 22, f: 0.72 },
  { id: 'walkman', side: 'r', top: 43, k: 1.2, r: -8, f: 0.3, trigger: { kind: 'word', word: 'play', off: 'pause,stop' }, shown: true, label: 'Triangle button,\nspin the tape.', labelOn: 'Twin lines or square,\nfreeze the track.' },
  { id: 'box', side: 'r', top: 78, k: 0.87, r: -10, f: 0.05, trigger: { kind: 'cat' }, label: 'Alive? Dead?\nClick to look.' },
  { id: 'notebook', side: 'r', top: 90, k: 1.0, r: 10, f: 0.06 },
  { id: 'keyv', side: 'l', top: 40, k: 1.2, r: -12, f: 0.45, trigger: { kind: 'burst', ms: 2800 } },
  { id: 'keyc', side: 'r', top: 55, k: 1.1, r: 8, f: 0.5, trigger: { kind: 'burst', ms: 2800 } },
  { id: 'airnomads', side: 'r', top: 66, k: 1.05, r: -7, f: 0.65, trigger: { kind: 'burst', ms: 3400 } },
]

/** Building Under Pressure (hackathons): fuel, deadlines, a glider */
export const ABOUT_PRESSURE: WmItem[] = [
  { id: 'sticky', side: 'l', top: 10, k: 1.5, r: -21, f: 0.4, trigger: { kind: 'self' } },
  { id: 'cup', side: 'l', top: 56, k: 1.5, r: 8, f: 0.78, trigger: { kind: 'word', word: 'milk' }, label: 'Say “silk”\nthree times.\nWhat do\ncows drink?' },
  { id: 'earthkingdom', side: 'l', top: 86, k: 1.05, r: -6, f: 0.4, trigger: { kind: 'burst', ms: 4200 } },
  { id: 'pizza', side: 'r', top: 26, k: 1.15, r: 18, f: 0.93, trigger: { kind: 'charge' } },
  { id: 'watertribe', side: 'r', top: 47, k: 1.0, r: 5, f: 0.5, trigger: { kind: 'burst', ms: 3000 } },
  { id: 'glider', side: 'r', top: 69, k: 1.1, r: 0, f: 0.9, trigger: { kind: 'burst', ms: 5200, lock: true } },
]

/** Inspiration frame = the blacklight zone: only the torch cursor reveals the lit ones */
export const ABOUT_INSPIRATION: WmItem[] = [
  { id: 'bill', side: 'l', top: 31, k: 1.15, r: -21, f: 0.85, trigger: { kind: 'lit' } },
  { id: 'question', side: 'l', top: 76, k: 1.16, r: -17, f: 0.41, trigger: { kind: 'lit' } },
  { id: 'question', side: 'r', top: 23, k: 1.11, r: -19, f: 0.92, trigger: { kind: 'lit' } },
  { id: 'telescope', side: 'r', top: 67, k: 0.81, r: 10, f: 0.65 },
]

/** The sports strip, the last frame before contact: the Konami cue, and the Game Boy it reveals right beside it */
export const ABOUT_SPORTS: WmItem[] = [
  { id: 'konami', side: 'l', top: 10, k: 1.4, r: 0, f: 0.15, trigger: { kind: 'click' }, label: '↑ ↑ ↓ ↓ ← →\n← → B A' },
  { id: 'gameboy', side: 'l', top: 38, k: 1.15, r: 8, f: 0.6, trigger: { kind: 'konami' } },
  { id: 'keycap', side: 'l', top: 72, k: 1.28, r: 4, f: 0.35, trigger: { kind: 'undo' }, label: 'Handle with care:\nno coming back.' },
  { id: 'firenation', side: 'r', top: 8, k: 1.07, r: 4, f: 0.1, trigger: { kind: 'burst', ms: 3600 } },
  { id: 'tent', side: 'r', top: 62, k: 1.15, r: 22, f: 0.7 },
]

/* ───────── 404: the lost-and-found pile, scattered in the side margins, clear of the centred art and text, and kept above ~70% so it stays off the ground band at the bottom ───────── */
export const NOT_FOUND: WmItem[] = [
  // left margin
  { id: 'puzzle',    side: 'l', x: 4,  top: 6, k: 1.7 },
  { id: 'telescope', side: 'l', x: 20, top: 15, k: 1.0, r: -5 },
  { id: 'paw',       side: 'l', x: 14, top: 42, k: 1.1, r: -6, trigger: { kind: 'click' }, label: '6 legs, 0 Appa.\nOne muddy print\nin Ba Sing Se.\nFind him, gang!' },
  { id: 'box',       side: 'l', x: 6,  top: 51, k: 0.95, r: -12, trigger: { kind: 'cat' }, label: 'Alive? Dead?\nClick to look.' },
  { id: 'stamp',     side: 'l', x: 11, top: 59, k: 1.3, r: -19 },
  { id: 'crt',       side: 'l', x: 4,  top: 67, k: 1.0, r: -7 },
  // right margin
  { id: 'bill',      side: 'r', x: 3,  top: 7, k: 1.5, r: 6, trigger: { kind: 'lit' } },
  { id: 'sticky',    side: 'r', x: 12, top: 19, k: 1.29, r: 10, trigger: { kind: 'self' } },
  { id: 'teapot',    side: 'r', x: 11, top: 31, k: 1.3, r: -10 },                              // in the open stretch of the right margin, away from the ground band (Nature's mountain, Space's launch pad)
  { id: 'semicolon', side: 'r', x: 6,  top: 44, k: 0.9, r: -22 },
  { id: 'question',  side: 'l', x: 22, top: 30, k: 1.3, r: 11, trigger: { kind: 'lit' } },
  { id: 'bug',       side: 'r', x: 4,  top: 55, k: 0.98, r: -19, trigger: { kind: 'bug' }, label: 'Found a bug!\nIt’s a feature.' },
  { id: 'question',  side: 'r', x: 12, top: 67, k: 1.4, r: -13, trigger: { kind: 'lit' } },     // well clear of the bug, so the torch and the magnifier never overlap
]

/* ───────── which eggs live on which page (what each page's found-counter counts) ───────── */
export type WmPage = 'work' | 'about' | '404'

const EGG_TRIGGERS = new Set(['hover', 'word', 'chain', 'konami', 'lit', 'click', 'charge', 'self', 'burst', 'bug', 'cat'])

/** the eggs among these items: a placed mark counts if it reacts to something (a plain, always-visible doodle does not), in the canonical EGGS order */
function eggsOn(opts: { noTorch?: boolean }, ...lists: WmItem[][]): string[] {
  const items = lists.flat()
  const ids = new Set<string>()
  items.forEach(it => {
    if (it.id === 'puzzle') ids.add('puzzle')
    else if (it.trigger && EGG_TRIGGERS.has(it.trigger.kind)) ids.add(it.id)
    if (it.trigger?.kind === 'cat') ids.add('catdead')   // the box holds two eggs: the living cat and the dead one
  })
  if (items.some(it => it.trigger?.kind === 'lit') && !opts.noTorch) ids.add('torch')   // the flashlight cursor is itself an egg wherever there is a blacklight zone (not on the 404 page: there it is just a tool)
  return EGGS.filter(e => ids.has(e))
}

export const EGGS_BY_PAGE: Record<WmPage, string[]> = {
  work: eggsOn({}, WORK_PROJECTS),
  about: eggsOn({}, ABOUT_HANDBOOK, ABOUT_PRESSURE, ABOUT_INSPIRATION, ABOUT_SPORTS),
  '404': eggsOn({ noTorch: true }, NOT_FOUND),
}

/* ───────── where each egg sits, per page (used by the second hint level; built from the placements above, so it can never go out of date) ───────── */
const SECTIONS: Record<WmPage, Array<[string, WmItem[]]>> = {
  work: [['Projects', WORK_PROJECTS]],
  about: [['Handbook', ABOUT_HANDBOOK], ['Building Under Pressure', ABOUT_PRESSURE], ['Inspiration', ABOUT_INSPIRATION], ['Sports', ABOUT_SPORTS]],
  '404': [['this page', NOT_FOUND]],
}
const REACTS: Record<string, string> = {
  hover: 'reacts to your pointer', word: 'reacts to typing', konami: 'reacts to a key sequence', lit: 'only shows in torch light',
  bug: 'hover, then click', cat: 'hover, then click', click: 'reacts to a click', chain: 'reacts to a click', charge: 'reacts to a click',
  burst: 'reacts to a click', self: 'reacts to your pointer',
}
const THIRD = (top: number) => (top < 34 ? 'upper' : top < 67 ? 'middle' : 'lower')

function whereMap(page: WmPage): Record<string, string> {
  const out: Record<string, string> = {}
  const place = (id: string, markId: string) => {
    for (const [label, list] of SECTIONS[page]) {
      const it = list.find(i => i.id === markId)
      if (!it) continue
      const spot = `${it.side === 'l' ? 'left' : 'right'} margin, ${THIRD(it.top)} part`
      const react = it.trigger && REACTS[it.trigger.kind] ? ` (${REACTS[it.trigger.kind]})` : ''
      out[id] = label === 'this page' ? `${spot} of the page${react}` : `${label}, ${spot}${react}`
      return
    }
  }
  EGGS_BY_PAGE[page].forEach(id => {
    if (id === 'torch') out[id] = 'the Inspiration section, the dark one'
    else place(id, id === 'catdead' ? 'box' : id)
  })
  return out
}
export const EGG_WHERE: Record<WmPage, Record<string, string>> = { work: whereMap('work'), about: whereMap('about'), '404': whereMap('404') }

export const ALL_PAGES: readonly WmPage[] = ['work', 'about', '404']

/** the eggs a visitor can actually reach: the pointer-only ones (hover, torch light) need a fine pointer, and the stamp also thumps on a copy */
export function eggsFor(page: WmPage, fine: boolean): readonly string[] {
  if (fine) return EGGS_BY_PAGE[page]
  const pointerOnly = new Set<string>()
  SECTIONS[page].forEach(([, list]) => list.forEach(it => { if (it.trigger && (it.trigger.kind === 'hover' || it.trigger.kind === 'lit')) pointerOnly.add(it.id) }))
  return EGGS_BY_PAGE[page].filter(id => id !== 'torch' && (id === 'stamp' || !pointerOnly.has(id)))
}