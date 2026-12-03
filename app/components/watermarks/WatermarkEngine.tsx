'use client'
/**
 * Wires up the interactive watermarks (everything marked data-wm), the found-counter, and the torch cursor.
 *
 *   hover   → .is-on while the pointer is over anything matching data-wm-on (data-wm-near: only marks level with that element; data-wm-keep: it stays
 *             revealed once shown instead of hiding again, and comes back on its own on the next visit once found)
 *   word    → type the word anywhere (not in a field): .is-on (an optional off-word, e.g. "pause", clears it)
 *   PERSISTENCE: every doodle that hides until a trigger (word, konami, click, chain, kept hover) is revealed again by itself on arrival once its egg is found, and again when
 *   another tab finds it; an undo or a reset hides them.
 *   chain   → click a visible doodle (data-wm-from) and the hidden one toggles
 *   click   → clicking the mark itself toggles .is-on (the duck's glasses)
 *   charge  → clicking the pizza slice runs the battery once (.is-charging)
 *   burst   → every click restarts a one-off animation (.is-burst for data-wm-ms): coconut squirt, Fire Nation emblem fire, glider flight, the cat in the box,
 *             and the Ctrl+C / Ctrl+V keys (which also fire on a real copy / paste) with their "works on my machine" stamp
 *   bug     → hover shows the hidden bug and swaps the cursor for a magnifier; click catches it (.is-caught) and a new quip appears under it
 *   self    → the mark reacts to its own hover (CSS); here it only counts as found
 *   lit     → inside [data-wm-zone="black"] the torch lights a mark WHOLE: full strength while the beam is on it, fading out over ~130px (--lit)
 *   konami  → ↑ ↑ ↓ ↓ ← → ← → B A reveals the Game Boy beside the Konami cue, and it stays
 *   Ctrl+C  → the "works on my machine" stamps thump (everywhere on the page)
 *   Ctrl+Z  → undoes it all: every revealed doodle hides again (the logo puzzle scatters) AND this page's found-count goes back to 0.
 *             Clicking the Ctrl+Z keycap doodle does the same (kind 'undo').
 *   Ctrl+Shift+Z → redo: brings back what the last undo hid (revealed doodles, the solved puzzle) and the found-count, until something new is found.
 *   cat     → the box: hover peeks the cat; a click snips it into view (alive, then dead, then alive…); click again, or wait ~3s, and it hides
 *
 * The found-counter (bottom left) counts the eggs a visitor has uncovered ON THIS PAGE (EGGS_BY_PAGE in presets.ts), saved per page in their browser.
 * Click it for the checklist: every egg on the page, masked with a cryptic hint until found (then its name and how it works), and a "next hint".
 * LEVELS: every egg is worth points by how hard it is to stumble on (10 / 20 / 30 XP, EGG_DIFFICULTY), counted across the whole site; the share of all the points
 * earned sets a level (six ranks, named for the Nature and the Space theme), shown in the counter ("Lv 3"), in the panel (a bar to the next level) and in a toast on every level-up.
 * SHARE: "Share my result" opens a small menu: the device's own share sheet (with an image card when it can take files), copy the text, post on X, LinkedIn, WhatsApp,
 * or save a 1200×630 image card of the level and the count.
 * Laptop and desktop only: nothing is attached below 1280px (it starts and stops as the window crosses that width), and
 * pointer-driven triggers need a fine pointer. All motion is CSS, so reduced-motion is handled in the stylesheet.
 */
import { useEffect } from 'react'
import { LensArt, TorchArt } from './marks'
import { WmSvg } from './WmLayer'
import { EGGS_BY_PAGE, EGG_WHERE, ALL_PAGES, eggsFor, type WmPage } from './presets'
import { EGG_INFO, EGG_DIFFICULTY, EGG_FACT } from './eggInfo'

const DESKTOP = '(min-width: 1280px)'
const FINE = '(hover: hover) and (pointer: fine)'
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const STORE = 'wm-found'          // + '-' + page
const CHARGE_MS = 4400
const QUIPS = [
  'Found a bug!\nIt’s a feature.',
  'Caught one.\nWorks on my\nmachine, though.',
  'Bug squashed.\n3 more spawned.',
  'Fixed in prod.\nDon’t ask how.',
  'Not a bug,\na surprise!',
  'git blame says:\nnot me.',
]
// the box: what the cat says when you peek, and after each snip (alive / dead)
const PEEK = 'Alive? Dead?\nClick to look.'
const ALIVE = ['Alive!\n(probably)', 'Meow. Not dead.\nCheck again?', 'Alive. Observer\neffect: pending.', 'Purr-fectly fine.']
const DEAD = ['Dead.\nYou looked.', 'Oops. The\nobserver effect.', 'RIP. Schrödinger\nsends regards.', 'Dead. Again?\nBlame physics.']
const CAT_MS = 3200

/** points an egg is worth, by how hard it is to find (EGG_DIFFICULTY: 1 easy … 3 hard) */
const XP_BY_DIFF: Record<number, number> = { 1: 10, 2: 20, 3: 30 }
/** the ranks: a level is reached once `at` (the share of all the points on the site) has been earned; named for the Nature (Avatar) and the Space theme */
const LEVELS = [
  { at: 0, nature: 'Wanderer', space: 'Cadet' },
  { at: 0.1, nature: 'Scout', space: 'Pilot' },
  { at: 0.3, nature: 'Tracker', space: 'Navigator' },
  { at: 0.5, nature: 'Pathfinder', space: 'Commander' },
  { at: 0.75, nature: 'Trailblazer', space: 'Admiral' },
  { at: 1, nature: 'The Avatar', space: 'Galactic Legend' },
] as const

const SEEN = 'wm-seen'          // set once the first-visit nudge has been shown
/** one page's saved finds, as saved (no legacy seed) */
const readFound = (page: WmPage): string[] => {
  try { const v = JSON.parse(localStorage.getItem(`${STORE}-${page}`) || 'null'); return Array.isArray(v) ? (v as string[]) : [] } catch { return [] }
}
/** this page's saved finds (an older, site-wide save is used once to seed a page that has none yet) */
const loadFound = (page: WmPage, eggs: readonly string[]): Set<string> => {
  const read = (k: string) => { try { return JSON.parse(localStorage.getItem(k) || 'null') as string[] | null } catch { return null } }
  const mine = read(`${STORE}-${page}`) ?? read(STORE) ?? []
  return new Set<string>(mine.filter(id => eggs.includes(id)))
}
/** how far each egg's hint has been opened (0 riddle, 1 where it is, 2 exactly what to do); saved per page */
const HSTORE = 'wm-hints'
const loadHints = (page: WmPage): Record<string, number> => {
  try { const v = JSON.parse(localStorage.getItem(`${HSTORE}-${page}`) || 'null'); return v && typeof v === 'object' ? v as Record<string, number> : {} } catch { return {} }
}
const saveHints = (page: WmPage, h: Record<string, number>) => { try { localStorage.setItem(`${HSTORE}-${page}`, JSON.stringify(h)) } catch { /* private mode */ } }
const saveFound = (page: WmPage, s: Set<string>) => { try { localStorage.setItem(`${STORE}-${page}`, JSON.stringify(Array.from(s))) } catch { /* private mode: the count just won't persist */ } }
const typing = (t: EventTarget | null) =>
    t instanceof HTMLElement && (t.isContentEditable || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')

/** what an undo took away, so Ctrl+Shift+Z can put it back */
type Snap = { found: string[]; marks: Array<{ m: HTMLElement; cls: string[]; cap?: string }> }
/** classes that mean "revealed" and are kept across undo/redo (hover reveals follow the pointer, and the cat / copy states time out, so they are not) */
const KEEP = ['is-on', 'is-caught']

function start(page: WmPage): () => void {
  const fine = window.matchMedia(FINE).matches
  const root = document.documentElement
  const marks = Array.from(document.querySelectorAll<HTMLElement>('[data-wm]'))
  const of = (kind: string) => marks.filter(m => m.dataset.wm === kind)
  const undo: Array<() => void> = []
  const on = <K extends keyof WindowEventMap>(t: Window, type: K, fn: (e: WindowEventMap[K]) => void) => {
    t.addEventListener(type, fn)
    undo.push(() => t.removeEventListener(type, fn))
  }

  // ── found-counter ──
  // the eggs this device can reach (pointer-only ones are left out without a fine pointer)
  const eggs: readonly string[] = eggsFor(page, fine)
  let buf = ''           // typed-word buffer and Konami progress: an undo clears both
  let kk = 0
  let redoSnap: Snap | null = null
  let copyGuard = false  // set while the share button copies, so that copy does not count as the Ctrl+C egg
  let closePanel = () => {}
  const found = loadFound(page, eggs)
  const counter = document.querySelector<HTMLElement>('[data-wm-count]')
  const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-egg-row]'))
  const bar = document.querySelector<HTMLElement>('[data-wm-bar]')
  const q = <T extends HTMLElement>(sel: string) => document.querySelector<T>(sel)
  const track = q('[data-wm-track]')
  const frac = q('[data-wm-frac]')
  const nextHint = q('[data-wm-next]')
  const nudge = q<HTMLButtonElement>('[data-wm-nudge]')
  const hintsLine = q('[data-wm-hints]')
  const siteLine = q('[data-wm-site]')
  const mileLine = q('[data-wm-mile]')
  const emptyLine = q('[data-wm-empty]')
  const lvTag = q('[data-wm-lv]')
  const lvName = q('[data-wm-lv-name]')
  const lvXp = q('[data-wm-lv-xp]')
  const lvBar = q('[data-wm-lv-bar]')
  const lvTrack = q('[data-wm-lv-track]')
  const lvPips = Array.from(document.querySelectorAll<HTMLElement>('[data-wm-lv-pip]'))
  const shareBtn = q<HTMLButtonElement>('[data-wm-share]')
  const shareMenu = q('[data-wm-share-menu]')
  const redoBox = q('[data-wm-redo]')
  const redoTxt = q('[data-wm-redo-txt]')
  const panelEl = q('[data-wm-panel]')
  const toast = q('[data-wm-toast]')
  const toastT = q('[data-wm-toast-t]')
  const toastS = q('[data-wm-toast-s]')
  const live = q('[data-wm-live]')
  const filterBtns = Array.from(document.querySelectorAll<HTMLElement>('[data-wm-filter]'))
  const where = EGG_WHERE[page]
  const hintLv = loadHints(page)
  const MAXLV = 3        // 0 riddle · 1 where · 2 exactly what to do · 3 the doodle is pointed out on the page
  const lvOf = (id: string) => Math.min(MAXLV, hintLv[id] ?? 0)
  const hintsUsed = () => eggs.reduce((n, id) => n + lvOf(id), 0)
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let filter: 'all' | 'unfound' | 'found' = 'all'

  /** finds, hints and what is left across all three pages (the other pages come from what their visits saved) */
  const eggXp = (id: string) => XP_BY_DIFF[EGG_DIFFICULTY[id] ?? 2] ?? 20
  const siteStats = () => {
    let f = 0, t = 0, h = 0, xp = 0, mx = 0
    ALL_PAGES.forEach(p => {
      const list = eggsFor(p, fine)
      const got: Set<string> = p === page ? found : new Set(readFound(p))
      const hv = p === page ? hintLv : loadHints(p)
      t += list.length
      f += list.filter(id => got.has(id)).length
      h += list.reduce((n, id) => n + Math.min(MAXLV, hv[id] ?? 0), 0)
      list.forEach(id => { mx += eggXp(id); if (got.has(id)) xp += eggXp(id) })
    })
    return { f, t, h, xp, mx }
  }
  const spaceTheme = () => root.getAttribute('data-theme') === 'dark'
  const rankName = (i: number) => (spaceTheme() ? LEVELS[i].space : LEVELS[i].nature)
  /** where the visitor stands: level (1–6), its name, the points earned so far, the points at which this level began and the next one begins */
  const levelInfo = () => {
    const s = siteStats()
    const need = LEVELS.map(l => Math.round(s.mx * l.at))
    let i = 0
    if (s.mx > 0) need.forEach((n, k) => { if (s.xp >= n) i = k })
    const top = i >= LEVELS.length - 1
    return { n: i + 1, of: LEVELS.length, name: rankName(i), xp: s.xp, mx: s.mx, from: need[i], to: top ? need[i] : need[i + 1], next: top ? '' : rankName(i + 1), top }
  }
  const siteComplete = () => { const s = siteStats(); return s.t > 0 && s.f >= s.t }

  /** the egg the next hint is about: one you are already digging into, else the easiest unfound one, preferring what is on screen now (the cat's second life waits for the first) */
  const pickNext = (): string | undefined => {
    const dist = (id: string) => {
      const m = marks.find(x => x.dataset.wmEgg === id)
      if (!m) return Infinity
      const r = m.getBoundingClientRect()
      return Math.abs(r.top + r.height / 2 - window.innerHeight / 2)
    }
    const key = (id: string) => [id === 'catdead' && !found.has('box') ? 1 : 0, lvOf(id) > 0 ? 0 : 1, dist(id) < window.innerHeight / 2 ? 0 : 1, EGG_DIFFICULTY[id] ?? 2, dist(id)]
    const open = eggs.filter(id => !found.has(id)).map(id => ({ id, k: key(id) }))
    open.sort((x, y) => { for (let i = 0; i < x.k.length; i++) if (x.k[i] !== y.k[i]) return x.k[i] - y.k[i]; return 0 })
    return open[0]?.id
  }
  const mileText = () => {
    const total = eggs.length
    if (!total) return ''
    const left = total - found.size
    if (left <= 0) return `Every doodle on this page found${hintsUsed() ? `, with ${plural(hintsUsed(), 'hint')}` : ', with no hints at all'}.`
    const r = found.size / total
    if (r >= 0.9) return `Almost there: only ${left} left.`
    if (r >= 0.5) return `Halfway there: ${left} to go.`
    return ''
  }

  // ── toasts: finds that land close together merge into one; everything else queues (a find is never pushed out by an undo or a nudge) ──
  type Toast = { title: string; sub: string; ms: number; names?: string[] }
  const toastQueue: Toast[] = []
  let showing: Toast | null = null
  let shownAt = 0
  let toastTimer: number | undefined
  let nextTimer: number | undefined
  const toastTitle = (t: Toast) => (t.names ? (t.names.length === 1 ? `Found: ${t.names[0]}` : `Found ${t.names.length}: ${t.names.join(', ')}`) : t.title)
  const paintToast = (t: Toast) => { if (toastT) toastT.textContent = toastTitle(t); if (toastS) toastS.textContent = t.sub }
  const display = (t: Toast) => {
    showing = t
    shownAt = performance.now()
    paintToast(t)
    toast?.classList.add('is-on')
    window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(advance, Math.max(1500, t.ms))
  }
  function advance() {
    toast?.classList.remove('is-on')
    showing = null
    window.clearTimeout(nextTimer)
    nextTimer = window.setTimeout(() => { const n = toastQueue.shift(); if (n) display(n) }, 240)
  }
  const pushToast = (t: Toast, soft = false) => {
    if (!toast) return
    if (soft && (showing || toastQueue.length)) return          // a nudge never waits behind, or cuts in front of, anything
    if (t.names) {
      const pending = toastQueue.find(x => x.names)
      if (pending && pending.names) { pending.names.push(...t.names); pending.sub = t.sub; pending.ms = Math.max(pending.ms, t.ms); return }
      const cur = showing
      if (cur && cur.names && performance.now() - shownAt < 800) {
        cur.names.push(...t.names)
        cur.sub = t.sub
        paintToast(cur)
        window.clearTimeout(toastTimer)
        toastTimer = window.setTimeout(advance, Math.max(1500, t.ms))
        return
      }
    }
    if (!showing) { display(t); return }
    if (t.names) { const i = toastQueue.findIndex(x => !x.names); if (i < 0) toastQueue.push(t); else toastQueue.splice(i, 0, t) }
    else if (toastQueue.length < 3) toastQueue.push(t)
  }
  const showToast = (title: string, sub = '', ms = 3400, soft = false) => pushToast({ title, sub, ms }, soft)
  const pulse = () => {
    if (!counter) return
    counter.classList.remove('is-pulse')
    void counter.offsetWidth
    counter.classList.add('is-pulse')
  }

  const paint = (doPulse: boolean) => {
    if (!counter) return
    const ae = document.activeElement as HTMLElement | null
    const total = eggs.length
    const n = counter.querySelector('.wm-count-n')
    if (n) n.textContent = String(found.size)
    const t = counter.querySelector('.wm-count-t')
    if (t) t.textContent = String(total)
    // the count, the fraction in the panel, the bar and its aria values all come from this one place, in one go, so they can never disagree
    if (frac) frac.textContent = `${found.size}/${total}`
    if (track) {
      track.setAttribute('aria-valuemax', String(total))
      track.setAttribute('aria-valuenow', String(found.size))
      track.setAttribute('aria-valuetext', `${found.size} of ${total} found`)
    }
    if (bar) bar.style.width = `${total ? (found.size / total) * 100 : 0}%`
    if (doPulse && live) live.textContent = `${found.size} of ${total} doodles found`
    counter.classList.toggle('is-complete', total > 0 && found.size >= total)
    const upcoming = pickNext()
    rows.forEach(r => {
      const id = r.dataset.eggRow
      const isFound = !!id && found.has(id)
      r.hidden = !id || !eggs.includes(id)
      r.classList.toggle('is-found', isFound)
      r.classList.toggle('is-next', id === upcoming)
      r.dataset.lv = String(id ? lvOf(id) : 0)
      const b = r.querySelector<HTMLButtonElement>('[data-egg-btn]')
      if (b) b.disabled = isFound
      const act = r.querySelector('[data-egg-act]')
      const lv = id ? lvOf(id) : 0
      if (act) act.textContent = isFound ? 'Found.' : lv >= 3 ? 'Press to point it out again.' : lv >= 2 ? 'Press to point it out on the page.' : 'Press for a hint.'
    })
    if (panelEl) panelEl.dataset.filter = filter
    filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.wmFilter === filter)))
    if (emptyLine) {
      const visible = rows.filter(r => !r.hidden && (filter === 'all' || (filter === 'found') === r.classList.contains('is-found'))).length
      emptyLine.textContent = visible ? '' : filter === 'found' ? 'Nothing found yet.' : 'Nothing left unfound.'
    }
    if (nextHint) {
      if (!upcoming) nextHint.textContent = 'All found. Nothing left to hint at.'
      else {
        const lv = lvOf(upcoming)
        nextHint.textContent = lv === 0 ? `Next hint: ${EGG_INFO[upcoming]?.hint ?? ''}` : lv === 1 ? `Look here: ${where[upcoming] ?? ''}.` : lv === 2 ? `Do this: ${EGG_INFO[upcoming]?.how ?? ''}` : `Do this: ${EGG_INFO[upcoming]?.how ?? ''} (it is pointed out on the page)`
      }
    }
    if (nudge) {
      const lv = upcoming ? lvOf(upcoming) : 0
      nudge.hidden = !upcoming
      nudge.textContent = lv === 0 ? 'Where is it?' : lv === 1 ? 'Show me how' : lv === 2 ? 'Point it out' : 'Point it out again'
    }
    {
      const lv = levelInfo()
      if (lvTag) lvTag.textContent = `Lv ${lv.n}`
      if (lvName) lvName.textContent = `Level ${lv.n} · ${lv.name}`
      if (lvXp) lvXp.textContent = lv.top ? `${lv.xp} XP · top level` : `${lv.xp} XP · ${lv.to - lv.xp} to ${lv.next}`
      const pct = lv.top ? 100 : lv.to > lv.from ? ((lv.xp - lv.from) / (lv.to - lv.from)) * 100 : 0
      if (lvBar) lvBar.style.width = `${pct}%`
      if (lvTrack) { lvTrack.setAttribute('aria-valuenow', String(Math.round(pct))); lvTrack.setAttribute('aria-valuetext', `Level ${lv.n}, ${lv.name}: ${lv.xp} XP`) }
      lvPips.forEach((pip, k) => { pip.classList.toggle('is-on', k < lv.n); pip.title = `Level ${k + 1}: ${rankName(k)}` })
    }
    if (hintsLine) hintsLine.textContent = hintsUsed() ? `Hints used on this page: ${hintsUsed()}` : 'No hints used on this page yet.'
    if (siteLine) { const s = siteStats(); siteLine.textContent = `Whole site: ${s.f}/${s.t} found` }
    if (mileLine) mileLine.textContent = mileText()
    if (redoBox) {
      redoBox.hidden = !redoSnap
      if (redoTxt && redoSnap) redoTxt.textContent = `Undone: ${redoSnap.found.length} found${redoSnap.marks.length ? ' and the revealed doodles' : ''} can come back (Ctrl+Shift+Z).`
    }
    if (doPulse) pulse()
    // a control that hides or disables itself while it has focus must not drop the keyboard to the top of the page
    if (ae && panelEl && panelEl.contains(ae) && ((ae as HTMLButtonElement).disabled || ae.closest('[hidden]'))) panelEl.focus()
  }

  // ── confetti ──
  let confettiEl: HTMLElement | null = null
  let confettiTimer: number | undefined
  const layer = () => {
    confettiEl?.remove()
    const box = document.createElement('div')
    box.setAttribute('aria-hidden', 'true')
    box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden'
    document.body.appendChild(box)
    confettiEl = box
    window.clearTimeout(confettiTimer)
    return box
  }
  const COLORS = ['#f4b942', '#e8683f', '#7fd0f0', '#9c7cf4', '#6fcf97', '#f06292']
  /** the bright all-colour burst (angles in degrees, 0 = right, -90 = straight up) */
  const burst = (box: HTMLElement, ox: number, oy: number, a0: number, a1: number, count: number, delay: number) => {
    const g = 1500
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i')
      const w = 5 + Math.random() * 5, h = 8 + Math.random() * 7
      p.style.cssText = `position:absolute;left:${ox}px;top:${oy}px;width:${w}px;height:${h}px;border-radius:1.5px;opacity:0;background:${COLORS[i % COLORS.length]}`
      box.appendChild(p)
      const ang = (a0 + Math.random() * (a1 - a0)) * Math.PI / 180
      const sp = 520 + Math.random() * 760
      const vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp
      const dur = 1.9 + Math.random() * 0.9
      const spin = (Math.random() - 0.5) * 1400
      const frames: Keyframe[] = Array.from({ length: 16 }, (_, k) => {
        const tt = (k / 15) * dur
        return { transform: `translate(${vx * tt}px, ${vy * tt + 0.5 * g * tt * tt}px) rotate(${spin * tt}deg)`, opacity: k / 15 > 0.72 ? 1 - (k / 15 - 0.72) / 0.28 : 1 }
      })
      p.animate(frames, { duration: dur * 1000, easing: 'linear', fill: 'forwards', delay: delay + Math.random() * 140 })
    }
  }
  /** a rain of the same colours from the top of the screen */
  const rain = (box: HTMLElement, count: number, delay: number) => {
    const H = window.innerHeight, W = window.innerWidth
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i')
      const w = 5 + Math.random() * 5, h = 8 + Math.random() * 7
      p.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${h}px;border-radius:1.5px;opacity:0;background:${COLORS[i % COLORS.length]}`
      box.appendChild(p)
      const x0 = Math.random() * W, amp = 20 + Math.random() * 50, ph = Math.random() * 6.28, spin = (Math.random() - 0.5) * 900
      const dur = 3000 + Math.random() * 1800
      const frames: Keyframe[] = Array.from({ length: 18 }, (_, k) => {
        const u = k / 17
        return { transform: `translate(${x0 + amp * Math.sin(u * 12 + ph)}px, ${-20 + (H + 50) * u}px) rotate(${spin * u}deg)`, opacity: u > 0.9 ? (1 - u) / 0.1 : 1 }
      })
      p.animate(frames, { duration: dur, easing: 'linear', fill: 'forwards', delay: delay + Math.random() * 900 })
    }
  }
  /** the grand celebration, for finding every doodle on every page: bursts from the counter and from the bottom of the screen, plus a rain */
  const grandConfetti = () => {
    if (!counter || reduced()) return
    const box = layer()
    const r = counter.getBoundingClientRect()
    const W = window.innerWidth, H = window.innerHeight
    burst(box, r.left + 26, r.top + 6, -88, -10, 110, 0)
    burst(box, W - 40, H - 10, -170, -92, 110, 250)
    burst(box, W / 2, H - 10, -150, -30, 120, 600)
    burst(box, r.left + 26, r.top + 6, -88, -10, 90, 1300)
    burst(box, W - 40, H - 10, -170, -92, 90, 1500)
    rain(box, 70, 200)
    confettiTimer = window.setTimeout(() => box.remove(), 7000)
  }
  // themed confetti for finishing one page: petals and leaves drift down in the Nature theme, stars drift up in the Space theme (colours come from the theme)
  const SHAPES = {
    petal: 'M12 2 C18 8 18 16 12 22 C6 16 6 8 12 2 Z',
    leaf: 'M3 21 C3 9 11 3 21 3 C21 13 15 21 3 21 Z M3 21 L15 9',
    star: 'M12 1 L14.6 9.4 L23 12 L14.6 14.6 L12 23 L9.4 14.6 L1 12 L9.4 9.4 Z',
    star5: 'M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z',
  }
  const piece = (shape: keyof typeof SHAPES, fill: string, size: number) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    s.setAttribute('viewBox', '0 0 24 24')
    s.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:${size}px;overflow:visible;opacity:0`
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path')
    p.setAttribute('d', SHAPES[shape])
    p.style.fill = fill
    if (shape === 'leaf') { p.style.stroke = 'rgba(0,0,0,0.25)'; p.style.strokeWidth = '1' }
    s.appendChild(p)
    return s
  }
  const themedConfetti = () => {
    if (reduced()) return
    const dark = root.getAttribute('data-theme') === 'dark'
    const box = layer()
    const W = window.innerWidth, H = window.innerHeight
    const warm = 'var(--scene-warm)'
    const petals = [`color-mix(in srgb, ${warm} 65%, #fff)`, warm, `color-mix(in srgb, ${warm} 55%, #f08aa8)`]
    const leaves = [`color-mix(in srgb, ${warm} 30%, #5f9a4a)`, '#7aa84f', `color-mix(in srgb, ${warm} 20%, #3f7a3a)`]
    const stars = [warm, '#ffffff', `color-mix(in srgb, ${warm} 50%, #b79cff)`]
    const N = 20
    for (let i = 0; i < 80; i++) {
      const x0 = Math.random() * W
      const dur = 3200 + Math.random() * 2200
      const spin = (Math.random() - 0.5) * 720
      const phase = Math.random() * Math.PI * 2
      let el: SVGSVGElement
      let frames: Keyframe[]
      if (dark) {
        el = piece(i % 3 === 0 ? 'star5' : 'star', stars[i % 3], 10 + Math.random() * 14)
        el.style.filter = `drop-shadow(0 0 5px ${warm})`
        const drift = (Math.random() - 0.5) * 160
        frames = Array.from({ length: N }, (_, k) => {
          const u = k / (N - 1)
          return {
            transform: `translate(${x0 + drift * u}px, ${H + 20 - (H + 80) * u}px) rotate(${spin * u * 0.3}deg) scale(${0.7 + 0.5 * Math.abs(Math.sin(u * Math.PI * 3 + phase))})`,
            opacity: u < 0.08 ? u / 0.08 : u > 0.85 ? (1 - u) / 0.15 : 0.45 + 0.55 * Math.abs(Math.sin(u * Math.PI * 4 + phase)),
          }
        })
      } else {
        const isPetal = i % 2 === 0
        el = piece(isPetal ? 'petal' : 'leaf', (isPetal ? petals : leaves)[i % 3], 12 + Math.random() * 12)
        const amp = 30 + Math.random() * 80, cyc = 1 + Math.random() * 1.5
        frames = Array.from({ length: N }, (_, k) => {
          const u = k / (N - 1)
          return {
            transform: `translate(${x0 + amp * Math.sin(u * Math.PI * 2 * cyc + phase)}px, ${-30 + (H + 70) * u}px) rotate(${spin * u}deg)`,
            opacity: u < 0.06 ? u / 0.06 : u > 0.88 ? (1 - u) / 0.12 : 1,
          }
        })
      }
      box.appendChild(el)
      el.animate(frames, { duration: dur, easing: 'linear', fill: 'forwards', delay: Math.random() * 900 })
    }
    confettiTimer = window.setTimeout(() => box.remove(), 6800)
  }

  // ── "locate it": scroll the doodle into view and ring it ──
  let ringEl: HTMLElement | null = null
  let ringRaf = 0
  let ringTimer: number | undefined
  const clearRing = () => { cancelAnimationFrame(ringRaf); window.clearTimeout(ringTimer); ringEl?.remove(); ringEl = null }
  const locate = (id: string) => {
    let target: HTMLElement | null | undefined
    if (id === 'torch') target = document.querySelector<HTMLElement>('[data-wm-zone]')
    else target = marks.find(m => m.dataset.wmEgg === (id === 'catdead' ? 'box' : id))
    if (!target) return
    const el = target
    clearRing()
    el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' })
    if (id === 'torch') { showToast('In the dark section', where[id] ?? '', 3600); return }
    const ring = document.createElement('div')
    ring.className = 'wm-locate'
    ring.setAttribute('aria-hidden', 'true')
    document.body.appendChild(ring)
    ringEl = ring
    const follow = () => {
      const r = el.getBoundingClientRect()
      const s = Math.max(r.width, r.height) + 26
      ring.style.left = `${r.left + r.width / 2 - s / 2}px`
      ring.style.top = `${r.top + r.height / 2 - s / 2}px`
      ring.style.width = `${s}px`
      ring.style.height = `${s}px`
      ringRaf = requestAnimationFrame(follow)
    }
    follow()
    ringTimer = window.setTimeout(clearRing, 4200)
  }
  undo.push(() => {
    window.clearTimeout(toastTimer); window.clearTimeout(nextTimer); window.clearTimeout(confettiTimer)
    toastQueue.length = 0
    confettiEl?.remove()
    toast?.classList.remove('is-on')
    clearRing()
  })

  /** open the next level of an egg's hint (riddle → where → exactly what to do → pointed out on the page) */
  const bumpHint = (id: string) => {
    if (!eggs.includes(id) || found.has(id)) return
    const cur = lvOf(id)
    if (cur < MAXLV) { hintLv[id] = cur + 1; saveHints(page, hintLv) }
    const lv = lvOf(id)
    if (live && lv === 1) live.textContent = `Hint: ${where[id] ?? ''}`
    if (live && lv === 2) live.textContent = `Hint: ${EGG_INFO[id]?.how ?? ''}`
    paint(false)
    if (lv >= 3) { closePanel(); locate(id) }
  }
  const discover = (id?: string) => {
    if (!id || !eggs.includes(id) || found.has(id)) return
    const before = found.size
    const lvBefore = levelInfo().n
    found.add(id)
    redoSnap = null                      // something new was found: the old undo can no longer be redone
    saveFound(page, found)
    paint(true)
    counter?.classList.remove('is-plus')
    if (counter) { void counter.offsetWidth; counter.classList.add('is-plus') }
    const total = eggs.length
    const crossed = (x: number) => before / total < x && found.size / total >= x
    const complete = found.size >= total
    const all = complete && siteComplete()
    const sub = `${found.size}/${total}` + (complete || crossed(0.5) || crossed(0.9) ? ` · ${mileText()}` : '')
    pushToast({ title: '', sub, ms: complete ? 4200 : 3400, names: [EGG_INFO[id]?.name ?? id] })
    if (all) {
      const s = siteStats()
      showToast('Every doodle on the site found!', `Whole site: ${s.f}/${s.t}${s.h ? ` · ${plural(s.h, 'hint')} used` : ' · no hints at all'}`, 9000)
      grandConfetti()
    } else if (complete) themedConfetti()
    const lv = levelInfo()
    if (lv.n > lvBefore && !all) {
      showToast(`Level ${lv.n}: ${lv.name}`, lv.top ? `${lv.xp} XP · top level` : `${lv.xp} XP · next: ${lv.next}`, 4600)
      counter?.classList.remove('is-levelup')
      if (counter) { void counter.offsetWidth; counter.classList.add('is-levelup') }
    }
  }
  paint(false)
  // the rank names follow the theme: repaint when it is switched
  const themeWatch = new MutationObserver(() => paint(false))
  themeWatch.observe(root, { attributes: true, attributeFilter: ['data-theme'] })
  undo.push(() => themeWatch.disconnect())

  /** hide every revealed doodle again (the puzzle scatters, the typed-word buffer and Konami progress clear) */
  const hideAll = () => {
    marks.forEach(m => m.classList.remove('is-on', 'is-hov', 'is-charging', 'is-burst', 'is-caught', 'is-peek', 'is-snip', 'is-dead', 'is-poison'))
    of('bug').forEach(m => { const c = m.querySelector('.wm-cap'); if (c) c.textContent = QUIPS[0] })
    buf = ''
    kk = 0
  }
  /** a revealed doodle stays revealed: the ones that hide until a trigger (a typed word, the Konami code, a click, a kept hover) come back by themselves, at rest, for every egg
   *  already found: on arrival, when the page is switched back to, and when another tab finds one. Nothing replays: the doodle simply stands there. */
  const restoreSeen = () => {
    marks.forEach(m => {
      const id = m.dataset.wmEgg
      if (!id || !found.has(id)) return
      const k = m.dataset.wm
      if (k === 'word') { if (m.classList.contains('wm--hid')) m.classList.add('is-on') }   // the Walkman is always on show and comes back paused: "play" spins it again
      else if (k === 'konami' || k === 'click' || k === 'chain' || (k === 'hover' && m.dataset.wmKeep)) m.classList.add('is-on')
    })
  }
  /** undo: everything back as it was on arrival (revealed doodles hide, the puzzle scatters, this page's count returns to 0); remembered so Ctrl+Shift+Z can bring it back */
  const undoAll = () => {
    const shown = marks.filter(m => (m.dataset.wm !== 'hover' || m.dataset.wmKeep) && KEEP.some(c => m.classList.contains(c)))
    const something = found.size > 0 || shown.length > 0
    if (something) {
      redoSnap = {
        found: Array.from(found),
        marks: shown.map(m => ({ m, cls: KEEP.filter(c => m.classList.contains(c)), cap: m.dataset.wm === 'bug' ? m.querySelector('.wm-cap')?.textContent ?? undefined : undefined })),
      }
    }
    hideAll()
    window.dispatchEvent(new CustomEvent('wm:reset', { detail: { snapshot: something } }))
    found.clear()
    saveFound(page, found)
    paint(false)
    if (something) showToast('Undone', 'Ctrl+Shift+Z brings it back', 6000)
    else showToast('Nothing to undo', '', 2200)
  }
  /** redo: put back what the last undo hid, and the count */
  const redoAll = () => {
    const s = redoSnap
    if (!s) { showToast('Nothing to redo', '', 2200); return }
    redoSnap = null
    s.marks.forEach(({ m, cls, cap }) => {
      m.classList.add(...cls)
      if (cap !== undefined) { const c = m.querySelector('.wm-cap'); if (c) c.textContent = cap }
    })
    s.found.forEach(id => { if (eggs.includes(id)) found.add(id) })
    saveFound(page, found)
    window.dispatchEvent(new Event('wm:redo'))
    paint(true)
    showToast('Restored', `${found.size}/${eggs.length} found`, 3000)
  }

  // ── reset progress (two steps, like the keycap): unlike Ctrl+Z it also clears the hints and cannot be redone ──
  const resetState = new Map<HTMLElement, { armed: boolean; base: string; timer?: number }>()
  const disarm = (btn: HTMLElement) => {
    const s = resetState.get(btn)
    if (!s) return
    window.clearTimeout(s.timer)
    s.armed = false
    btn.textContent = s.base
  }
  const resetProgress = (scope: 'page' | 'site') => {
    hideAll()
    window.dispatchEvent(new CustomEvent('wm:reset', { detail: { snapshot: false } }))
    found.clear()
    Object.keys(hintLv).forEach(k => { delete hintLv[k] })
    redoSnap = null
    saveFound(page, found)
    saveHints(page, hintLv)
    if (scope === 'site') {
      try {
        ALL_PAGES.forEach(p => { if (p !== page) { localStorage.removeItem(`${STORE}-${p}`); localStorage.removeItem(`${HSTORE}-${p}`) } })
        localStorage.removeItem(STORE)
        localStorage.removeItem(SEEN)
      } catch { /* private mode */ }
    }
    paint(false)
    showToast(scope === 'site' ? 'Whole site reset' : 'This page reset', 'Every doodle is hidden again', 3000)
  }
  const armReset = (btn: HTMLElement) => {
    const scope = btn.dataset.wmReset === 'site' ? 'site' : 'page'
    let s = resetState.get(btn)
    if (!s) { s = { armed: false, base: btn.textContent ?? '' }; resetState.set(btn, s) }
    if (!s.armed) {
      s.armed = true
      btn.textContent = 'Are you sure? Press again'
      window.clearTimeout(s.timer)
      s.timer = window.setTimeout(() => disarm(btn), 4000)
      return
    }
    disarm(btn)
    resetProgress(scope)
  }

  // ── share: a small menu (native share sheet, copy, X, LinkedIn, WhatsApp, an image card) ──
  const copyText = async (text: string, btn?: HTMLElement): Promise<boolean> => {
    try { await navigator.clipboard.writeText(text); return true } catch { /* fall back below */ }
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0'
    document.body.appendChild(ta)
    ta.select()
    copyGuard = true                       // so this copy does not count as the Ctrl+C egg
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    copyGuard = false
    ta.remove()
    btn?.focus()
    return ok
  }
  const shareText = () => {
    const s = siteStats(), lv = levelInfo()
    return `I'm a ${lv.name} (Level ${lv.n}/${lv.of}) on ${window.location.host}: ${s.f}/${s.t} hidden doodles found, ${s.xp} XP${s.h ? `, ${plural(s.h, 'hint')} used` : ', no hints'}. Can you beat it?`
  }
  /** a 1200 × 630 card of the level and the count, in the colours of the theme it was made in */
  const makeCard = (): Promise<Blob | null> => new Promise(resolve => {
    try {
      const W = 1200, H = 630
      const c = document.createElement('canvas')
      c.width = W; c.height = H
      const g = c.getContext('2d')
      if (!g) { resolve(null); return }
      const cs = getComputedStyle(root)
      const v = (n: string, fb: string) => cs.getPropertyValue(n).trim() || fb
      const bg = v('--bg', '#0a0a14'), fg = v('--fg', '#ffffff'), fg2 = v('--fg2', '#b9b9c9'), warm = v('--scene-warm', '#ff9a55')
      const mono = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace', serif = 'Georgia, "Times New Roman", serif'
      const s = siteStats(), lv = levelInfo()
      g.fillStyle = bg; g.fillRect(0, 0, W, H)
      g.globalAlpha = 0.12; g.fillStyle = warm
      g.beginPath(); g.arc(W - 140, 120, 330, 0, Math.PI * 2); g.fill()
      g.globalAlpha = 1
      g.strokeStyle = warm; g.lineWidth = 3; g.globalAlpha = 0.55
      g.strokeRect(34, 34, W - 68, H - 68)
      g.globalAlpha = 1
      g.textBaseline = 'alphabetic'
      g.fillStyle = warm; g.font = `600 30px ${mono}`
      g.fillText('✦  DOODLE HUNT', 84, 118)
      g.fillStyle = fg2; g.font = `500 26px ${mono}`
      g.fillText(window.location.host, 84, 160)
      g.fillStyle = fg; g.font = `400 112px ${serif}`
      g.fillText(lv.name, 84, 300)
      g.fillStyle = warm; g.font = `600 38px ${mono}`
      g.fillText(`LEVEL ${lv.n} OF ${lv.of}`, 84, 360)
      g.fillStyle = fg; g.font = `600 58px ${mono}`
      g.fillText(`${s.f}/${s.t} doodles`, 84, 456)
      g.fillStyle = fg2; g.font = `500 28px ${mono}`
      g.fillText(`${s.xp} XP · ${s.h ? plural(s.h, 'hint') + ' used' : 'no hints'}`, 84, 500)
      // the bar to the next level, then the six rank pips
      const bx = 84, bw = W - 168, by = 536
      const pct = lv.top ? 1 : lv.to > lv.from ? (lv.xp - lv.from) / (lv.to - lv.from) : 0
      g.fillStyle = fg; g.globalAlpha = 0.16; g.fillRect(bx, by, bw, 14)
      g.globalAlpha = 1; g.fillStyle = warm; g.fillRect(bx, by, Math.max(14, bw * pct), 14)
      for (let k = 0; k < lv.of; k++) {
        g.beginPath(); g.arc(W - 84 - (lv.of - 1 - k) * 44, 128, 13, 0, Math.PI * 2)
        if (k < lv.n) { g.fillStyle = warm; g.fill() } else { g.strokeStyle = fg2; g.lineWidth = 3; g.globalAlpha = 0.6; g.stroke(); g.globalAlpha = 1 }
      }
      c.toBlob(b => resolve(b), 'image/png')
    } catch { resolve(null) }
  })
  const openWin = (url: string) => { window.open(url, '_blank', 'noopener,noreferrer') }
  const shareDo = async (kind: string, btn: HTMLElement) => {
    const text = shareText(), url = window.location.origin
    const enc = encodeURIComponent
    if (kind === 'copy') {
      const ok = await copyText(`${text} ${url}`, btn)
      showToast(ok ? 'Result copied' : 'Could not copy', ok ? text : 'Select and copy it by hand', 3600)
    } else if (kind === 'x') openWin(`https://x.com/intent/post?text=${enc(text)}&url=${enc(url)}`)
    else if (kind === 'linkedin') openWin(`https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`)
    else if (kind === 'whatsapp') openWin(`https://wa.me/?text=${enc(`${text} ${url}`)}`)
    else if (kind === 'png') {
      const blob = await makeCard()
      if (!blob) { showToast('Could not make the card', '', 3000); return }
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'doodle-hunt.png'
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      showToast('Card saved', 'doodle-hunt.png', 3000)
    } else if (kind === 'native') {
      try {
        const blob = await makeCard()
        const file = blob ? new File([blob], 'doodle-hunt.png', { type: 'image/png' }) : null
        if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text, url })
        else await navigator.share({ text, url })
      } catch { /* closed the sheet */ }
    }
  }
  // the device's own share sheet is offered only where there is one
  if (typeof navigator.share === 'function') shareMenu?.querySelector<HTMLElement>('[data-wm-share-do="native"]')?.removeAttribute('hidden')
  const setShare = (o: boolean) => {
    if (shareMenu) (shareMenu as HTMLElement).hidden = !o
    shareBtn?.setAttribute('aria-expanded', String(o))
  }

  // ── nudges: once, on a first visit; and once per visit if nothing has happened for a minute ──
  if (counter) {
    let seen = false
    try { seen = !!localStorage.getItem(SEEN) } catch { seen = false }
    if (!seen && found.size === 0) {
      const t = window.setTimeout(() => {
        try { localStorage.setItem(SEEN, '1') } catch { /* private mode */ }
        if (!counter.classList.contains('is-open')) { pulse(); showToast(`psst: ${eggs.length} doodles hide on this page`, 'click ✦ for the list and hints', 5200, true) }
      }, 3500)
      undo.push(() => window.clearTimeout(t))
    }
    let lastAct = Date.now()
    let idleDone = false
    const act = () => { lastAct = Date.now() }
    ;(['pointermove', 'pointerdown', 'keydown', 'scroll'] as const).forEach(ev => {
      window.addEventListener(ev, act, { passive: true })
      undo.push(() => window.removeEventListener(ev, act))
    })
    const idle = window.setInterval(() => {
      if (idleDone || document.hidden || found.size >= eggs.length || counter.classList.contains('is-open')) return
      if (Date.now() - lastAct < 60000) return
      idleDone = true
      pulse()
      showToast('Stuck?', 'click ✦ for a hint', 5200, true)
    }, 10000)
    undo.push(() => window.clearInterval(idle))
  }

  // ── other tabs: a find, a hint or a reset made in another tab shows up here without a reload ──
  const onStorage = (e: StorageEvent) => {
    if (e.key !== null && !e.key.startsWith('wm-')) return
    const before = found.size
    const next = readFound(page).filter(id => eggs.includes(id))
    found.clear()
    next.forEach(id => found.add(id))
    Object.keys(hintLv).forEach(k => { delete hintLv[k] })
    Object.assign(hintLv, loadHints(page))
    if (found.size === 0 && before > 0) { hideAll(); window.dispatchEvent(new CustomEvent('wm:reset', { detail: { snapshot: false } })) }
    redoSnap = null
    restoreSeen()
    paint(false)
  }
  window.addEventListener('storage', onStorage)
  undo.push(() => window.removeEventListener('storage', onStorage))

  // the hint follows the page: while the panel is open, the next hint is re-picked a moment after scrolling stops
  let scrollT: number | undefined
  const onScroll = () => {
    if (!counter?.classList.contains('is-open')) return
    window.clearTimeout(scrollT)
    scrollT = window.setTimeout(() => paint(false), 220)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  undo.push(() => { window.removeEventListener('scroll', onScroll); window.clearTimeout(scrollT) })

  // the counter opens a checklist: click it, click outside or press Esc to close; focus returns to the counter, and a keyboard open moves focus in
  const countBtn = counter?.querySelector<HTMLButtonElement>('[data-wm-count-btn]')
  if (counter && countBtn) {
    const setOpen = (o: boolean, viaKey = false) => {
      const was = counter.classList.contains('is-open')
      counter.classList.toggle('is-open', o)
      countBtn.setAttribute('aria-expanded', String(o))
      if (o) {
        paint(false)
        if (viaKey) { const first = panelEl?.querySelector<HTMLElement>('button:not(:disabled)') ?? panelEl; first?.focus() }
      } else {
        resetState.forEach((_, b) => disarm(b))
        setShare(false)
        if (was && panelEl && panelEl.contains(document.activeElement)) countBtn.focus()
      }
    }
    closePanel = () => setOpen(false)
    const toggle = (ev: MouseEvent) => setOpen(!counter.classList.contains('is-open'), ev.detail === 0)
    const outside = (ev: MouseEvent) => { if (counter.classList.contains('is-open') && !(ev.target instanceof Node && counter.contains(ev.target))) setOpen(false) }
    const esc = (ev: KeyboardEvent) => { if (ev.key === 'Escape' && counter.classList.contains('is-open')) setOpen(false) }
    const fout = (ev: FocusEvent) => { const to = ev.relatedTarget; if (counter.classList.contains('is-open') && to instanceof Node && !counter.contains(to)) setOpen(false) }
    const panel = (ev: MouseEvent) => {
      const t = ev.target instanceof Element ? ev.target : null
      if (!t) return
      const rb = t.closest<HTMLElement>('[data-egg-btn]')
      if (rb) { bumpHint(rb.dataset.eggBtn!); return }
      if (t.closest('[data-wm-nudge]')) { const u = pickNext(); if (u) bumpHint(u); return }
      if (t.closest('[data-wm-restore]')) { redoAll(); return }
      const fb = t.closest<HTMLElement>('[data-wm-filter]')
      if (fb) { filter = fb.dataset.wmFilter === 'found' ? 'found' : fb.dataset.wmFilter === 'unfound' ? 'unfound' : 'all'; paint(false); return }
      const rs = t.closest<HTMLElement>('[data-wm-reset]')
      if (rs) { armReset(rs); return }
      const sd = t.closest<HTMLElement>('[data-wm-share-do]')
      if (sd) { void shareDo(sd.dataset.wmShareDo!, sd); return }
      if (t.closest('[data-wm-share]')) setShare(!!(shareMenu as HTMLElement | null)?.hidden)
    }
    counter.addEventListener('click', panel)
    counter.addEventListener('focusout', fout)
    countBtn.addEventListener('click', toggle)
    document.addEventListener('mousedown', outside)
    window.addEventListener('keydown', esc)
    undo.push(() => {
      counter.removeEventListener('click', panel)
      counter.removeEventListener('focusout', fout)
      countBtn.removeEventListener('click', toggle)
      document.removeEventListener('mousedown', outside)
      window.removeEventListener('keydown', esc)
      resetState.forEach((s, b) => { window.clearTimeout(s.timer); b.textContent = s.base })
      setOpen(false)
    })
  }
  on(window, 'wm:found' as keyof WindowEventMap, ((e: CustomEvent<string>) => discover(e.detail)) as never)

  // ── hover: appear while the pointer is over a matching element ──
  const hovers = fine ? of('hover') : []
  if (hovers.length) {
    const target = (e: Event) => (e.target instanceof Element ? e.target : null)
    const over = (e: MouseEvent) => {
      const t = target(e)
      if (!t) return
      hovers.forEach(m => {
        const hit = t.closest(m.dataset.wmOn!)
        if (!hit) return
        if (m.dataset.wmNear) {
          const a = hit.getBoundingClientRect(), b = m.getBoundingClientRect()
          const close = Math.abs(a.top + a.height / 2 - (b.top + b.height / 2)) < 320
          m.classList.toggle('is-on', close)
          m.classList.toggle('is-hov', close)
          if (close) discover(m.dataset.wmEgg)
        } else {
          if (m.dataset.wmKeep) m.classList.add('is-on')          // stays once revealed
          else m.classList.add('is-on', 'is-hov')
          discover(m.dataset.wmEgg)
        }
      })
    }
    const out = (e: MouseEvent) => {
      const t = target(e)
      const to = e.relatedTarget instanceof Element ? e.relatedTarget : null
      hovers.forEach(m => { if (!m.dataset.wmKeep && t?.closest(m.dataset.wmOn!) && !to?.closest(m.dataset.wmOn!)) m.classList.remove('is-on', 'is-hov') })
    }
    document.addEventListener('mouseover', over)
    document.addEventListener('mouseout', out)
    undo.push(() => {
      document.removeEventListener('mouseover', over)
      document.removeEventListener('mouseout', out)
      hovers.forEach(m => { if (!m.dataset.wmKeep) m.classList.remove('is-on', 'is-hov') })
    })
  }
  restoreSeen()    // what was found before comes back revealed (an undo or a reset clears it again)

  // ── self: hovering the doodle itself (the calendar note, the box) just counts as found ──
  if (fine) {
    of('self').forEach(m => {
      const f = () => discover(m.dataset.wmEgg)
      m.addEventListener('mouseenter', f)
      undo.push(() => m.removeEventListener('mouseenter', f))
    })
  }

  // ── click: the duck's glasses go on / off ──
  of('click').forEach(m => {
    const f = () => { if (m.classList.toggle('is-on')) discover(m.dataset.wmEgg) }
    m.addEventListener('click', f)
    undo.push(() => { m.removeEventListener('click', f); m.classList.remove('is-on') })
  })

  // ── charge: click the pizza and the battery fills red → yellow → green, then drains ──
  of('charge').forEach(m => {
    let timer: number | undefined
    const f = () => {
      if (m.classList.contains('is-charging')) return
      m.classList.add('is-charging')
      discover(m.dataset.wmEgg)
      timer = window.setTimeout(() => m.classList.remove('is-charging'), CHARGE_MS)
    }
    m.addEventListener('click', f)
    undo.push(() => { m.removeEventListener('click', f); window.clearTimeout(timer); m.classList.remove('is-charging') })
  })

  // ── burst: restartable one-off animations ──
  const timers = new Map<HTMLElement, number>()
  const fire = (m: HTMLElement, ms: number, lock = false) => {
    if (lock && m.classList.contains('is-burst')) return
    m.classList.remove('is-burst')
    void m.offsetWidth                                // restart the animation from the top
    m.classList.add('is-burst')
    window.clearTimeout(timers.get(m))
    timers.set(m, window.setTimeout(() => m.classList.remove('is-burst'), ms))
  }
  of('burst').forEach(m => {
    const f = () => { fire(m, Number(m.dataset.wmMs) || 1500, !!m.dataset.wmLock); discover(m.dataset.wmEgg) }
    m.addEventListener('click', f)
    undo.push(() => { m.removeEventListener('click', f); window.clearTimeout(timers.get(m)); m.classList.remove('is-burst') })
  })

  // ── bug: a magnifier cursor while you hover it, a click catches it, and every click after that brings a new quip ──
  const lens = document.querySelector<HTMLElement>('[data-wm-lens]')
  of('bug').forEach(m => {
    let q = 0
    const cap = m.querySelector<HTMLElement>('.wm-cap')
    const place = (e: PointerEvent) => { if (lens) lens.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)` }
    const showLens = (on: boolean) => { lens?.classList.toggle('is-on', on); root.classList.toggle('wm-lens-on', on) }
    const enter = (e: PointerEvent) => { if (fine && !m.classList.contains('is-caught')) { place(e); showLens(true) } }
    const leave = () => showLens(false)
    const click = () => {
      if (m.classList.contains('is-caught')) q = (q + 1) % QUIPS.length
      else { q = 0; m.classList.add('is-caught'); showLens(false); discover(m.dataset.wmEgg) }
      if (cap) cap.textContent = QUIPS[q]
    }
    if (fine) { m.addEventListener('pointerenter', enter); m.addEventListener('pointermove', place); m.addEventListener('pointerleave', leave) }
    m.addEventListener('click', click)
    undo.push(() => {
      m.removeEventListener('pointerenter', enter); m.removeEventListener('pointermove', place); m.removeEventListener('pointerleave', leave)
      m.removeEventListener('click', click)
      showLens(false); m.classList.remove('is-caught')
    })
  })

  // ── undo: the Ctrl+Z keycap doodle works as the real key ──
  // the keycap asks first: a click shows "Are you sure?" under it (for a few seconds), a second click undoes; the real Ctrl+Z needs no confirmation
  of('undo').forEach(m => {
    const cap = m.querySelector<HTMLElement>('.wm-cap')
    const base = cap?.textContent ?? ''
    let armed = false
    let timer: number | undefined
    const disarm = () => { window.clearTimeout(timer); armed = false; m.classList.remove('is-armed'); if (cap) cap.textContent = base }
    const f = () => {
      fire(m, 700)
      if (!armed) {
        armed = true
        m.classList.add('is-armed')
        if (cap) cap.textContent = 'Are you sure?'
        timer = window.setTimeout(disarm, 3500)
        return
      }
      disarm()
      undoAll()
    }
    m.addEventListener('click', f)
    undo.push(() => { m.removeEventListener('click', f); disarm() })
  })

  // ── cat: hover peeks it out; a click snips it into view (alive, then dead, then alive…); click again, or wait, and it hides ──
  of('cat').forEach(m => {
    const cap = m.querySelector<HTMLElement>('.wm-cap')
    const say = (t: string) => { if (cap) cap.textContent = t }
    let nextDead = false, bottle = false, ai = 0, di = 0
    let timer: number | undefined
    const hide = () => { window.clearTimeout(timer); m.classList.remove('is-snip', 'is-dead', 'is-poison'); say(PEEK) }
    const enter = () => { if (!m.classList.contains('is-snip')) { m.classList.add('is-peek'); say(PEEK) } }
    const leave = () => m.classList.remove('is-peek')
    const click = () => {
      if (m.classList.contains('is-snip')) { hide(); return }
      const dead = nextDead
      nextDead = !nextDead
      m.classList.add('is-snip')
      m.classList.toggle('is-dead', dead)
      if (dead) {
        m.classList.toggle('is-poison', bottle)   // 1st death: a skull; 2nd: a poison bottle; then back again
        bottle = !bottle
        say(DEAD[di++ % DEAD.length])
        discover('catdead')
      } else {
        m.classList.remove('is-poison')
        say(ALIVE[ai++ % ALIVE.length])
      }
      discover(m.dataset.wmEgg)
      window.clearTimeout(timer)
      timer = window.setTimeout(hide, CAT_MS)
    }
    if (fine) { m.addEventListener('pointerenter', enter); m.addEventListener('pointerleave', leave) }
    m.addEventListener('click', click)
    undo.push(() => {
      m.removeEventListener('pointerenter', enter); m.removeEventListener('pointerleave', leave); m.removeEventListener('click', click)
      window.clearTimeout(timer); m.classList.remove('is-peek', 'is-snip', 'is-dead', 'is-poison')
    })
  })

  // ── chain: click the atom and the Feynman diagram draws itself (click again to wipe it) ──
  const chains = of('chain')
  if (chains.length) {
    const sources = new Set<Element>()
    chains.forEach(c => document.querySelectorAll(c.dataset.wmFrom!).forEach(el => sources.add(el)))
    sources.forEach(src => {
      const f = () => chains.forEach(c => {
        if (!src.matches(c.dataset.wmFrom!)) return
        if (c.classList.toggle('is-on')) discover(c.dataset.wmEgg)
      })
      src.addEventListener('click', f)
      undo.push(() => src.removeEventListener('click', f))
    })
    undo.push(() => chains.forEach(c => c.classList.remove('is-on')))
  }

  // ── words ("play", "pause", "milk", "mischief") and the Konami code ──
  const words = of('word')
  const pads = of('konami')
  if (words.length || pads.length) {
    on(window, 'keydown', e => {
      if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
      if (words.length && e.key.length === 1) {
        buf = (buf + e.key.toLowerCase()).slice(-14)
        words.forEach(m => {
          const word = m.dataset.wmWord!, offs = m.dataset.wmOff?.split(',')      // one or more words that switch it off
          if (buf.endsWith(word)) { m.classList.add('is-on'); discover(m.dataset.wmEgg) }
          else if (offs?.some(o => buf.endsWith(o))) m.classList.remove('is-on')
        })
      }
      if (pads.length) {
        const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
        kk = key === KONAMI[kk] ? kk + 1 : key === KONAMI[0] ? 1 : 0
        if (kk === KONAMI.length) {
          kk = 0
          pads.forEach(m => { m.classList.add('is-on'); discover(m.dataset.wmEgg) })
        }
      }
    })
    undo.push(() => words.concat(pads).forEach(m => m.classList.remove('is-on')))
  }

  // ── Ctrl+C / Ctrl+V: the stamps thump on a copy, and the matching key doodles stamp "works on my machine" ──
  const stamps = marks.filter(m => m.classList.contains('wm-stamp'))
  const keyc = marks.filter(m => m.classList.contains('wm-keyc'))
  const keyv = marks.filter(m => m.classList.contains('wm-keyv'))
  if (stamps.length || keyc.length || keyv.length) {
    let timer: number | undefined
    const copy = () => {
      if (copyGuard) return
      stamps.forEach(m => m.classList.remove('is-on'))
      void document.body.offsetWidth                  // restart the thump
      stamps.forEach(m => m.classList.add('is-on'))
      if (stamps.length) discover('stamp')
      keyc.forEach(m => { fire(m, 2800); discover('keyc') })
      window.clearTimeout(timer)
      timer = window.setTimeout(() => stamps.forEach(m => { if (!m.classList.contains('is-hov')) m.classList.remove('is-on') }), 2600)
    }
    const paste = () => keyv.forEach(m => { fire(m, 2800); discover('keyv') })
    document.addEventListener('copy', copy)
    document.addEventListener('paste', paste)
    undo.push(() => { document.removeEventListener('copy', copy); document.removeEventListener('paste', paste); window.clearTimeout(timer) })
  }

  // ── Ctrl+Z: undo everything revealed AND reset this page's count (a nod to the keycap, which sinks as you press); Ctrl+Shift+Z brings it all back ──
  on(window, 'keydown', ev => {
    if (!(ev.ctrlKey || ev.metaKey) || ev.altKey || ev.key.toLowerCase() !== 'z' || typing(ev.target)) return
    if (ev.shiftKey) { redoAll(); return }
    undoAll()
    of('undo').forEach(m => fire(m, 700))
  })

  // ── blacklight: the torch follows the pointer inside the zone and lights the hidden marks near it ──
  const zones = Array.from(document.querySelectorAll<HTMLElement>('[data-wm-zone="black"]'))
  const torch = document.querySelector<HTMLElement>('[data-wm-torch]')
  const lit = of('lit')
  if (fine && zones.length && torch && lit.length) {
    let px = 0, py = 0, raf = 0, inside = false
    const REACH = 130   // px of falloff beyond the mark's own size
    const paintTorch = () => {
      raf = 0
      torch.style.transform = `translate3d(${px}px, ${py}px, 0)`
      lit.forEach(m => {
        const r = m.getBoundingClientRect()
        const half = Math.max(r.width, r.height) / 2 + 14
        const d = Math.hypot(px - (r.left + r.width / 2), py - (r.top + r.height / 2))
        const v = d <= half ? 1 : d >= half + REACH ? 0 : 1 - (d - half) / REACH
        m.style.setProperty('--lit', v.toFixed(3))
        if (v > 0.7) discover(m.dataset.wmEgg)
      })
    }
    const set = (now: boolean) => {
      inside = now
      torch.classList.toggle('is-on', now)
      lit.forEach(m => { m.classList.toggle('is-lit', now); if (!now) m.style.setProperty('--lit', '0') })
      root.classList.toggle('wm-torch-on', now)
      if (now) discover('torch')
    }
    const move = (e: PointerEvent) => {
      px = e.clientX; py = e.clientY
      // the lit marks hang out in the side gutters, so the zone is the frame's whole row, edge to edge
      const now = zones.some(z => {
        const r = z.getBoundingClientRect()
        return py >= r.top && py <= r.bottom
      })
      if (now !== inside) set(now)
      if (now && !raf) raf = requestAnimationFrame(paintTorch)
    }
    const leave = () => { if (inside) set(false) }
    document.addEventListener('pointermove', move, { passive: true })
    root.addEventListener('pointerleave', leave)
    undo.push(() => {
      document.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(raf)
      set(false)
    })
  }

  return () => undo.forEach(fn => fn())
}

export default function WatermarkEngine({ page }: { page: 'work' | 'about' | '404' }) {
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP)
    let stop: (() => void) | null = null
    const sync = () => {
      if (mq.matches && !stop) stop = start(page)
      else if (!mq.matches && stop) { stop(); stop = null }
    }
    sync()
    mq.addEventListener('change', sync)
    return () => { mq.removeEventListener('change', sync); stop?.() }
  }, [page])

  return (
      <>
        <div className="wm-count" data-wm-count>
          <button type="button" className="wm-count-btn" data-wm-count-btn aria-expanded="false" aria-controls={`wm-eggs-${page}`} title="Doodles found on this page. Click for the list and hints.">
            <span className="wm-count-star">✦</span> <span className="wm-count-n">0</span>/<span className="wm-count-t">{EGGS_BY_PAGE[page].length}</span>
            <span className="wm-count-lv" data-wm-lv>Lv 1</span>
          </button>
          <span className="wm-count-plus" aria-hidden="true">+1</span>
          <span className="sr-only" role="status" data-wm-live />
          <div className="wm-toast" data-wm-toast aria-hidden="true"><b data-wm-toast-t /><span data-wm-toast-s /></div>
          <div className="wm-eggs" id={`wm-eggs-${page}`} role="region" aria-label="Doodles on this page" data-wm-panel tabIndex={-1} data-filter="all">
            <div className="wm-eggs-head">
              <b>Doodles on this page</b>
              <span className="wm-eggs-prog">
              <span className="wm-eggs-frac" data-wm-frac>0/{EGGS_BY_PAGE[page].length}</span>
              <span className="wm-eggs-bar" data-wm-track role="progressbar" aria-label="Doodles found on this page" aria-valuemin={0} aria-valuemax={EGGS_BY_PAGE[page].length} aria-valuenow={0}><i data-wm-bar /></span>
            </span>
            </div>
            <div className="wm-lv">
              <p className="wm-lv-top"><b data-wm-lv-name>Level 1</b><span data-wm-lv-xp /></p>
              <span className="wm-lv-bar" data-wm-lv-track role="progressbar" aria-label="Progress to the next level" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}><i data-wm-lv-bar /></span>
              <ol className="wm-lv-pips" aria-hidden="true">{LEVELS.map((l, k) => <li key={l.nature} data-wm-lv-pip title={`Level ${k + 1}`} />)}</ol>
            </div>
            <p className="wm-eggs-redo" data-wm-redo hidden><span data-wm-redo-txt /><button type="button" data-wm-restore>Restore</button></p>
            <div className="wm-eggs-next"><p data-wm-next /><button type="button" className="wm-nudge" data-wm-nudge>Where is it?</button></div>
            <p className="wm-eggs-mile" data-wm-mile />
            <div className="wm-eggs-filter" role="group" aria-label="Show doodles">
              <button type="button" data-wm-filter="all" aria-pressed="true">All</button>
              <button type="button" data-wm-filter="unfound" aria-pressed="false">Unfound</button>
              <button type="button" data-wm-filter="found" aria-pressed="false">Found</button>
            </div>
            <ul className="wm-eggs-list">
              {EGGS_BY_PAGE[page].map(id => {
                const info = EGG_INFO[id]
                if (!info) return null
                return (
                    <li key={id} className="wm-eggrow" data-egg-row={id} data-lv="0">
                      <button type="button" className="wm-eggbtn" data-egg-btn={id}>
                        <span className="wm-eggico">{info.icon === 'torch' ? <TorchArt /> : <WmSvg id={info.icon} />}</span>
                        <span className="wm-eggtxt">
                      <b className="wm-eggname"><span className="when-found">{info.name}</span><span className="when-lost">? ? ?</span></b>
                      <i className="wm-egghint"><span className="when-found">{info.how}</span><span className="when-lost">{info.hint}</span></i>
                      <em className="wm-eggwhere">Where: {EGG_WHERE[page][id]}</em>
                      <em className="wm-eggexact">Do: {info.how}</em>
                          {EGG_FACT[id] && <em className="wm-eggfact">Did you know? {EGG_FACT[id]}</em>}
                          <span className="sr-only" data-egg-act />
                    </span>
                      </button>
                    </li>
                )
              })}
            </ul>
            <p className="wm-eggs-empty" data-wm-empty />
            <p className="wm-eggs-hints" data-wm-hints />
            <p className="wm-eggs-site" data-wm-site />
            <div className="wm-share" data-wm-share-menu hidden>
              <button type="button" data-wm-share-do="native" hidden>Share…</button>
              <button type="button" data-wm-share-do="copy">Copy text</button>
              <button type="button" data-wm-share-do="x">Post on X</button>
              <button type="button" data-wm-share-do="linkedin">LinkedIn</button>
              <button type="button" data-wm-share-do="whatsapp">WhatsApp</button>
              <button type="button" data-wm-share-do="png">Save image card</button>
            </div>
            <div className="wm-eggs-actions">
              <button type="button" data-wm-share aria-expanded="false">Share my result</button>
              <button type="button" data-wm-reset="page">Reset this page</button>
              <button type="button" data-wm-reset="site">Reset all pages</button>
            </div>
            <p className="wm-eggs-foot">Press a row for a hint. Ctrl+Z hides every doodle and resets this page’s count; Ctrl+Shift+Z brings them back.</p>
          </div>
        </div>
        <div className="wm-lenscur" data-wm-lens aria-hidden="true"><LensArt /></div>
        {page !== 'work' && <div className="wm-torch" data-wm-torch aria-hidden="true"><TorchArt /></div>}
      </>
  )
}