'use client'
/**
 * The logo puzzle: the dg + fox logo cut into four JIGSAW pieces (knobs and sockets), scattered down the gutter.
 * Drag them anywhere; put them back together (in any spot, within a small tolerance) and they lock into the whole square.
 * Once solved, dragging any piece moves the whole logo; double-click it, or press Ctrl+Z, to scatter it again.
 * Positions are kept in piece-widths (1 = one tile), so it scales with the mark's size and renders the same on the server and the client.
 * Each piece is the logo clipped to its own jigsaw outline, drawn on a paper-coloured shape that is also the piece's drag handle,
 * so only the piece itself (not the empty box around its knobs) catches the pointer.
 * Desktop only (it lives in a .wm-layer, which is display:none below 1280px).
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react'
import { LOGO_PATHS, LOGO_SIZE } from './logoPaths'

type Piece = { x: number; y: number; r: number }

const H = LOGO_SIZE / 2          // one tile, in logo units
const KNOB = H * 0.3             // room around a tile for the knobs (the knobs stick out ~0.285 of a tile)

// jigsaw edges per piece: [top, right, bottom, left]; 1 = knob out, -1 = socket in, 0 = flat (outer edge).
// Neighbours always agree: piece 0's right knob fits piece 1's left socket, 3's left knob fits 2's right socket, and so on.
const EDGES: Array<[number, number, number, number]> = [
  [0, 1, 1, 0],
  [0, 0, -1, -1],
  [-1, -1, 0, 0],
  [1, 0, 0, 1],
]

/** one edge as path commands, from its start corner to its end corner; (u, v) = (along the edge, out of the piece) in tile fractions */
function edge(map: (u: number, v: number) => [number, number], s: number): string {
  const P = (u: number, v: number) => map(u * H, v * H * s).map(n => n.toFixed(1)).join(' ')
  if (!s) return `L ${P(1, 0)} `
  return (
      `L ${P(0.38, 0)} C ${P(0.42, 0)} ${P(0.44, 0.04)} ${P(0.44, 0.09)} ` +
      `C ${P(0.44, 0.12)} ${P(0.4, 0.12)} ${P(0.4, 0.19)} C ${P(0.4, 0.25)} ${P(0.46, 0.285)} ${P(0.5, 0.285)} ` +
      `C ${P(0.54, 0.285)} ${P(0.6, 0.25)} ${P(0.6, 0.19)} C ${P(0.6, 0.12)} ${P(0.56, 0.12)} ${P(0.56, 0.09)} ` +
      `C ${P(0.56, 0.04)} ${P(0.58, 0)} ${P(0.62, 0)} L ${P(1, 0)} `
  )
}

export const OUTLINES = EDGES.map(([t, r, b, l], i) => {
  const x0 = (i % 2) * H, y0 = Math.floor(i / 2) * H
  return (
      `M ${x0} ${y0} ` +
      edge((u, v) => [x0 + u, y0 - v], t) +                 // top, left → right (out is up)
      edge((u, v) => [x0 + H + v, y0 + u], r) +             // right, top → bottom (out is right)
      edge((u, v) => [x0 + H - u, y0 + H + v], b) +         // bottom, right → left (out is down)
      edge((u, v) => [x0 - v, y0 + H - u], l) +             // left, bottom → top (out is left)
      'Z'
  )
})

// scattered starting spots (none of them forms a pair)
const SCATTER: Piece[] = [
  { x: 0.1, y: 2.4, r: -7 },
  { x: 0.95, y: 1.2, r: 5 },
  { x: 0.0, y: 0.0, r: 8 },
  { x: 1.0, y: 3.4, r: -5 },
]
const TOL = 0.24   // how close (in tiles) the four have to be to count as put together

export default function LogoPuzzle() {
  const uid = useId().replace(/:/g, '')
  const box = useRef<HTMLSpanElement>(null)
  const drag = useRef<{ i: number; sx: number; sy: number; s: number; start: Piece[] } | null>(null)
  const [pieces, setPieces] = useState<Piece[]>(SCATTER)
  const [solved, setSolved] = useState(false)
  const [snap, setSnap] = useState(false)       // glide (true) or follow the pointer (false)
  const [front, setFront] = useState<number[]>([0, 1, 2, 3])
  const live = useRef({ pieces, solved })       // always the latest, for the undo/redo listeners below
  useEffect(() => { live.current = { pieces, solved } }, [pieces, solved])
  const saved = useRef<{ pieces: Piece[]; solved: boolean } | null>(null)   // what an undo scattered, for Ctrl+Shift+Z

  const scatter = () => { setSnap(true); setSolved(false); setPieces(SCATTER) }

  // Ctrl+Z (the engine's undo) scatters the logo again (remembering it when there was something to undo); Ctrl+Shift+Z puts it back
  useEffect(() => {
    const onReset = (e: Event) => {
      if ((e as CustomEvent<{ snapshot?: boolean }>).detail?.snapshot) saved.current = { pieces: live.current.pieces, solved: live.current.solved }
      scatter()
    }
    const onRedo = () => {
      const s = saved.current
      if (!s) return
      saved.current = null
      setSnap(true)
      setSolved(s.solved)
      setPieces(s.pieces)
    }
    window.addEventListener('wm:reset', onReset)
    window.addEventListener('wm:redo', onRedo)
    return () => { window.removeEventListener('wm:reset', onReset); window.removeEventListener('wm:redo', onRedo) }
  }, [])

  const down = (e: RPointerEvent<SVGPathElement>, i: number) => {
    const s = (box.current?.offsetWidth ?? 100) / 2
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { i, sx: e.clientX, sy: e.clientY, s, start: pieces }
    setSnap(false)
    setFront(f => [...f.filter(k => k !== i), i])
    if (!solved) setPieces(p => p.map((q, k) => (k === i ? { ...q, r: 0 } : q)))
  }

  const move = (e: RPointerEvent<SVGPathElement>) => {
    const d = drag.current
    if (!d) return
    const dx = (e.clientX - d.sx) / d.s, dy = (e.clientY - d.sy) / d.s
    setPieces(d.start.map((q, k) => (solved || k === d.i ? { ...q, x: q.x + dx, y: q.y + dy, r: solved ? 0 : k === d.i ? 0 : q.r } : q)))
  }

  const up = () => {
    if (!drag.current) return
    drag.current = null
    if (solved) return
    // are the four where they would be in the finished square (all shifted by the same amount)?
    const v = pieces.map((q, k) => ({ x: q.x - (k % 2), y: q.y - Math.floor(k / 2) }))
    const mx = v.reduce((a, q) => a + q.x, 0) / 4
    const my = v.reduce((a, q) => a + q.y, 0) / 4
    if (!v.every(q => Math.abs(q.x - mx) <= TOL && Math.abs(q.y - my) <= TOL)) return
    setSnap(true)
    setSolved(true)
    setPieces(pieces.map((_, k) => ({ x: (k % 2) + mx, y: Math.floor(k / 2) + my, r: 0 })))
    window.dispatchEvent(new CustomEvent('wm:found', { detail: 'puzzle' }))
  }

  return (
      <span ref={box} className={`wm-pzbox${solved ? ' is-solved' : ''}${snap ? ' is-snap' : ''}`} onDoubleClick={scatter}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <g id={`wm-logo-${uid}`}>
            {LOGO_PATHS.map((p, k) => (
                <path key={k} d={p.d} fill={p.fill} fillRule="evenodd" stroke={p.stroke} strokeWidth={p.sw} strokeLinejoin="round" />
            ))}
          </g>
        </defs>
      </svg>
        {pieces.map((q, i) => {
          const cid = `wm-clip-${uid}-${i}`
          const x0 = (i % 2) * H, y0 = Math.floor(i / 2) * H
          return (
              <span key={i} className="wm-pz" style={{ '--px': q.x, '--py': q.y, '--pr': `${q.r}deg`, zIndex: front.indexOf(i) + 1 } as CSSProperties}>
            <svg className="wm-pz-svg" viewBox={`${x0 - KNOB} ${y0 - KNOB} ${H + 2 * KNOB} ${H + 2 * KNOB}`} aria-hidden="true">
              <defs><clipPath id={cid}><path d={OUTLINES[i]} /></clipPath></defs>
              <path
                  className="wm-pz-edge"
                  d={OUTLINES[i]}
                  onPointerDown={e => down(e, i)}
                  onPointerMove={move}
                  onPointerUp={up}
                  onPointerCancel={up}
              />
              <g clipPath={`url(#${cid})`} style={{ pointerEvents: 'none' }}>
                <use href={`#wm-logo-${uid}`} />
              </g>
            </svg>
          </span>
          )
        })}
    </span>
  )
}