/**
 * "The rocket, piece by piece": a docs-only sheet (nothing on the site mounts it). One row, everything standing upright and still; only the exhaust and
 * the parts being shown move. The cells take their turn ONE AFTER ANOTHER on a single 24 s clock, left to right:
 *
 *    0.8 –  3.8 s   FULL STACK   the assembled rocket's engines (stage 1's) switch on and off
 *    4.6 –  7.6 s   STAGE 1      the booster, three engines
 *    8.4 – 11.2 s   STAGE 2      the middle stage, one vacuum bell
 *   12.0 – 14.6 s   STAGE 3      the upper stage and its payload
 *   15.2 – 19.4 s   FAIRING      closed, then swings open (split), then closes again
 *   19.6 – 23.8 s   BREAK-UP     the single-body rocket ignites, then comes apart in place (flash, sparks, smoke, five pieces)
 *
 * The label under each title says what the cell is doing (OFF / IGNITION, CLOSED / SPLIT, WHOLE / IGNITION / BREAK-UP). In the still (reduced-motion) render nothing
 * waits for its turn: every engine is held lit, the fairing is shown closed AND split side by side, and the break-up rocket stands whole with its engine lit.
 * To add a piece, add a cell to CELLS (its title, its window and its drawing); the layout follows. To retime, edit WINDOW.
 */
import type { ReactNode } from 'react'
import { useReducedMotion } from '@/app/components/useReducedMotion'
import { BreakingRocket, StagedRocketPart } from '@/app/components/scenery/illustrations'
import { GLOW, L, WARM } from '@/app/components/scenery/illustrations/core'

export const SHEET_W = 940
export const SHEET_H = 364
const BASE = 216                     // the line every piece stands on
const mono = "'DM Mono', ui-monospace, Menlo, monospace"
const K_FULL = 1.6, K_STAGE = 2.4, K_FAIR = 2.0, K_BREAK = 1.15   // the whole stack is shown smaller than a single stage, so a stage can show its detail

const T = 24                         // the sheet's clock, seconds
const WINDOW = {
    full: [0.8, 3.8], s1: [4.6, 7.6], s2: [8.4, 11.2], s3: [12.0, 14.6],
    fairing: [15.2, 19.4],           // opens at the start (0.8 s), closes again from `shut`
    ignite: [19.6, 20.8], brk: [20.8, 23.8],
} as const
const FAIR = { open: WINDOW.fairing[0], shut: WINDOW.fairing[1] - 0.8 }
type Win = readonly [number, number]

const kt = (...s: number[]) => s.map(v => Math.max(0, Math.min(1, v / T)).toFixed(5)).join(';')
const loop = { dur: `${T}s`, repeatCount: 'indefinite' as const }

/** the break-up rocket's own exhaust: dark until its ignition window, then lit until the rocket breaks (the whole rocket, flame and all, fades at the break) */
const breakFlame = (still: boolean) => (
    <g className="scene-flicker" opacity={still ? 1 : 0}>
        {!still && <animate attributeName="opacity" values="0;0;1;1" keyTimes={kt(0, WINDOW.ignite[0], WINDOW.ignite[0] + 0.25, T)} {...loop} />}
        <path d="M-5.5 0 Q0 32 5.5 0 Z" {...WARM} opacity={0.92} />
        <path d="M-2.8 0 Q0 16 2.8 0 Z" {...GLOW} />
    </g>
)

type Seg = { text: string; from: number; to: number }
/** a label that changes with the cell's state: each segment is on screen from `from` to `to` s of the loop (the segments tile 0 → T) */
function Phases({ cx, y, segs }: { cx: number; y: number; segs: Seg[] }) {
    return (
        <g>
            {segs.map((sg, i) => (
                <text key={i} x={cx} y={y} textAnchor="middle" fontFamily={mono} fontSize={9} letterSpacing={0.6} fill="currentColor" opacity={sg.from === 0 ? 0.65 : 0}>
                    <animate attributeName="opacity" values="0;0;0.9;0.9;0;0" keyTimes={kt(0, sg.from - 0.02, sg.from, sg.to, sg.to + 0.02, T)} {...loop} />
                    {sg.text}
                </text>
            ))}
        </g>
    )
}
const onOff = (w: Win): Seg[] => [{ text: 'OFF', from: 0, to: w[0] }, { text: 'IGNITION', from: w[0], to: w[1] }, { text: 'OFF', from: w[1], to: T }]

type Cell = { title: string; w: number; draw: ReactNode; segs?: Seg[]; sub?: string }

export default function RocketSheet() {
    const still = useReducedMotion()     // true in the still render (tools/still.ts), false in the animated one (tools/live.ts)
    const piece = (part: 's1' | 's2' | 's3' | 'full', k: number, win: Win) => (
        <g transform={`scale(${k})`}>
            {still ? <StagedRocketPart part={part} lit /> : <StagedRocketPart part={part} burn={{ dur: T, on: win[0], off: win[1] }} />}
        </g>
    )
    const fairing = still
        ? (
            // the still cannot wait for its turn, so it shows both states side by side
            <g transform={`scale(${K_FAIR})`}>
                <StagedRocketPart part="fairing" split={0} x={-25} />
                <StagedRocketPart part="fairing" split={1} x={17} />
            </g>
        )
        : <g transform={`scale(${K_FAIR})`}><StagedRocketPart part="fairing" swing={{ dur: T, open: FAIR.open, shut: FAIR.shut }} /></g>

    const CELLS: Cell[] = [
        { title: 'FULL STACK', w: 120, segs: onOff(WINDOW.full), sub: 'IGNITION', draw: piece('full', K_FULL, WINDOW.full) },
        { title: 'STAGE 1 · 3 ENGINES', w: 120, segs: onOff(WINDOW.s1), sub: 'IGNITION', draw: piece('s1', K_STAGE, WINDOW.s1) },
        { title: 'STAGE 2 · VACUUM BELL', w: 120, segs: onOff(WINDOW.s2), sub: 'IGNITION', draw: piece('s2', K_STAGE, WINDOW.s2) },
        { title: 'STAGE 3 · PAYLOAD', w: 120, segs: onOff(WINDOW.s3), sub: 'IGNITION', draw: piece('s3', K_STAGE, WINDOW.s3) },
        {
            title: 'FAIRING', w: 120, sub: 'CLOSED · SPLIT', draw: fairing,
            segs: [{ text: 'CLOSED', from: 0, to: FAIR.open + 0.4 }, { text: 'SPLIT', from: FAIR.open + 0.4, to: WINDOW.fairing[1] - 0.4 }, { text: 'CLOSED', from: WINDOW.fairing[1] - 0.4, to: T }],
        },
        {
            title: 'BREAK-UP', w: 190, sub: 'WHOLE → BREAK-UP',
            segs: [{ text: 'WHOLE', from: 0, to: WINDOW.ignite[0] }, { text: 'IGNITION', from: WINDOW.ignite[0], to: WINDOW.ignite[1] }, { text: 'BREAK-UP', from: WINDOW.ignite[1], to: T }],
            draw: <g transform={`scale(${K_BREAK})`}><BreakingRocket at={WINDOW.brk[0] / T} span={(WINDOW.brk[1] - WINDOW.brk[0]) / T} dur={T} flame={breakFlame(still)} /></g>,
        },
    ]
    const GAP = 22, PAD = 20
    let x = PAD
    const placed = CELLS.map((c, i) => {
        if (i) x += GAP
        const out = { ...c, cx: x + c.w / 2, x0: x }
        x += c.w
        return out
    })

    return (
        <svg width={SHEET_W} height={SHEET_H} viewBox={`0 0 ${SHEET_W} ${SHEET_H}`} style={{ display: 'block' }} aria-hidden="true">
            {placed.map(c => (
                <g key={c.title}>
                    <text x={c.cx} y={22} textAnchor="middle" fontFamily={mono} fontSize={9} letterSpacing={0.7} fill="currentColor" opacity={0.95}>{c.title}</text>
                    <path d={`M${c.x0 + 4} 30 H${c.x0 + c.w - 4}`} {...L} strokeWidth={0.8} opacity={0.35} />
                    {still || !c.segs
                        ? <text x={c.cx} y={46} textAnchor="middle" fontFamily={mono} fontSize={9} letterSpacing={0.6} fill="currentColor" opacity={0.85}>{c.sub}</text>
                        : <Phases cx={c.cx} y={46} segs={c.segs} />}
                    <path d={`M${c.x0} ${BASE} H${c.x0 + c.w}`} {...L} strokeWidth={1} strokeDasharray="2 5" opacity={0.5} />
                    <g transform={`translate(${c.cx} ${BASE})`}>{c.draw}</g>
                </g>
            ))}
        </svg>
    )
}
