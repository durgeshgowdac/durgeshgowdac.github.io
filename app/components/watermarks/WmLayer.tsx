/**
 * One column-pair of watermarks for one section. The layer fills its host (give the host the `wm-host` class so it is
 * positioned) and every mark hangs in the gutter just OUTSIDE the host's left or right edge, so nothing is ever drawn behind text.
 * `bleed` is for full-bleed hosts (the 404 page), where the marks sit in the side margins instead.
 * Desktop only: styles/watermarks.css hides the whole layer below 1280px. Triggers are wired up by WatermarkEngine.
 */
import type { CSSProperties } from 'react'
import { MARKS, type MarkId } from './marks'
import LogoPuzzle from './LogoPuzzle'

export type WmTrigger =
    | { kind: 'hover'; on: string; near?: boolean; keep?: boolean }   // hidden until the pointer is over something matching the selector (near: only the marks level with that element; keep: once revealed it stays, instead of hiding again when the pointer leaves)
    | { kind: 'word'; word: string; off?: string }    // hidden until the word is typed anywhere on the page (and `off` hides it again; several off-words are separated by commas)
    | { kind: 'chain'; from: string }                 // hidden until you click a visible doodle matching the selector
    | { kind: 'konami' }                              // hidden until the Konami code is typed (then it stays)
    | { kind: 'lit' }                                 // hidden until the blacklight (the torch cursor) passes over it
    | { kind: 'click' }                               // visible; clicking the mark itself toggles a hidden part
    | { kind: 'charge' }                              // visible; clicking its slice runs a one-off animation
    | { kind: 'self' }                                // visible; a hidden part reacts to hovering the mark itself
    | { kind: 'tap' }                                 // visible; just clickable (it is the source of a chain)
    | { kind: 'burst'; ms: number; lock?: boolean }   // visible; every click restarts a one-off animation of `ms` (lock: ignore clicks until it has finished)
    | { kind: 'bug' }                                 // hidden bug: hover shows it (magnifier cursor), click catches it
    | { kind: 'cat' }                                 // the box: hover peeks the cat, click snips it (alive, then dead, then alive…), click again (or a few seconds) hides it
    | { kind: 'undo' }                                // the Ctrl+Z key: clicking it presses Ctrl+Z (hides every revealed doodle and resets this page's count)

export type WmItem = {
  id: MarkId
  side: 'l' | 'r'
  /** % down the host */
  top: number
  /** size multiplier on the base size (default 1) */
  k?: number
  /** tilt in degrees */
  r?: number
  /** 0–1: how far across the gutter (0 = hugging the frame, 1 = out towards the page edge); sections only */
  f?: number
  /** % in from the page edge (bleed layers only, e.g. the 404 page) */
  x?: number
  trigger?: WmTrigger
  /** show the mark even though its trigger would normally hide it (e.g. the walkman, which only starts playing) */
  shown?: boolean
  /** small caption printed under the mark; \n starts a new line */
  label?: string
  /** a second caption shown instead of `label` while the mark is switched on (.is-on): the walkman's clue for "pause" while it plays */
  labelOn?: string
}

const HIDDEN_KINDS = new Set(['hover', 'word', 'chain', 'konami'])
const TAP_KINDS = new Set(['click', 'self', 'tap', 'burst', 'bug', 'cat', 'undo'])

export function WmSvg({ id }: { id: MarkId }) {
  return (
      <svg className="wm-svg" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" focusable="false">
        {MARKS[id]}
      </svg>
  )
}

export default function WmLayer({ items, bleed = false }: { items: WmItem[]; bleed?: boolean }) {
  return (
      <div className={`wm-layer${bleed ? ' wm-layer--bleed' : ''}`} aria-hidden="true">
        {items.map((it, i) => {
          const t = it.trigger
          const kind = t?.kind
          const cls = [
            'wm', `wm--${it.side}`, `wm-${it.id}`,
            kind === 'lit' ? 'wm--lit' : kind && HIDDEN_KINDS.has(kind) && !it.shown ? 'wm--hid' : '',
            kind && TAP_KINDS.has(kind) ? 'wm--tap' : '',
          ].filter(Boolean).join(' ')
          const style = { '--wm-top': `${it.top}%`, '--wm-k': it.k ?? 1, '--wm-r': `${it.r ?? 0}deg`, '--wm-f': it.f ?? 0, '--wm-x': `${it.x ?? 6}%` } as CSSProperties
          const key = `${i}-${it.id}-${it.side}`
          if (it.id === 'puzzle') {
            return <span key={key} className={cls} style={style}><LogoPuzzle /></span>
          }
          return (
              <span
                  key={key}
                  className={cls}
                  style={style}
                  data-wm={kind}
                  data-wm-egg={kind ? it.id : undefined}
                  data-wm-on={t?.kind === 'hover' ? t.on : undefined}
                  data-wm-near={t?.kind === 'hover' && t.near ? '1' : undefined}
                  data-wm-keep={t?.kind === 'hover' && t.keep ? '1' : undefined}
                  data-wm-word={t?.kind === 'word' ? t.word : undefined}
                  data-wm-off={t?.kind === 'word' ? t.off : undefined}
                  data-wm-from={t?.kind === 'chain' ? t.from : undefined}
                  data-wm-ms={t?.kind === 'burst' ? t.ms : undefined}
                  data-wm-lock={t?.kind === 'burst' && t.lock ? '1' : undefined}
              >
            <WmSvg id={it.id} />
                {it.label && <span className={it.labelOn ? 'wm-cap wm-cap--off' : 'wm-cap'}>{it.label}</span>}
                {it.labelOn && <span className="wm-cap wm-cap--on">{it.labelOn}</span>}
          </span>
          )
        })}
      </div>
  )
}