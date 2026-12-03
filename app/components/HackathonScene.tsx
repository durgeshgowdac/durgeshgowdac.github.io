'use client'

import { createContext, useContext, useId, type ReactNode } from 'react'
import { BubbleShape } from '@/app/components/scenery/bubbleKit'
import {
    Aang, AangMeditate, MeditationRock, AangAvatarState, CabbageMerchant, Cabbage, StallPosts, StallRoof, StallBed, StallLegs, StallShafts, StallWheel, HEAP, Sokka, Toph, Katara, Zuko, Iroh, Momo, Glider, Cloud, Bird, Sun, Stars, Nebula, Sparkle, Crater, Firefly, Dipper, Mabel, Stan, Soos, Ford, BillCipher, UniversePortal, Console, MysteryShack, GfGnome, GfMushroom, GfEye, gfScale, GfForest, GfLamp, GfBoulder, GfGrass, GfMist, PORTAL_CY, PORTAL_GLYPHS,
    L, F, GLOW, WARM,
} from '@/app/components/scenery/illustrations'
import { SHADE, Halo } from '@/app/components/scenery/illustrations/core'
import { AV_YELLOW, AV_BOOT, AV_TRIM } from '@/app/components/scenery/illustrations/avatarPalette'

/**
 * Ch.02 "Building Under Pressure" — the two strips (780 × 150, drawn in the full frame, ground at y = 134).
 *
 *   Nature  "Four Elements, One Deadline" (42 s): a solar eclipse creeps across the sky from the very first seconds (the sun sits where the Space strip's moon does) and the light drains out of the day while
 *           Sokka reads a scroll beside the submarine blueprint (Momo perched on the board), Katara and Zuko practise water against fire at an unhurried pace — she draws
 *           water from her waterskin before every move, and there is a beat of stillness before each strike — while Iroh breathes a little fire over his tea,
 *           Toph stomps and lifts the very rock Aang sits on (a beetle was under it), and Aang rises into the Avatar State at totality: chips of that rock fly into orbit round him,
 *           and the very water and fire Katara and Zuko were bending are drawn out of their hands in one unbroken stream each and wound into rings inside a sphere of air;
 *           then it lets go and he settles: lunch. Cai the cabbage merchant minds his stall at the right edge; everything floats in the Avatar State and, when it lets go, his
 *           stall comes down in pieces — and the last word is his. Every speech bubble stays up for its reading time and never overlaps another.
 *   Space   "Portal Under Pressure" (Gravity Falls, 28 s): the Universe Portal charges in a night clearing while Bill Cipher, the deadline, floats closer.
 *           Dipper reads Journal 3, Stan whacks the console, Soos hammers a junction box, Mabel throws glitter in; the ring closes and Ford steps out.
 *           A watching eye-moon and Bill's own eye follow whoever is speaking. Every speech bubble stays up for at least (characters ÷ 14) + 1 seconds.
 *           A garden gnome peeks out from behind a giant toadstool at the clearing (its eyes follow the speakers too), ducks behind the stem while Bill looms
 *           and pops back out when Ford steps through. The Mystery Shack stands at the right edge, drawn after the title-card art.
 *
 * Each world loops on ONE SMIL clock (every <animate*> uses its world's loop length, repeatCount = indefinite, keyed in seconds below), so the
 * scenes survive the theme switch (useScenePlayback restarts the visible world's clock). Reduced motion freezes both on a finale
 * frame (FREEZE seconds in): the same keyframes, sampled once.
 */
const DUR = 14
const G = 134                                   // the ground line
const FREEZE_SPACE = 21.8                       // Ford has stepped out of the open portal, waving; the vortex is spinning; Bill looms; the gnome is back out

const r2 = (n: number) => Math.round(n * 100) / 100

type Pts = number[][]                           // [seconds, value…]
/** keyframes sorted, first at 0 and last at the loop length, so every SMIL track starts at 0 and ends at 1 */
function norm(pts: Pts, dur: number = DUR): Pts {
    const a = pts.map(p => [...p])
    for (let i = 1; i < a.length; i++) if (a[i][0] < a[i - 1][0]) a[i][0] = a[i - 1][0]     // SMIL ignores a track whose keyTimes run backwards
    if (a[0][0] > 0) a.unshift([0, ...a[0].slice(1)])
    const l = a[a.length - 1]
    if (l[0] < dur) a.push([dur, ...l.slice(1)])
    return a
}
const kt = (a: Pts, dur: number = DUR) => a.map(p => Math.round((p[0] / dur) * 10000) / 10000).join(';')
const splines = (n: number) => Array(Math.max(n - 1, 0)).fill('0.45 0 0.55 1').join(';')
/** the value(s) of a track at time t (linear between keyframes) */
function sample(pts: Pts, t: number, dur: number = DUR): number[] {
    const a = norm(pts, dur)
    for (let i = 1; i < a.length; i++) {
        if (t <= a[i][0]) {
            const f = a[i][0] === a[i - 1][0] ? 1 : (t - a[i - 1][0]) / (a[i][0] - a[i - 1][0])
            return a[i].slice(1).map((v, j) => r2(a[i - 1][j + 1] + (v - a[i - 1][j + 1]) * f))
        }
    }
    return a[a.length - 1].slice(1)
}

/** null = play; a number = the reduced-motion frame to hold (seconds into the loop) */
const Frozen = createContext<number | null>(null)
/** the loop length of the world being drawn (Space: 28 s, Nature: 48 s) — every SMIL track below runs on it */
const DurCtx = createContext<number>(DUR)
const useClock = () => ({ dur: `${useContext(DurCtx)}s`, repeatCount: 'indefinite' as const })

function Fade({ pts, children }: { pts: Pts; children: ReactNode }) {
    const fz = useContext(Frozen)
    const dur = useContext(DurCtx)
    const clock = useClock()
    if (fz !== null) return <g opacity={sample(pts, fz, dur)[0]}>{children}</g>
    const a = norm(pts, dur)
    return (
        <g opacity={a[0][1]}>
            <animate attributeName="opacity" {...clock} keyTimes={kt(a, dur)} values={a.map(p => p[1]).join(';')} />
            {children}
        </g>
    )
}
/** a track of numbers fed to one transform: translate [t, x, y] · rotate [t, deg(, cx, cy)] · scale [t, sx, sy] */
function Tr({ type, pts, smooth = false, children }: { type: 'translate' | 'rotate' | 'scale'; pts: Pts; smooth?: boolean; children: ReactNode }) {
    const fz = useContext(Frozen)
    const dur = useContext(DurCtx)
    const clock = useClock()
    if (fz !== null) return <g transform={`${type}(${sample(pts, fz, dur).join(' ')})`}>{children}</g>
    const a = norm(pts, dur)
    return (
        <g>
            <animateTransform attributeName="transform" type={type} {...clock} keyTimes={kt(a, dur)} values={a.map(p => p.slice(1).join(' ')).join(';')}
                              {...(smooth ? { calcMode: 'spline' as const, keySplines: splines(a.length) } : {})} />
            {children}
        </g>
    )
}
/** a presentation attribute on the element it sits in (stroke-dashoffset …) */
function Attr({ name, pts }: { name: string; pts: Pts }) {
    const fz = useContext(Frozen)
    const dur = useContext(DurCtx)
    const clock = useClock()
    if (fz !== null) return null
    const a = norm(pts, dur)
    return <animate attributeName={name} {...clock} keyTimes={kt(a, dur)} values={a.map(p => p[1]).join(';')} />
}
const Live = ({ children }: { children: ReactNode }) => (useContext(Frozen) === null ? <>{children}</> : null)

/* ───────── speech bubbles (the shared bubble kit), sized from their lines ───────── */
function Say({ cx, y0, lines, tip, fs = 8.4, pts, tailAt, side = 'bottom' }: { cx: number; y0: number; lines: string[]; tip: [number, number]; fs?: number; pts: Pts; tailAt?: number; side?: 'bottom' | 'top' | 'left' | 'right' }) {
    const cw = fs * 0.54
    const w = Math.max(...lines.map(l => l.length)) * cw + 15
    const h = 9 + fs + (lines.length - 1) * fs * 1.32 + 3
    const x0 = Math.min(Math.max(cx - w / 2, 4), 776 - w)
    return (
        <Fade pts={pts}>
            <BubbleShape x0={r2(x0)} y0={y0} x1={r2(x0 + w)} y1={r2(y0 + h)} tail={{ side, at: tailAt ?? tip[0], tip, half: 6 }} />
            {lines.map((l, i) => (
                <text key={i} className="bub-text" x={r2(x0 + w / 2)} y={r2(y0 + 4.5 + fs + i * fs * 1.32)} textAnchor="middle" fontSize={fs} fontFamily="inherit"
                      textLength={r2(l.length * cw)} lengthAdjust="spacingAndGlyphs">{l}</text>
            ))}
        </Fade>
    )
}
/** a window of visibility: in at a, full from a + 0.25, out from b − 0.25 */
const win = (a: number, b: number, end: number = DUR): Pts => [[0, 0], [a, 0], [a + 0.25, 1], [b - 0.25, 1], [b, 0], [end, 0]]

/* ───────── ground, shared by both worlds (the same two ridges the other strips use, lowered into the 150-tall frame) ───────── */
const RIDGE_FAR = 'M0 100 V64 C60 50 120 68 180 58 S300 44 360 54 V100 Z'
const RIDGE_MID = 'M0 100 V80 C80 68 160 84 240 76 S330 70 360 72 V100 Z'
/** an edgeless warm band along the horizon: stacked translucent ellipses (the group's opacity is animated by the caller) */
function HorizonGlow({ cx, rx = 330 }: { cx: number; rx?: number }) {
    return (
        <g fill="var(--scene-glow)" stroke="none">
            {[1, 0.82, 0.64, 0.46].map((k, i) => <ellipse key={i} cx={cx} cy={130 - i * 3} rx={rx * k} ry={46 * k} opacity={0.2} />)}
        </g>
    )
}
function Land() {
    return (
        <>
            <g transform={`translate(0 50) scale(${780 / 360} 1)`}>
                <path d={RIDGE_FAR} className="sc-far" />
                <path d={RIDGE_MID} className="sc-mid" />
                <path d={RIDGE_MID} {...L} strokeWidth={1} opacity={0.4} vectorEffect="non-scaling-stroke" />
            </g>
            <rect x={0} y={G - 1} width={780} height={150 - G + 1} className="sc-mid" />
            <path d={`M0 ${G - 1} H780`} {...L} strokeWidth={1} opacity={0.45} />
        </>
    )
}

/* ═════════════════════════════ NATURE ═════════════════════════════ */
/*  "Four Elements, One Deadline" — a 30 s loop, one beat after another, left to right. Every speech bubble gets its reading time (see `dwell`)
    and never overlaps another bubble; the action around it is timed to that.
      0–5      Sokka pencils the plan on his blueprint board (Momo, perched on top, does not move a muscle)
      4.8–8.4  Katara swirls a ribbon of water, then aims it
      8.6–21   Katara and Zuko practise, seven exchanges: she draws water from her waterskin and moves it the way tai chi does (steps back as she pulls, rolls forward as she
                thrusts, then the water goes back into the skin); he coils, lunges and strikes the way Northern Shaolin does (the fire is made by the strike and burns out within a few strides)
      14–15    Iroh breathes a short jet of fire over his cup to warm the tea (no table: it is only him, his cup and his tea)
      17–21.5  Toph stomps; the rock Aang sits on rises under him (a beetle was under it) and shakes with her strain
      20.4–26.4 Aang glows, lifts off his rock; chips of the rock fly off into orbit round him; Katara and Zuko raise their hands and the water
                and fire they were bending flow out of them, in one stream each, into rings round him, all inside a sphere of air (the Sozin's Comet finale);
                then it all lets go
      26–30    he settles back down: "D-Day: survived. Demo: done. Comet handled. Who wants lunch?"                                                           */
const ND = 48                                  // a multiple of 6: the stone orbit (6 s a turn) must be at the same phase every loop, so the flying chips land on it
const FREEZE_NATURE = 24.8                      // the peak of the Avatar State: Aang aloft, ringed by air, water, fire and stone
const winN = (a: number, b: number): Pts => win(a, b, ND)
const WATER = 'color-mix(in srgb, var(--sc-panel) 80%, var(--sc-glass))'
const LIT = 'color-mix(in srgb, var(--sc-glass) 55%, var(--sc-snow))'
const BLUEPRINT = 'color-mix(in srgb, var(--sc-panel) 52%, var(--scene-fill))'
const STONE = 'color-mix(in srgb, var(--sc-line) 14%, var(--sc-cloud))'
const SOIL = 'color-mix(in srgb, var(--sc-trunk) 78%, var(--sc-mid))'
const FLAME = 'var(--sc-flame)'
const FOREHEAD = 'M-1 -48.2 V-45.6 L-2.9 -45.6 L0 -42 L2.9 -45.6 L1 -45.6 V-48.2 Z'

/** Where everyone stands. Three depth rows give the strip its depth: the back row is higher up the ground and smaller, the front row lower and bigger (a 1 % size change
 *  per pixel of ground). Every size follows the characters' real relative heights — fan estimates, the show gives no official figures: Aang 137 cm (4'6") · Katara 150 ·
 *  Sokka 160 · Zuko 162 · Toph 113 (3'8½") · Iroh 173 (5'8", seated, in proportion to Aang seated) · Momo ≈ 30 — at one scale for all, 0.42 px per cm (each sprite's
 *  native height was measured, so Aang stays at 1:1 and the Avatar State rings still fit him). Cai is a short old man (≈155 cm). */
const PX_CM = 0.42
const ROW = { back: G - 7, mid: G, front: G + 7 }
const depth = (y: number) => r2(1 + (y - G) * 0.01)
const fit = (cm: number, native: number, y: number) => r2(((cm * PX_CM) / native) * depth(y))
const SOK_S = fit(160, 77.6, ROW.back), BRD_S = r2(0.85 * depth(ROW.back)), IRO_S = r2(((173 * 48.7) / 137 / 62.2) * depth(ROW.back))
const CAST = {
    sokka: { x: 40, y: ROW.back, s: SOK_S, h: 77.6 },
    // the board stands beside Sokka
    board: { x: 82, y: ROW.back, s: BRD_S, h: 76 },
    momo: { x: 82, y: r2(ROW.back - 76 * BRD_S), s: r2(0.5 * depth(ROW.back)), h: 29.6 },
    katara: { x: 150, y: ROW.mid, s: fit(150, 67.7, ROW.mid), h: 67.7 },
    zuko: { x: 258, y: ROW.mid, s: fit(162, 73.1, ROW.mid), h: 73.1 },
    iroh: { x: 352, y: ROW.back, s: IRO_S, h: 62.2 },
    aang: { x: 462, y: ROW.mid, s: 1, h: 48.7 },
    toph: { x: 572, y: ROW.front, s: fit(113, 60.7, ROW.front), h: 60.7 },
    // Cai (155 cm) stands next to his stall, on its left; the stall is drawn 1:1 with him (its bed is at his hip)
    cai: { x: 652, y: ROW.back, s: fit(155, 68, ROW.back), h: 68 },
    stall: { x: 724, y: ROW.back, s: depth(ROW.back) },
}
const X = { sokka: CAST.sokka.x, board: CAST.board.x, katara: CAST.katara.x, zuko: CAST.zuko.x, iroh: CAST.iroh.x, aang: CAST.aang.x, toph: CAST.toph.x, cai: CAST.cai.x, stall: CAST.stall.x }
/** a point in a character's own frame (lx, ly), in the strip */
const at = (c: { x: number; y: number; s: number }, lx: number, ly: number): [number, number] => [r2(c.x + c.s * lx), r2(c.y + c.s * ly)]
/** where hands are: Katara's and Zuko's while they aim at each other (arms level), and when they raise them for Aang (arms up); Iroh's cup */
const KAT_AIM = at(CAST.katara, 24.9, -47.2), ZUK_AIM = at(CAST.zuko, -30, -50.2)
const KAT_UP = at(CAST.katara, 14.7, -64.4), ZUK_UP = at(CAST.zuko, -13.6, -76.1)
const CUP = at(CAST.iroh, -24.7, -40.4)
/** where the water meets the flame: halfway between their hands (the flame is drawn long enough to reach it) */
const CLASH: [number, number] = [r2((KAT_AIM[0] + ZUK_AIM[0]) / 2), r2((KAT_AIM[1] + ZUK_AIM[1]) / 2)]
const FLAME_K = r2(Math.max(0.85, (ZUK_AIM[0] - CLASH[0]) / 25))
/** the tail of each speech bubble points a little above its speaker's head, and the bubble sits above that */
const TIP = {
    sokka: r2(CAST.sokka.y - CAST.sokka.s * 74 - 7), katara: r2(CAST.katara.y - CAST.katara.s * CAST.katara.h - 7), zuko: r2(CAST.zuko.y - CAST.zuko.s * CAST.zuko.h - 7),
    iroh: r2(CAST.iroh.y - CAST.iroh.s * CAST.iroh.h - 7), toph: r2(CAST.toph.y - CAST.toph.s * CAST.toph.h - 7), cai: r2(CAST.cai.y - CAST.cai.s * CAST.cai.h - 7),
}
const bubY = (lines: string[], tip: number) => Math.round(tip - (9 + 8.4 + (lines.length - 1) * 8.4 * 1.32 + 3) - 10)
/** Toph's arms, as angles for her LEFT arm (the right mirrors it): the stomp drops them, the lift raises them from the shoulder and the elbow, a strain-tremble, the throw snaps them forward */
const TOPH_UPPER: [number, number][] = [[0, 0], [16.5, 0], [17.0, -18], [17.6, -8], [18.3, 38], [19.6, 108], [19.9, 104], [20.4, 110], [20.9, 105], [21.4, 108], [21.55, 108], [21.8, 62], [22.4, 50], [23.3, 0]]
const TOPH_FORE: [number, number][] = [[0, 0], [16.5, 0], [17.0, -10], [17.6, -4], [18.3, 16], [19.6, 122], [20.4, 125], [21.4, 121], [21.55, 121], [21.8, 30], [22.4, 22], [23.3, 0]]

/** what each bubble says, when it opens, and how long it stays: a second to notice it plus ~3 words a second, never under 2.6 s.
 *  Each opens after the one before has closed (the actions below are keyed to these). */
const LINES = {
    sokka: ['D-Day is noon. Sozin’s', 'comet arrives, demo starts.', 'Nothing’s built.'],
    katara: ['Stop planning, Sokka.', 'Start building.'],
    zuko: ['I didn’t get banished', 'for a late demo.'],
    iroh: ['Every great plan needs', 'a break, nephew.', 'Preferably with tea.'],
    toph: ['Bug was under this rock,', 'Snoozles. Mission ready,', 'Twinkletoes.'],
    aang: ['D-Day: survived. Demo: done.', 'Comet handled. Who wants lunch?'],
    cai: ['My cabbages!'],
    aang2: ['Whoops! Instant coleslaw!', 'Sorry!'],
    cai2: ['Oh, forget it.'],
}
const SAY_AT = { sokka: 0.5, katara: 5.4, zuko: 8.8, iroh: 12.8, toph: 17.4, aang: 29.2, cai: 33.4, aang2: 36.2, cai2: 39.0 }
const dwell = (lines: string[]) => Math.max(2.6, 1 + lines.join(' ').split(/\s+/).length * 0.32)
const sayWin = (k: keyof typeof LINES): Pts => winN(SAY_AT[k], SAY_AT[k] + dwell(LINES[k]))

/** The eclipse, in the order the finale goes: the moon creeps across the sun from ≈ 2 s and covers it completely at 17.6 s (totality: dark sky, corona, stars); Sozin's comet then
 *  crosses the dark sky (18.7 → 21.3 s) and leaves the strip, the sky turning the dusky red of the finale; the Avatar State takes Aang at 21.6 s; the moon only moves on at 26.3 s and the
 *  day comes back. The sun hangs where the Space strip's moon does (330, 26). */
const ECL: [number, number] = [330, 26]
const SUN_R = 15                                                          // the sun is a plain disc the size of the Space strip's moon (GfEye, r 15), and the moon is exactly that size
const MOON_R = SUN_R
const T_TOTAL = 17.6
const MOON: Pts = [[0, 34, 4], [1.5, 30, 3.6], [T_TOTAL, 0, 0], [28.7, 0, 0], [32.0, -34, -3]]     // it comes in from the RIGHT (the sun's western edge is touched first) and leaves to the LEFT, as the real Moon does
const DUSK = 'color-mix(in srgb, var(--sc-panel) 24%, color-mix(in srgb, var(--sc-accent) 30%, black))'
const DIM: Pts = [[0, 0], [2.5, 0], [8, 0.06], [12, 0.14], [15, 0.3], [17.0, 0.55], [T_TOTAL, 0.7], [28.6, 0.7], [29.3, 0.28], [31.2, 0.08], [33.9, 0]]
const NATURE_SKY: Pts = [[0, 0.05], [10, 0.15], [15, 0.5], [T_TOTAL, 1], [29.2, 1], [31.4, 0.3], [33.9, 0.05]]
const AMBIENT: Pts = [[0, 0], [3, 0], [12, 0.06], [T_TOTAL, 0.16], [28.8, 0.16], [31.4, 0.04], [33.9, 0]]
/** the comet's red sky: it tints the whole sky (pink at first, then crimson) from the comet's arrival until after the Avatar State */
const SKY_RED: Pts = [[0, 0], [18.2, 0], [19.6, 0.34], [21.6, 0.5], [28.6, 0.5], [31.2, 0.2], [33.9, 0]]
/** Sozin's comet: a fireball with a long tail of flame, in over the top of the strip just right of the sun and out through the right edge */
const T_C0 = 18.7, T_C1 = 21.3
const COMET: Pts = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [r2(T_C0 + u * (T_C1 - T_C0)), r2(372 + 450 * u), r2(-18 + 80 * Math.pow(u, 1.15))] })
const hash = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v) }
const RA = 42.1                                  // everything rebuilds, unseen, from here (RA + 0.65), and fades back in by RA + 1.6
const MOON_FILL = 'color-mix(in srgb, var(--sc-door) 35%, black)'

/** a tail of flame from the origin back along −x: ragged top and bottom edges, narrowing to a point */
function tailPath(len: number, w: number, wob: number, seed: number) {
    const n = 9, top: string[] = [], bot: string[] = []
    for (let i = 0; i <= n; i++) {
        const u = i / n, x = -len * u, h = w * (1 - u) ** 0.9
        const a = Math.sin((i + seed) * 2.1) * wob * (1 - u * 0.4), b = Math.sin((i + seed) * 1.7 + 1) * wob * (1 - u * 0.4)
        top.push(`${r2(x)} ${r2(-h + a)}`); bot.push(`${r2(x)} ${r2(h + b)}`)
    }
    return `M${top.join(' L')} L${-len - 8} 0 L${bot.reverse().join(' L')} Z`
}
const TAIL_O = tailPath(190, 17, 3, 0), TAIL_M = tailPath(158, 12, 2.4, 2), TAIL_I = tailPath(118, 7.4, 1.6, 4), TAIL_C = tailPath(70, 3.2, 0.8, 1)
/** Sozin's comet: a bright fireball and a long tail of flame, heading right and a little down (the tail trails up-left), its sparks shed along it */
function Comet() {
    return (
        <Fade pts={[[0, 0], [T_C0 - 0.05, 0], [T_C0, 1], [T_C1, 1], [T_C1 + 0.05, 0], [ND, 0]]}>
            <Tr type="translate" pts={COMET}>
                <g transform="rotate(10)">
                    <Live><animateTransform attributeName="transform" type="scale" values="1 1;1.05 0.9;0.97 1.08;1 1" dur="0.5s" repeatCount="indefinite" /></Live>
                    <path d={TAIL_O} fill="var(--sc-accent)" stroke={OUT_F} strokeWidth={1} strokeLinejoin="round" opacity={0.85} />
                    <path d={TAIL_M} fill={FLAME} stroke="none" />
                    <path d={TAIL_I} fill="var(--scene-glow)" stroke="none" />
                    <path d={TAIL_C} fill="var(--sc-snow)" stroke="none" opacity={0.9} />
                </g>
                {[[-40, -15, 1.8], [-76, 14, 1.4], [-110, -12, 1.6], [-142, 12, 1.2], [-60, 20, 1.3], [-126, -20, 1.1]].map(([x, y, r], i) => (
                    <circle key={i} cx={x} cy={y} r={r} fill="var(--scene-glow)" stroke="none">
                        <Live><animate attributeName="opacity" values="1;0.2;1" dur={`${0.35 + i * 0.07}s`} repeatCount="indefinite" /></Live>
                    </circle>
                ))}
                <circle r={20} {...GLOW} opacity={0.3} />
                <circle r={12} {...GLOW} opacity={0.5} />
                <circle r={6.8} fill={FLAME} stroke={OUT_F} strokeWidth={1.1} />
                <circle r={4.2} {...GLOW} />
                <circle cx={-1} cy={-1} r={2} fill="var(--sc-snow)" stroke="none" />
            </Tr>
        </Fade>
    )
}

/** long streaky clouds as in the finale sky (mauve and pink while the eclipse deepens, orange and red under the comet), drifting very slowly */
const STREAKS: [number, number, number, number][] = [[110, 36, 1.5, 0], [300, 64, 1.1, 1], [470, 20, 1.4, 0], [620, 54, 1.8, 1], [730, 28, 1.1, 0], [30, 72, 1.3, 1], [220, 14, 1, 1], [540, 78, 1.2, 0]]
function SkyStreaks() {
    return (
        <Fade pts={[[0, 0], [8, 0], [15, 0.4], [18.6, 0.85], [28.6, 0.9], [31.4, 0.3], [33.9, 0]]}>
            {STREAKS.map(([x, y, k, tone], i) => (
                <g key={i} transform={`translate(${x} ${y}) scale(${k} ${k * 0.8})`}>
                    <Live><animateTransform attributeName="transform" type="translate" values={`0 0;${i % 2 ? -16 : 16} 0;0 0`} dur={`${46 + i * 7}s`} repeatCount="indefinite" additive="sum" /></Live>
                    <path d="M-72 0 C-44 -9 8 -13 76 -4 C42 2 -8 6 -72 3 Z" fill={tone ? 'color-mix(in srgb, var(--sc-accent) 42%, var(--sc-snow))' : 'color-mix(in srgb, var(--scene-glow) 55%, var(--sc-flame))'} stroke="none" opacity={0.6} />
                    <path d="M-50 6 C-20 2 20 1 58 4 C24 8 -18 9 -50 6 Z" fill={tone ? 'color-mix(in srgb, var(--sc-accent) 60%, black)' : 'color-mix(in srgb, var(--sc-flame) 70%, black)'} stroke="none" opacity={0.35} />
                </g>
            ))}
        </Fade>
    )
}

/** the last bead of the sun at the edge of the moon: a bright dot with a four-point flare */
function DiamondBead({ x, y }: { x: number; y: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle r={7} {...GLOW} opacity={0.35} />
            <path d="M0 -8 L1.3 -1.3 L8 0 L1.3 1.3 L0 8 L-1.3 1.3 L-8 0 L-1.3 -1.3 Z" fill="var(--sc-snow)" stroke="none" />
            <circle r={2.2} fill="var(--sc-snow)" stroke="none" />
        </g>
    )
}

/** Sokka's blueprint board: the submarine plan — a fish-shaped hull (eye, gill stripes, tail fin) with two little figures aboard, a big arrow pointing down at it, waves above,
 *  a small fish either side and a crab below. Momo sits on top (a separate figure). */
function Board({ x, y, s }: { x: number; y: number; s: number }) {
    const waves = 'M-26 -68.6 ' + Array.from({ length: 10 }, () => 'a2.6 3.2 0 0 1 5.2 0').join(' ')
    const ink = { ...L, strokeWidth: 0.9 }
    const fish = (fx: number, fy: number, dir: 1 | -1) => (
        <g transform={`translate(${fx} ${fy}) scale(${dir} 1)`}>
            <ellipse rx={2.4} ry={1.3} fill="none" stroke="currentColor" strokeWidth={0.9} />
            <path d="M2.2 0 L4 -1.3 V1.3 Z" fill="none" stroke="currentColor" strokeWidth={0.8} strokeLinejoin="round" />
            <circle cx={-1} cy={-0.2} r={0.35} fill="currentColor" stroke="none" />
        </g>
    )
    return (
        <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d="M-20 0 L-15 -36 M20 0 L15 -36 M0 0 V-34" {...L} strokeWidth={1.3} />
            <rect x={-28} y={-76} width={56} height={42} rx={2} {...F} fill={BLUEPRINT} />
            <path d="M-28 -62 H28 M-28 -48 H28 M-14 -76 V-34 M0 -76 V-34 M14 -76 V-34" {...L} strokeWidth={0.4} opacity={0.22} />
            {/* waves, and the arrow pointing down at the boat */}
            <path d={waves} {...L} strokeWidth={1.1} />
            <path d="M7 -70.4 V-64.8" {...L} strokeWidth={1.8} />
            <path d="M3.6 -65.6 L7 -61.2 L10.4 -65.6 Z" fill="currentColor" stroke="currentColor" strokeWidth={0.6} strokeLinejoin="round" />
            {/* the hull: a fat fish, tail fin up at the right, an eye and three gill stripes */}
            <path d="M-14.5 -49.5 C-14.5 -58.5 -2 -61.6 10.5 -59.6 C14 -59 16.5 -58 18.5 -56.6 L18.5 -61.4 L23.6 -58.8 L21.2 -55.6 C21.4 -53 20.2 -51 18 -49.6 C8 -42.4 -13.6 -42 -14.5 -49.5 Z" {...L} strokeWidth={1.5} fill="var(--sc-snow)" fillOpacity={0.35} />
            <circle cx={-9.4} cy={-53.2} r={2.1} fill="var(--sc-snow)" stroke="currentColor" strokeWidth={1.2} />
            <circle cx={-9.4} cy={-53.2} r={0.8} fill="currentColor" stroke="none" />
            <path d="M-12.6 -46.6 L-4.6 -44.4 M-12.8 -48.2 L-2.6 -45.4 M-12.4 -49.8 L0.4 -46.4" {...L} strokeWidth={1} />
            {/* two figures aboard */}
            <circle cx={-0.5} cy={-55.4} r={1.2} fill="none" stroke="currentColor" strokeWidth={0.9} />
            <path d="M-0.5 -54.2 V-50 M-3.6 -52.8 L2.6 -53 M-3.6 -52.8 L-4.8 -56.4 M-0.5 -50 L-2.2 -47 M-0.5 -50 L1.2 -47" {...ink} />
            <circle cx={8.4} cy={-55.6} r={1.2} fill="none" stroke="currentColor" strokeWidth={0.9} />
            <path d="M6.8 -57.2 H10 M8.4 -54.4 V-50.2 M5.4 -53.2 L11.4 -52.6 M8.4 -50.2 L6.8 -47.2 M8.4 -50.2 L10 -47.2" {...ink} />
            {fish(-21, -52, 1)}{fish(23.6, -46.2, -1)}
            {/* the crab */}
            <g transform="translate(6.5 -40)">
                <ellipse rx={2.6} ry={1.5} fill="none" stroke="currentColor" strokeWidth={0.9} />
                <path d="M-2.4 -1 L-4.4 -2.8 M2.4 -1 L4.4 -2.8 M-2.4 0.4 L-4.6 1 M2.4 0.4 L4.6 1 M-1.6 1.2 L-2.8 2.4 M1.6 1.2 L2.8 2.4" {...ink} strokeWidth={0.7} />
                <circle cx={-4.8} cy={-3.4} r={0.9} fill="none" stroke="currentColor" strokeWidth={0.7} /><circle cx={4.8} cy={-3.4} r={0.9} fill="none" stroke="currentColor" strokeWidth={0.7} />
            </g>
        </g>
    )
}

/** Katara's looping ribbon of water, in the air around her: it draws itself on from her hand, flows smoothly round its loop, then is drawn back in */
function Ribbon({ d, a, b }: { d: string; a: number; b: number }) {
    const dash = { pathLength: 100, strokeDasharray: 100, strokeDashoffset: 100 }
    const go = <Attr name="stroke-dashoffset" pts={[[0, 100], [a, 100], [a + 0.9, 0], [b - 0.5, 0], [b + 0.4, -100], [ND, -100]]} />
    return (
        <>
            <Fade pts={[[0, 0], [a - 0.03, 0], [a, 1], [b + 0.35, 1], [b + 0.4, 0], [ND, 0]]}>
                <path d={d} fill="none" stroke="currentColor" strokeWidth={6.6} strokeLinecap="round" opacity={0.5} {...dash}>{go}</path>
                <path d={d} fill="none" stroke={WATER} strokeWidth={5} strokeLinecap="round" {...dash}>{go}</path>
            </Fade>
            <Fade pts={[[0, 0], [a + 0.8, 0], [a + 1.0, 0.85], [b - 0.5, 0.85], [b - 0.2, 0], [ND, 0]]}>
                <path d={d} fill="none" stroke="var(--sc-glass)" strokeWidth={1.6} strokeLinecap="round" strokeDasharray="9 7">
                    <Live><animate attributeName="stroke-dashoffset" values="0;-32" dur="1.6s" repeatCount="indefinite" /></Live>
                </path>
            </Fade>
        </>
    )
}
/** the first whirl: a ribbon of water that starts at her hand and spirals round her body two and a quarter times (a flat ellipse about her middle, tilted a little, narrowing as it goes) */
const SWIRL_C: [number, number] = [0, -41]                       // the spiral's centre, in her own frame (about her middle)
const SWIRL = (() => {
    const N = 54, pts: string[] = []
    for (let i = 0; i <= N; i++) {
        const u = i / N, th = u * Math.PI * 4.5, rx = 25 - 4 * u, ry = 7.5 - 1.5 * u
        pts.push(`${r2(rx * Math.cos(th))} ${r2(ry * Math.sin(th))}`)
    }
    return 'M' + pts.join(' L')
})()
function SwirlHalf({ id, side }: { id: string; side: 'back' | 'front' }) {
    const { x, y, s } = CAST.katara
    return (
        <g transform={`translate(${x} ${y}) scale(${s}) translate(${SWIRL_C[0]} ${SWIRL_C[1]}) rotate(-8)`}>
            <clipPath id={id}><rect x={-40} y={side === 'back' ? -30 : 0} width={80} height={30} /></clipPath>
            <g clipPath={`url(#${id})`}><Ribbon d={SWIRL} a={4.8} b={8.0} /></g>
        </g>
    )
}
/** her water, from her hand to the flame */
const WHIP_D = `M${KAT_AIM[0]} ${KAT_AIM[1]} C${r2(KAT_AIM[0] + 9)} ${r2(KAT_AIM[1] - 7)} ${r2(CLASH[0] - 12)} ${r2(CLASH[1] + 6)} ${CLASH[0]} ${CLASH[1]}`

/** a tongue of flame pointing LEFT, base at the origin (turned a quarter for a rising flame) */
function Flame({ s = 1 }: { s?: number }) {
    const d = 'M0 0 C-3 -5 -8 -7 -12 -4 C-13 -7 -17 -8 -21 -5 C-19 -3 -22 -1 -25 0 C-22 2 -19 3 -21 5 C-17 8 -13 7 -12 4 C-8 7 -3 5 0 0 Z'
    return (
        <g transform={`scale(${s})`}>
            <g>
                <Live><animateTransform attributeName="transform" type="scale" values="1 1;1.08 0.9;0.96 1.1;1 1" dur="0.55s" repeatCount="indefinite" /></Live>
                <circle cx={-10} cy={0} r={12} {...GLOW} opacity={0.3} />
                <path d={d} fill={FLAME} stroke="currentColor" strokeWidth={1} strokeLinejoin="round" />
                <path d={d} transform="translate(-3 0) scale(0.56)" {...GLOW} />
            </g>
        </g>
    )
}

/** Aang's arrows, lit, in the moment before he lifts off (over the meditating pose) */
function AangLit() {
    const spots: [number, number][] = [[0, -45], [-2.4, -21.6], [2.4, -21.6], [-6.5, -1.8], [6.5, -1.8]]
    return (
        <Fade pts={winN(20.4, 21.8)}>
            <g transform="translate(0 -23)" fill={WATER} stroke="none">
                <ellipse rx={40} ry={39} opacity={0.08} /><ellipse rx={32} ry={31} opacity={0.12} /><ellipse rx={24} ry={24} opacity={0.16} />
            </g>
            {spots.map(([x, y], i) => (
                <g key={i} transform={`translate(${x} ${y})`} fill={WATER} stroke="none">
                    <circle r={i === 0 ? 7 : 5.4} opacity={0.2} /><circle r={i === 0 ? 4.6 : 3.6} opacity={0.32} />
                </g>
            ))}
            <path d={FOREHEAD} fill={LIT} stroke="var(--sc-snow)" strokeWidth={0.6} strokeLinejoin="round" />
            <path d="M-3.8 -23.2 V-20 L-1.2 -21.6 Z M3.8 -23.2 V-20 L1.2 -21.6 Z" fill={LIT} stroke="var(--sc-snow)" strokeWidth={0.5} strokeLinejoin="round" />
            <path d="M-6.5 -0.3 l-1.1 -2.3 h2.2 Z M6.5 -0.3 l-1.1 -2.3 h2.2 Z" fill={LIT} stroke="var(--sc-snow)" strokeWidth={0.5} />
        </Fade>
    )
}

/* ───── Toph lifts the rock Aang sits on ───── */
/** a small beetle (the "bug"), ~9 wide, facing left: red shell with a seam and two spots, six legs, two feelers */
function Beetle() {
    return (
        <g>
            <path d="M-2 -1.6 L-5 0.4 M0 -1.4 L-1 1.4 M2 -1.6 L4 0.4 M-2.6 -3 L-6 -2.4 M0.4 -3 L-0.4 -5.6 M2.6 -3.2 L5 -5" {...L} strokeWidth={0.8} />
            <ellipse cx={0.6} cy={-3.2} rx={4.6} ry={3} {...F} fill="var(--sc-accent)" strokeWidth={0.9} />
            <path d="M0.8 -6 V-0.6" {...L} strokeWidth={0.6} opacity={0.6} />
            <circle cx={-1.2} cy={-4} r={0.7} fill="var(--sc-snow)" stroke="none" /><circle cx={2.6} cy={-2.6} r={0.7} fill="var(--sc-snow)" stroke="none" />
            <circle cx={-5} cy={-3.4} r={1.7} {...F} fill="var(--scene-fill)" strokeWidth={0.9} />
            <path d="M-6 -4.8 L-8.4 -7.4 M-4.6 -5 L-5.4 -8.2" {...L} strokeWidth={0.7} />
        </g>
    )
}

/** keep one half of a ring: the "back" (above its centre line, behind Aang) or the "front" (below it, in front of him) */
function Half({ id, layer, cx, cy, rx, ry, children }: { id: string; layer: 'back' | 'front'; cx: number; cy: number; rx: number; ry: number; children: ReactNode }) {
    const y = layer === 'back' ? cy - ry - 40 : cy
    return (
        <g clipPath={`url(#${id}${layer})`}>
            <clipPath id={`${id}${layer}`}><rect x={cx - rx - 40} y={y} width={2 * rx + 80} height={ry + 40} /></clipPath>
            {children}
        </g>
    )
}
const ellipsePath = (cx: number, cy: number, rx: number, ry: number, dir: 1 | -1) =>
    `M${cx + rx} ${cy} A${rx} ${ry} 0 1 ${dir > 0 ? 1 : 0} ${cx - rx} ${cy} A${rx} ${ry} 0 1 ${dir > 0 ? 1 : 0} ${cx + rx} ${cy} Z`
/** a ring that starts at its LEFT end and runs round through the front, so a stream arriving from the left feeds straight into it */
const ringFromRight = (cx: number, cy: number, rx: number, ry: number) =>
    `M${r2(cx + rx)} ${cy} A${rx} ${ry} 0 1 0 ${r2(cx - rx)} ${cy} A${rx} ${ry} 0 1 0 ${r2(cx + rx)} ${cy} Z`
const ringFromLeft = (cx: number, cy: number, rx: number, ry: number) =>
    `M${r2(cx - rx)} ${cy} A${rx} ${ry} 0 1 0 ${r2(cx + rx)} ${cy} A${rx} ${ry} 0 1 0 ${r2(cx - rx)} ${cy} Z`

/** n copies of `item` circling an ellipse (animateMotion), or sitting at even angles for the reduced-motion frame */
function Orbit({ id, layer, cx, cy, rx, ry, n, dur, dir, item }: { id: string; layer: 'back' | 'front'; cx: number; cy: number; rx: number; ry: number; n: number; dur: number; dir: 1 | -1; item: (i: number) => ReactNode }) {
    const fz = useContext(Frozen)
    return (
        <Half id={id} layer={layer} cx={cx} cy={cy} rx={rx} ry={ry}>
            {Array.from({ length: n }, (_, i) => {
                if (fz !== null) {
                    const a = dir * ((i / n) * Math.PI * 2 + 0.35)
                    return <g key={i} transform={`translate(${r2(cx + rx * Math.cos(a))} ${r2(cy + ry * Math.sin(a))})`}>{item(i)}</g>
                }
                return (
                    <g key={i}>
                        <animateMotion path={ellipsePath(cx, cy, rx, ry, dir)} dur={`${dur}s`} begin={`${-(dur * i) / n}s`} repeatCount="indefinite" rotate="0" />
                        {item(i)}
                    </g>
                )
            })}
        </Half>
    )
}

const ROCKS = ['M-3.2 -1 L-1 -3.6 L2.8 -2.2 L3.4 1.6 L-0.4 3.2 Z', 'M-2.6 -2.6 L1.6 -3.2 L3.2 0.4 L0.6 3 L-3 1.2 Z', 'M-3 0 L-0.6 -3.2 L3 -1.4 L2 2.8 L-2 2.4 Z']
const rock = (i: number) => <path d={ROCKS[i % 3]} transform={`scale(${[1, 0.8, 1.15, 0.9][i % 4]})`} {...F} fill={STONE} strokeWidth={1} />

/* ───── the Avatar State ───── */
/* When the Avatar State takes Aang (21.6 s) his friends feed him their elements, and the air he gathers holds them all (the order in the show: air, fire, earth, water):
     air    a sphere of wind grows round him (22 → 23.2 s) and keeps turning
     fire   Zuko raises his fist and the flame he was throwing streams out of it and winds into a flat band round his waist (22.3 s → ring closed ≈ 24.3 s)
     earth  chips fly off Toph's lifted rock at 21.55 s; they arc up and each lands exactly where an orbiting stone is at that moment (23.3 s)
     water  Katara raises her arm and the water she was whipping streams out of it, over the strip and round him as a tilted hoop (22.45 s → ≈ 24.5 s)
   Each stream is a single stroke from the hand into its ring (see `Stream`), so the element visibly flows into its orbit without a break.
   The rings are tilted as in the finale (water steep, fire nearly flat, stones loose) so his face and hands stay clear. */
const T_STONE = 24.2, T_UN = 27.3, T_OFF = 28.7     // the rings are whole from ≈ 24.5 s; at T_UN they unwind (the way they came in); at T_OFF he lets go and the stones fall
const V_UN = 360                                     // px a second the bands slide back at
/** how far the Avatar State lifts Aang and his rings off the ground (the translate on the ring group, below) */
const RAISE = -34
const AANG_Y = G - 24, CY_A = AANG_Y - 28
type Ring = { cx: number; cy: number; rx: number; ry: number; rot: number }
/** The rings, as in the finale picture: FIRE is a level band through the middle of him; WATER a hoop rising from low on the left to high on the right; STONE a loose ring the
 *  other way, from low on the right to high on the left. Each one's LEFT/RIGHT end (θ = π for fire and water, θ = 0 for stone) touches the air ball, and that is the point its
 *  stream is aimed at: the element is pulled in at that fixed point and then wraps round him. */
const WATER_R: Ring = { cx: X.aang, cy: CY_A - 2, rx: 47, ry: 12, rot: -38 }     // low on the left, high on the right
const FIRE_R: Ring = { cx: X.aang, cy: CY_A - 3, rx: 46, ry: 9, rot: 0 }         // level, through the centre of the air ball (a little above where it was)
const STONE_1 = { cx: X.aang, cy: CY_A - 1, rx: 46, ry: 17, rot: 34, n: 14, dur: 6 } // low on the right, high on the left
/** the air ball he gathers has this radius; every ring's entry point is ON it (a fixed point of contact), and each stream is aimed at its point */
const SPHERE_R = 46

const rad = (d: number) => (d * Math.PI) / 180
/** a point on a ring (θ in the ring's own frame), where it sits in the strip once he has lifted */
function ringPt(R: Ring, th: number): [number, number] {
    const a = rad(R.rot), x = R.rx * Math.cos(th), y = R.ry * Math.sin(th)
    return [r2(R.cx + x * Math.cos(a) - y * Math.sin(a)), r2(R.cy + RAISE + x * Math.sin(a) + y * Math.cos(a))]
}
/** the direction of travel at θ for the way every ring turns (θ decreasing: its front half sweeps from its left end to its right end) */
function ringTan(R: Ring, th: number): [number, number] {
    const a = rad(R.rot), x = R.rx * Math.sin(th), y = -R.ry * Math.cos(th)
    const dx = x * Math.cos(a) - y * Math.sin(a), dy = x * Math.sin(a) + y * Math.cos(a), n = Math.hypot(dx, dy)
    return [dx / n, dy / n]
}
const perimeter = (R: Ring) => {
    const a = R.rx, b = R.ry, h = ((a - b) / (a + b)) ** 2
    return Math.PI * (a + b) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)))
}
function bezierLength(P: [number, number][], n = 80) {
    let L = 0, px = P[0][0], py = P[0][1]
    for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t
        const x = u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0]
        const y = u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]
        L += Math.hypot(x - px, y - py); px = x; py = y
    }
    return L
}
/** the angle θ that something orbiting on an ellipse (animateMotion moves at constant speed along the PATH, not constant angle) has reached after a fraction f of a turn */
function angleAt(R: Ring, f: number): number {
    const N = 720, cum: number[] = [0]
    for (let k = 1; k <= N; k++) {
        const th = (-2 * Math.PI * (k - 0.5)) / N
        cum.push(cum[k - 1] + Math.hypot(R.rx * Math.sin(th), R.ry * Math.cos(th)) * ((2 * Math.PI) / N))
    }
    const goal = f * cum[N]
    let k = 1
    while (k < N && cum[k] < goal) k++
    const g = (goal - cum[k - 1]) / (cum[k] - cum[k - 1] || 1)
    return (-2 * Math.PI * (k - 1 + g)) / N
}
/** where the i-th big stone of the first stone orbit is at time T (its orbit period divides the 30 s loop, so this is the same every loop) */
function stoneAt(i: number, T: number): [number, number] {
    const R = STONE_1
    const f = (((T / R.dur + i / R.n) % 1) + 1) % 1
    return ringPt(R, angleAt(R, f))
}

/** One stream of an element, from a bender's hand into its ring, as ONE stroke: a rope that leaves the hand and arrives at the ring's entry point already moving
 *  the way the ring turns, then goes on round the ring once. It is drawn on at a constant speed, so the head runs out of the hand, along the rope and round the ring with no
 *  gap and no change of speed; the tail stays in the hand the whole time (they keep feeding it). When the ring has closed, the rope is drawn back into it. */
type Plan = { d: string; lr: number; ll: number; t0: number; headEnd: number; tailEnd: number; ring: Ring }
function plan(R: Ring, th0: number, H: [number, number], c1: [number, number], k: number, t0: number): Plan {
    const E = ringPt(R, th0), T = ringTan(R, th0)
    const c2: [number, number] = [r2(E[0] - T[0] * k), r2(E[1] - T[1] * k)]
    const E2: [number, number] = [r2(2 * R.cx - E[0]), r2(2 * (R.cy + RAISE) - E[1])]
    const arc = (to: [number, number]) => `A${R.rx} ${R.ry} ${R.rot} 0 0 ${to[0]} ${to[1]}`
    const d = `M${H[0]} ${H[1]} C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${E[0]} ${E[1]} ${arc(E2)} ${arc(E)}`
    const lr = bezierLength([H, c1, c2, E]), ll = perimeter(R)
    const headEnd = t0 + (lr + ll) / STREAM_V
    return { d, lr, ll, t0, headEnd, tailEnd: headEnd, ring: R }
}
const STREAM_V = 250, TAIL_X = 2.4       // px a second along the stream; how much faster the rope is drawn back than it ran out
/** fire first, then water (as in the show, where the fire ring comes before the water ring); each enters its ring where the ring's two halves meet or just behind him */
const FIRE_S = plan(FIRE_R, Math.PI, ZUK_UP, [r2(ZUK_UP[0] + 20), r2(ZUK_UP[1] - 46)], 58, 22.3)
const WATER_S = plan(WATER_R, Math.PI, KAT_UP, [r2(KAT_UP[0] + 26), r2(KAT_UP[1] - 78)], 70, 22.45)
const CONTACT_F = ringPt(FIRE_R, Math.PI), CONTACT_W = ringPt(WATER_R, Math.PI), CONTACT_S = ringPt(STONE_1, 0)

const OUT_W = 'color-mix(in srgb, var(--sc-line) 60%, var(--sc-glass))'
const OUT_F = 'color-mix(in srgb, var(--sc-line) 35%, var(--sc-flame))'
const WATER_STROKES: [string, number][] = [[OUT_W, 7.4], [WATER, 5.4]]
const FIRE_STROKES: [string, number][] = [[OUT_F, 10], [FLAME, 7.8], ['var(--scene-glow)', 3.2]]

/** `layer` back: the whole stream, behind Aang. front: the part of it that is on the near side of the ring (the clip is the ring's front half-plane), over him. */
function Stream({ id, plan: P, kind, layer }: { id: string; plan: Plan; kind: 'water' | 'fire'; layer: 'back' | 'front' }) {
    const fz = useContext(Frozen)
    const clock = useClock()
    if (fz !== null) return null
    const R = P.ring, fr = r2((P.lr / (P.lr + P.ll)) * 100)
    /** [seconds, tail, head] in % of the stream. The element is a band of FIXED length — exactly one lap of the ring: its head runs out from the hand until the band is that long, and from then on the whole band slides along the stream
     *  at one speed, so when the head has gone once round the tail is just arriving at the entry point and the ring is complete. Nothing keeps being pulled in after that. */
    const fl = r2((P.ll / (P.lr + P.ll)) * 100), tFull = r2(P.t0 + P.ll / STREAM_V)
    /** and at T_UN the band unwinds: it slides back the way it came, out of the ring, along the stream and into the hand */
    const tBack = r2(T_UN + P.lr / V_UN), tGone = r2(T_UN + (P.lr + P.ll) / V_UN)
    const keys: Pts = [[0, 0, 0], [P.t0, 0, 0], [tFull, 0, fl], [P.headEnd, fr, 100], [T_UN, fr, 100], [tBack, 0, fl], [tGone, 0, 0], [ND, 0, 0]]
    const body = (
        <Fade pts={[[0, 0], [P.t0 - 0.03, 0], [P.t0, 1], [P.tailEnd, 1], [P.tailEnd + 0.05, 0], [T_UN - 0.03, 0], [T_UN, 1], [tGone, 1], [tGone + 0.05, 0], [ND, 0]]}>
            {(kind === 'water' ? WATER_STROKES : FIRE_STROKES).map(([c, w], i) => (
                <path key={i} d={P.d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray="0 400" strokeDashoffset={0}>
                    <animate attributeName="stroke-dasharray" {...clock} keyTimes={kt(keys, ND)} values={keys.map(k => `${r2(k[2] - k[1])} 400`).join(';')} />
                    <animate attributeName="stroke-dashoffset" {...clock} keyTimes={kt(keys, ND)} values={keys.map(k => r2(-k[1])).join(';')} />
                </path>
            ))}
            {kind === 'water' && (
                <path d={P.d} fill="none" stroke="var(--sc-glass)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray="0 400" strokeDashoffset={0} opacity={0.9}>
                    <animate attributeName="stroke-dasharray" {...clock} keyTimes={kt(keys, ND)} values={keys.map(k => `${r2(k[2] - k[1])} 400`).join(';')} />
                    <animate attributeName="stroke-dashoffset" {...clock} keyTimes={kt(keys, ND)} values={keys.map(k => r2(-k[1])).join(';')} />
                </path>
            )}
        </Fade>
    )
    if (layer === 'back') return body
    const cy = R.cy + RAISE
    return (
        <g clipPath={`url(#${id})`}>
            <clipPath id={id}><rect transform={`rotate(${R.rot} ${R.cx} ${cy})`} x={R.cx - R.rx - 60} y={cy} width={2 * R.rx + 120} height={R.ry + 60} /></clipPath>
            {body}
        </g>
    )
}
/** a ring's fade: it appears the instant its stream has closed it, and lets go with the state */
const ringFade = (t: number): Pts => [[0, 0], [t - 0.04, 0], [t, 1], [T_UN - 0.02, 1], [T_UN, 0], [ND, 0]]

/* One continuous revolution. Every ring turns the same way (counter-clockwise in its own frame: its front half sweeps left to right) and everything on it moves at
   the same speed, so the band, its light and the things riding it turn as one:
     · each ring is drawn twice — WHOLE behind Aang, and its front half again over him — so the halves never meet at a join
     · the stream that feeds a ring (above) is drawn on in the ring's own turning direction and with the ring's own stroke, so at the instant the ring is complete it is
       swapped for the identical solid, closed stroke (round joins): no notch, no jump, nothing moves
     · every flowing pattern is a dash whose period divides the path exactly (pathLength 100: 8 repeats of 12.5, or 5 of 20) and runs at the orbit speed of the things riding it
       (water 3.4 s a turn, fire 2.8 s), so highlights and riders never slip against each other. */
function RingSide({ id, layer, cx, cy, rx, ry, children }: { id: string; layer: 'back' | 'front'; cx: number; cy: number; rx: number; ry: number; children: ReactNode }) {
    return layer === 'back' ? <>{children}</> : <Half id={id} layer="front" cx={cx} cy={cy} rx={rx} ry={ry}>{children}</Half>
}
/** a pattern that runs round a closed ring: `period` path-units (of 100) every `sec` seconds */
const flow = (period: number, sec: number) => <Live><animate attributeName="stroke-dashoffset" values={`0;${-period}`} dur={`${sec}s`} repeatCount="indefinite" /></Live>

/** water: a tall, thin hoop leaning back to the upper-left (as in the show), cutting across his body; its right-hand band passes in front of him, the left behind; droplets ride it */
function WaterRing({ id, cx, cy, layer }: { id: string; cx: number; cy: number; layer: 'back' | 'front' }) {
    const { rx, ry, rot } = WATER_R
    const d = ringFromRight(cx, cy, rx, ry)
    const turn = 3.4, t = WATER_S.headEnd
    return (
        <Fade pts={ringFade(t)}>
            <g transform={`rotate(${rot} ${cx} ${cy})`}>
                <RingSide id={id} layer={layer} cx={cx} cy={cy} rx={rx} ry={ry}>
                    {WATER_STROKES.map(([c, w], i) => <path key={i} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" />)}
                    <Fade pts={[[0, 0], [t + 0.2, 0], [t + 0.5, 1], [ND, 1]]}>
                        <path d={d} pathLength={100} fill="none" stroke="var(--sc-snow)" strokeWidth={1.7} strokeDasharray="7.5 5" opacity={0.95}>{flow(12.5, turn / 8)}</path>
                        <path d={d} pathLength={100} fill="none" stroke={LIT} strokeWidth={3.4} strokeDasharray="2 10.5" opacity={0.7}>{flow(12.5, turn / 8)}</path>
                        <Orbit id={`${id}d`} layer={layer} cx={cx} cy={cy} rx={rx} ry={ry} n={6} dur={turn} dir={-1}
                               item={() => <path d="M0 -2.6 C2 -0.6 2.2 1.4 0 2.2 C-2.2 1.4 -2 -0.6 0 -2.6 Z" fill={WATER} stroke="currentColor" strokeWidth={0.7} strokeLinejoin="round" />} />
                    </Fade>
                </RingSide>
            </g>
        </Fade>
    )
}

/** fire: a wide, flat, thick band of flame round his waist, wider than the sphere, with a ragged edge and tongues riding it as it spins */
function FireRing({ id, cx, cy, layer }: { id: string; cx: number; cy: number; layer: 'back' | 'front' }) {
    const { rx, ry, rot } = FIRE_R
    const d = ringFromLeft(cx, cy, rx, ry)
    const d2 = ringFromLeft(cx, cy, rx + 1.6, ry + 1.4)
    const turn = 2.8, t = FIRE_S.headEnd
    return (
        <Fade pts={ringFade(t)}>
            <g transform={`rotate(${rot} ${cx} ${cy})`}>
                <RingSide id={id} layer={layer} cx={cx} cy={cy} rx={rx} ry={ry}>
                    {FIRE_STROKES.map(([c, w], i) => <path key={i} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinejoin="round" />)}
                    <Fade pts={[[0, 0], [t + 0.2, 0], [t + 0.5, 1], [ND, 1]]}>
                        <path d={d2} pathLength={100} fill="none" stroke={FLAME} strokeWidth={3.8} strokeDasharray="4 3 9 4">{flow(20, turn / 5)}</path>
                        <path d={d} pathLength={100} fill="none" stroke="var(--sc-snow)" strokeWidth={1.2} strokeDasharray="6 2.5 3 1" opacity={0.7}>{flow(12.5, turn / 8)}</path>
                        <Orbit id={`${id}t`} layer={layer} cx={cx} cy={cy} rx={rx} ry={ry} n={10} dur={turn} dir={-1}
                               item={() => <g transform="translate(1 3) rotate(90) scale(0.42)"><Flame /></g>} />
                    </Fade>
                </RingSide>
            </g>
        </Fade>
    )
}

/** stone: not a tidy ring but a loose scatter — big chunks and grit tumbling round him on crossing, tilted orbits (as in the show), all turning the same way as the rings.
 *  Every period divides the 30 s loop, so where each stone is at any moment is the same every loop (the flying chunks land exactly on them). */
function StoneRing({ id, cx, cy, layer }: { id: string; cx: number; cy: number; layer: 'back' | 'front' }) {
    const small = (i: number) => <g transform="scale(1.05)">{rock(i)}</g>
    return (
        <Fade pts={[[0, 0], [T_STONE - 0.04, 0], [T_STONE, 1], [T_OFF, 1], [T_OFF + 0.05, 0], [ND, 0]]}>
            <g transform={`rotate(${STONE_1.rot} ${cx} ${cy})`}>
                <Orbit id={`${id}r1`} layer={layer} cx={cx} cy={cy} rx={STONE_1.rx} ry={STONE_1.ry} n={STONE_1.n} dur={STONE_1.dur} dir={-1} item={small} />
                <Orbit id={`${id}r3`} layer={layer} cx={cx} cy={cy} rx={50} ry={20} n={12} dur={7.5} dir={-1} item={i => <circle r={i % 2 ? 0.7 : 1.1} fill="currentColor" opacity={0.7} />} />
                <Orbit id={`${id}r4`} layer={layer} cx={cx} cy={cy} rx={42} ry={14} n={10} dur={6} dir={-1} item={i => <circle r={i % 2 ? 0.8 : 1.2} fill="currentColor" opacity={0.7} />} />
            </g>
        </Fade>
    )
}

/** a fixed point of contact on the air ball: a flash where the element is pulled in, then a small steady glow there until the state lets go */
function Contact({ at, t, tone }: { at: [number, number]; t: number; tone: 'fire' | 'water' | 'stone' }) {
    const c = tone === 'fire' ? FLAME : tone === 'water' ? 'var(--sc-glass)' : 'var(--sc-snow)'
    return (
        <g transform={`translate(${at[0]} ${at[1]})`}>
            <Fade pts={[[0, 0], [t - 0.05, 0], [t, 0.9], [t + 0.55, 0], [ND, 0]]}>
                <Tr type="scale" pts={[[0, 0.3, 0.3], [t, 0.3, 0.3], [t + 0.55, 1.6, 1.6]]}><circle r={7} fill="none" stroke={c} strokeWidth={1.6} /></Tr>
            </Fade>
            <Fade pts={[[0, 0], [t - 0.05, 0], [t, 1], [T_OFF - 0.9, 1], [T_OFF - 0.2, 0], [ND, 0]]}>
                <circle r={4.6} fill={c} stroke="none" opacity={0.35} /><circle r={2.2} fill="var(--sc-snow)" stroke="none" />
            </Fade>
        </g>
    )
}

/** the sphere of air: it grows round him from a point, a clear bubble with a bright double rim, a streak of light and two wisps of wind that keep turning; fill behind him, rim in front */
function AirSphere({ cx, cy, front }: { cx: number; cy: number; front?: boolean }) {
    const r = SPHERE_R
    const arc = (R: number, a: number, span: number) => {
        const p = (t: number) => `${r2(R * Math.cos(t))} ${r2(R * Math.sin(t))}`
        return `M${p(a)} A${R} ${R} 0 0 1 ${p(a + span)}`
    }
    return (
        <Fade pts={winN(22.0, 28.8)}>
            <g transform={`translate(${cx} ${cy})`}>
                <Tr type="scale" pts={[[0, 0.3, 0.3], [22.0, 0.3, 0.3], [23.2, 1, 1], [ND, 1, 1]]} smooth>
                    {front ? (
                        <>
                            <circle r={r} fill="none" stroke="var(--sc-snow)" strokeWidth={1.8} opacity={0.95} />
                            <circle r={r - 3} fill="none" stroke={LIT} strokeWidth={1} opacity={0.7} />
                            <path d={`M-30 -22 A${r} ${r} 0 0 1 -6 -41`} fill="none" stroke="var(--sc-snow)" strokeWidth={2.2} strokeLinecap="round" />
                            <path d={`M22 33 A${r} ${r} 0 0 0 38 14`} fill="none" stroke={LIT} strokeWidth={1.4} strokeLinecap="round" opacity={0.85} />
                            <g fill="none" strokeLinecap="round">
                                <Live><animateTransform attributeName="transform" type="rotate" values="0;360" dur="3.4s" repeatCount="indefinite" /></Live>
                                {[0, 2.1, 4.2].map(a => <path key={a} d={arc(35, a, 0.9)} stroke="var(--sc-snow)" strokeWidth={1.5} opacity={0.8} />)}
                                {[1.05, 3.15, 5.25].map(a => <path key={a} d={arc(28, a, 0.7)} stroke={LIT} strokeWidth={1.1} opacity={0.6} />)}
                            </g>
                        </>
                    ) : (
                        <>
                            <circle r={r} fill={LIT} stroke="none" opacity={0.2} />
                            <circle r={r - 9} fill={LIT} stroke="none" opacity={0.12} />
                        </>
                    )}
                </Tr>
            </g>
        </Fade>
    )
}

/** The rock Aang sits on is what Toph bends. She stomps (17 s); a crack runs along the ground from her feet to the rock; the rock rises, Aang still on it, and a beetle that was
 *  under it is uncovered; it shakes with her strain, glowing seams open across it, and at 21.55 s chips fly off it — each lands exactly on one of the first five stones of the
 *  orbit round the Avatar State — and the rock drops back into its hollow. The rock and everything on it ride the same lift (see `RockRise` below). */
/** the staff drifts from the ground beside the rock to where his hand will be (12.8 from his middle, on the ground in front) as the state ends, and is rebuilt in place at the reset */
const STAFF: Pts = [[0, 0, 0], [27.2, 0, 0], [28.9, -34.2, 5], [RA + 0.65, -34.2, 5], [RA + 0.66, 0, 0]]
const RK = 11                                   // how high it rises (the strip's pixels)
const T_SPLIT = 21.55
/** The rock Aang sits on shatters COMPLETELY into small rocks (at T_SPLIT). Fourteen of them are the stones of the ring: chip i flies to the stone ring's fixed point of contact on the air ball
 *  (its lower-right end) at `te`, one after another, and is whipped round the ring to where orbiting stone i is at T_STONE (so it hands over to the real orbit exactly, whose period divides the loop).
 *  The rest are pebbles that just drop around where the rock was. When the state lets go every ring stone falls to the ground (see `RockRubble`). */
const CHUNKS = Array.from({ length: STONE_1.n }, (_, i) => {
    const x0 = r2(X.aang + (hash(i, 21) - 0.5) * 70), y0 = r2(G - RK - 5.5 - hash(i, 22) * 17), te = r2(22.0 + 0.12 * i)
    const th = angleAt(STONE_1, (((T_STONE / STONE_1.dur + i / STONE_1.n) % 1) + 1) % 1)       // ≤ 0: how far round (decreasing θ) from the contact point (θ = 0)
    const pts: Pts = [[0, x0, y0], [T_SPLIT, x0, y0]]
    const cx = (x0 + CONTACT_S[0]) / 2, cy = Math.min(y0, CONTACT_S[1]) - 26 - (i % 5) * 3
    for (let j = 1; j <= 5; j++) {
        const u = j / 5, v = 1 - u
        pts.push([r2(T_SPLIT + (te - T_SPLIT) * u), r2(v * v * x0 + 2 * v * u * cx + u * u * CONTACT_S[0]), r2(v * v * y0 + 2 * v * u * cy + u * u * CONTACT_S[1])])
    }
    for (let j = 1; j <= 8; j++) {
        const u = j / 8, e = 1 - (1 - u) * (1 - u), [x, y] = ringPt(STONE_1, th * e)
        pts.push([r2(te + (T_STONE - te) * u), x, y])
    }
    return { pts, te, k0: r2(1.4 + hash(i, 23) * 0.8), sc: r2(1.05 * [1, 0.8, 1.15, 0.9][i % 4]), spin: 360 * (1 + (i % 2)) - 28 }
})
/** a fall from (sx, sy) to (tx, ty) starting at t0: it speeds up, lands, and bounces once */
function dropPts(sx: number, sy: number, tx: number, ty: number, t0: number): Pts {
    const dy = Math.max(ty - sy, 10), T = Math.sqrt((2 * dy) / 320), sg = tx > sx ? 1 : -1
    const out: Pts = [[r2(t0), r2(sx), r2(sy)]]
    for (let j = 1; j <= 6; j++) { const u = j / 6; out.push([r2(t0 + T * u), r2(sx + (tx - sx) * u), r2(sy + dy * u * u)]) }
    out.push([r2(t0 + T + 0.1), r2(tx + 2 * sg), r2(ty - 3)], [r2(t0 + T + 0.2), r2(tx + 3 * sg), r2(ty)])
    return out
}
/** where the ring stone i is (in the strip) as the state lets go: about where it orbits, minus the sphere's lift, which has nearly come down by then */
const stoneDrop = (i: number) => { const [x, y] = stoneAt(i, T_OFF); return [x, r2(y - RAISE * 0.96)] }
const RUBBLE = Array.from({ length: 20 }, (_, i) => ({ i, tx: r2(X.aang + (hash(i, 31) - 0.5) * 104), ty: r2(G + 1 + hash(i, 32) * 5), sc: r2(0.8 + hash(i, 33) * 0.6) }))
/** lift track of the rock (and Aang on it): up with a rumble, held, shakes, a last lurch, then back down into the hollow as the state takes him */
const RISE: Pts = [[0, 0, 0], [17.3, 0, 0], [18.4, 0, -4], [19.5, 0, -RK], [21.4, 0, -RK], [T_SPLIT, 0, -RK - 2.5], [22.0, 0, 0]]
const SHAKE: Pts = [[0, 0, 0], [19.6, 0, 0], [19.8, -0.9, 0], [20.0, 0.9, 0], [20.2, -0.9, 0], [20.4, 0.9, 0], [20.6, -0.9, 0], [20.8, 0.9, 0], [21.0, -0.9, 0], [21.2, 0.9, 0], [21.4, 0, 0]]
function RockRise({ children }: { children: ReactNode }) {
    return (
        <Tr type="translate" pts={RISE} smooth>
            <Tr type="translate" pts={SHAKE}>{children}</Tr>
        </Tr>
    )
}
/** everything about the lift that is NOT the rock itself: the crack along the ground, the hollow, dust, the beetle, and the chips (drawn over Aang) */
function RockEffects({ glow, front }: { glow: string; front?: boolean }) {
    const bx = X.aang, by = G, tx = X.toph
    const crack = `M${tx - 14} ${by + 5} l-9 -2.6 l-8 2.2 l-9 -2.6 l-9 2.2 l-8 -1.8 l-9 2 l-8 -1.6 l-7 1.4`
    if (!front) {
        return (
            <>
                {/* the crack runs from her feet to the rock; the hollow the rock leaves */}
                <Draw d={crack} strokes={[['currentColor', 1.3, 0.8]]} fade={span(17.0, 30.6)} keys={[[0, 0, 0], [17.0, 0, 0], [17.6, 0, 100], [ND, 0, 100]]} />
                <Fade pts={[[0, 0], [17.35, 0], [17.7, 0.6], [22.0, 0.6], [22.6, 0], [ND, 0]]}>
                    <ellipse cx={bx} cy={by + 1} rx={38} ry={3.2} fill="var(--sc-line)" stroke="none" />
                </Fade>
                {/* the beetle that was under the rock, uncovered as it rises; it floats too in the Avatar State */}
                <Fade pts={[[0, 0], [18.3, 0], [18.7, 1], [30.6, 1], [31.2, 0], [ND, 0]]}>
                    <Float glow={glow} h={14} d={0.15}><g transform={`translate(${bx + 16} ${by + 1}) scale(0.95)`}><Beetle /></g></Float>
                </Fade>
            </>
        )
    }
    return (
        <>
            {/* dust where it comes up */}
            <Fade pts={[[0, 0], [17.35, 0], [17.7, 0.9], [18.7, 0], [ND, 0]]}>
                <g transform={`translate(${bx} ${by - 4})`}>
                    <Tr type="scale" pts={[[0, 0.5, 0.5], [17.35, 0.5, 0.5], [18.7, 1.9, 1.4]]}>
                        <circle cx={-34} cy={0} r={5.6} fill="var(--sc-cloud)" stroke="currentColor" strokeWidth={1} />
                        <circle cx={34} cy={-1} r={6.4} fill="var(--sc-cloud)" stroke="currentColor" strokeWidth={1} />
                        <circle cx={0} cy={3} r={5.6} fill="var(--sc-cloud)" stroke="currentColor" strokeWidth={1} />
                    </Tr>
                </g>
            </Fade>
            {/* the split: a burst of dust, then the chips, each spinning */}
            <Fade pts={[[0, 0], [T_SPLIT - 0.05, 0], [T_SPLIT + 0.1, 0.9], [T_SPLIT + 0.95, 0], [ND, 0]]}>
                <g transform={`translate(${bx} ${by - 36})`}>
                    <Tr type="scale" pts={[[0, 0.5, 0.5], [T_SPLIT - 0.05, 0.5, 0.5], [T_SPLIT + 0.95, 1.7, 1.7]]}>
                        <circle cx={-14} cy={0} r={6} fill="var(--sc-cloud)" stroke="currentColor" strokeWidth={1} />
                        <circle cx={14} cy={-3} r={7} fill="var(--sc-cloud)" stroke="currentColor" strokeWidth={1} />
                        <circle cx={0} cy={5} r={6} fill="var(--sc-cloud)" stroke="currentColor" strokeWidth={1} />
                    </Tr>
                </g>
            </Fade>
            {CHUNKS.map(({ pts, k0, sc, spin }, i) => (
                <Fade key={i} pts={[[0, 0], [T_SPLIT - 0.05, 0], [T_SPLIT, 1], [T_STONE, 1], [T_STONE + 0.1, 0], [ND, 0]]}>
                    <Tr type="translate" pts={pts}>
                        <Tr type="rotate" pts={[[0, 0], [T_SPLIT, 0], [T_STONE, spin]]}>
                            <Tr type="scale" pts={[[0, k0, k0], [T_SPLIT, k0, k0], [T_STONE, sc, sc]]}>
                                <path d={ROCKS[i % 3]} {...F} fill={STONE} strokeWidth={1} />
                            </Tr>
                        </Tr>
                    </Tr>
                </Fade>
            ))}
            {/* the ring stones come down when the state lets go; the pebbles (the other ten) drop as the rock bursts */}
            {RUBBLE.map(({ i, tx, ty, sc }) => {
                if (i < CHUNKS.length) {
                    const [sx, sy] = stoneDrop(i)
                    return (
                        <Fade key={i} pts={[[0, 0], [T_OFF - 0.02, 0], [T_OFF, 1], [RA, 1], [RA + 0.6, 0], [ND, 0]]}>
                            <Tr type="translate" pts={[[0, sx, sy], ...dropPts(sx, sy, tx, ty, T_OFF), [RA + 0.65, tx, ty], [RA + 0.66, sx, sy]]}>
                                <Tr type="rotate" pts={[[0, 0], [T_OFF, 0], [T_OFF + 0.7, 160 * (i % 2 ? 1 : -1)], [ND, 160 * (i % 2 ? 1 : -1)]]}>
                                    <g transform={`scale(${sc})`}><path d={ROCKS[i % 3]} {...F} fill={STONE} strokeWidth={1.1} /></g>
                                </Tr>
                            </Tr>
                        </Fade>
                    )
                }
                const x0 = r2(X.aang + (hash(i, 41) - 0.5) * 60), y0 = r2(G - RK - 8 - hash(i, 42) * 12), px = (tx - x0) * 0.6
                return (
                    <Fade key={i} pts={[[0, 0], [T_SPLIT - 0.02, 0], [T_SPLIT, 1], [RA, 1], [RA + 0.6, 0], [ND, 0]]}>
                        <Tr type="translate" pts={[[0, x0, y0], [T_SPLIT, x0, y0], [r2(T_SPLIT + 0.25), r2(x0 + px), r2(y0 - 12)], ...dropPts(r2(x0 + px), r2(y0 - 12), tx, ty, r2(T_SPLIT + 0.25)).slice(1), [RA + 0.65, tx, ty], [RA + 0.66, x0, y0]]}>
                            <g transform={`scale(${sc})`}><path d={ROCKS[i % 3]} {...F} fill={STONE} strokeWidth={1.1} /></g>
                        </Tr>
                    </Fade>
                )
            })}
        </>
    )
}
/** the glowing seams that open across the rock under strain (drawn on it, in its own frame, base at the ground) */
function RockSeams() {
    const seams = 'M-18 -23.6 L-20 -12 L-14 -4 L-16 0 M6 -24.3 L6 -13 L12 -6 L8 0 M26 -22.2 L24 -12 L25 -6 L24 0'
    return (
        <Fade pts={[[0, 0], [20.9, 0], [21.3, 1], [T_SPLIT, 1], [T_SPLIT + 0.05, 0], [ND, 0]]}>
            <path d={seams} fill="none" stroke="var(--scene-glow)" strokeWidth={3} strokeLinecap="round" opacity={0.55} />
            <path d={seams} {...L} strokeWidth={1.4} />
        </Fade>
    )
}

/** wind-borne grit: little stones and pebbles lifted off the ground round Aang's rock as the Avatar State takes him */
function Debris() {
    const dots: [number, number, number][] = [[-26, 14, 56], [-14, -8, 70], [-5, 10, 48], [8, -12, 64], [17, 9, 76], [27, -10, 58], [34, 12, 50]]
    return (
        <>
            {dots.map(([dx, drift, h], i) => {
                const s = 21.8 + i * 0.22
                return (
                    <Fade key={i} pts={[[0, 0], [s, 0], [s + 0.3, 1], [s + 1.9, 1], [s + 2.6, 0], [ND, 0]]}>
                        <Tr type="translate" pts={[[0, X.aang + dx, G - 4], [s, X.aang + dx, G - 4], [s + 2.6, X.aang + dx + drift, G - 4 - h]]}>
                            <path d={ROCKS[i % 3]} transform={`scale(${0.5 + (i % 3) * 0.12})`} {...F} fill={STONE} strokeWidth={1.1} />
                        </Tr>
                    </Fade>
                )
            })}
        </>
    )
}

/* ───── Katara and Zuko practise, each in the style of their art ─────
   WATER is tai chi (the show's waterbending forms): slow, continuous and circular, the whole body moving with the arms; the bender draws the water out of a source
   (Katara's waterskin, which she always carries), takes it round, steps BACK as she pulls it and rolls FORWARD as she thrusts, like a wave, with a snap at the end of
   the whip; and the water is not lost: it goes home. Water can't be made, so it never exceeds what she carries.
   FIRE is Northern Shaolin: a rooted stance, a coiled chamber, then a short, sharp strike with the whole body behind it. Fire is made BY the strike (no source, no tether):
   it leaves the fist as a fireball or a jet and burns out within a few strides; a rising sweep throws a crescent of flame. Breath and stance first, then speed.
   Three kinds of exchange, so it never looks like one move on repeat; each ends where water meets fire, in a flash, a burst of steam and a spray of droplets:
     ball   a fireball from a straight punch  ·  a water whip that snaps out to meet it
     wave   a held jet of flame from a punch  ·  a wave of water, pulled back and pushed forward, that rolls over it
     arc    a crescent of flame from a rising sweep  ·  a shield of water swung up in front of Katara to stop it                                                          */
type Kind = 'ball' | 'wave' | 'arc'
/** when each exchange starts (the strike / the thrust), 2.7 s apart: she draws water from her waterskin, lifts it and holds it (a beat of stillness), he coils and holds (another),
 *  the strike, the clash, a held pose while the steam clears, then both come back to rest before the next one */
const EXCH: { v: number; kind: Kind }[] = [
    { v: 10.4, kind: 'ball' }, { v: 13.1, kind: 'wave' }, { v: 15.8, kind: 'arc' }, { v: 18.5, kind: 'ball' },
]
/** Katara's arm, in degrees about her shoulder (0 = straight out at Zuko, negative = raised, positive = lowered towards her hip): REST hangs low, TOUCH puts her hand at the mouth of her waterskin */
const KAT_REST = 30, KAT_TOUCH = 58
/** arm angles by move, [seconds from v, degrees]. Every move: dip to the waterskin, hold there a moment, lift the water to the wind-up and HOLD it (the pause), strike, hold the thrust while the clash plays, lower, rest.
 *  Key times only ever increase, and each move's first and last keys sit inside its 2.7 s slot */
const KAT_ARM: Record<Kind, [number, number][]> = {
    ball: [[-1.3, KAT_REST], [-1.05, KAT_TOUCH], [-0.88, KAT_TOUCH], [-0.42, -22], [-0.12, -24], [-0.03, -14], [0, 0], [0.1, 3], [0.55, -3], [1.0, KAT_REST], [1.35, KAT_REST]],
    wave: [[-1.3, KAT_REST], [-1.05, KAT_TOUCH], [-0.88, KAT_TOUCH], [-0.45, -34], [-0.1, -34], [0, -12], [0.2, 4], [0.65, 0], [1.05, KAT_REST], [1.35, KAT_REST]],
    arc: [[-1.3, KAT_REST], [-1.05, KAT_TOUCH], [-0.88, KAT_TOUCH], [-0.45, -46], [-0.1, -40], [0.1, -10], [0.3, 0], [0.7, -4], [1.05, KAT_REST], [1.35, KAT_REST]],
}
/** where the arm is raised to for each move's wind-up (the water is drawn up to the hand there) */
const KAT_WIND: Record<Kind, number> = { ball: -22, wave: -34, arc: -46 }
const ZUK_ARM: Record<Kind, [number, number][]> = {
    ball: [[-1.0, -65], [-0.55, -84], [-0.12, -88], [0, 8], [0.12, 0], [0.55, -4], [1.0, -30], [1.35, -65]],
    wave: [[-1.0, -65], [-0.55, -84], [-0.12, -72], [0, 6], [0.9, 2], [1.1, -30], [1.4, -65]],
    arc: [[-1.0, -65], [-0.55, -84], [-0.12, -94], [0, -40], [0.12, 20], [0.35, 14], [0.8, -30], [1.2, -65]],
}
type Moves = { mv: [number, number, number][]; lean: [number, number][] }
/** Katara's weight: back as she pulls (the lean is about her feet; negative = away from Zuko), held there with the wind-up, forward into the thrust, then settling */
const KAT_BODY: Record<Kind, Moves> = {
    ball: { mv: [[-0.9, 0, 0], [-0.42, -1.5, 0], [-0.12, -1.8, 0], [0, 1.2, 0], [0.55, 1.0, 0], [1.2, 0, 0]], lean: [[-0.9, 0], [-0.42, -3], [-0.12, -3.5], [0, 3.5], [0.55, 2.5], [1.2, 0]] },
    wave: { mv: [[-0.9, 0, 0], [-0.45, -3, 0], [-0.1, -3.4, 0], [0, 2.4, 0], [0.65, 2.0, 0], [1.2, 0, 0]], lean: [[-0.9, 0], [-0.45, -5], [-0.1, -5.4], [0, 5], [0.65, 3.5], [1.2, 0]] },
    arc: { mv: [[-0.9, 0, 0], [-0.45, -1.4, 0], [-0.1, -1.6, 0], [0.1, 1, 0], [0.7, 0.6, 0], [1.2, 0, 0]], lean: [[-0.9, 0], [-0.45, -2.4], [-0.1, -2.6], [0.1, 2.5], [0.7, 1.5], [1.2, 0]] },
}
/** Zuko's: sinks and coils away from the target and holds the coil, then drives forward into the strike and holds it (negative lean = toward Katara) */
const ZUK_BODY: Record<Kind, Moves> = {
    ball: { mv: [[-1, 0, 0], [-0.55, 0.6, 0.8], [-0.12, 1.2, 1.2], [0, -2.8, 0.4], [0.5, -2.4, 0.2], [1.1, 0, 0]], lean: [[-1, 0], [-0.55, 2], [-0.12, 3], [0, -5], [0.5, -3.5], [1.1, 0]] },
    wave: { mv: [[-1, 0, 0], [-0.55, 0.8, 1], [-0.12, 1.5, 1.2], [0, -2.6, 0.4], [0.95, -2.6, 0.4], [1.4, 0, 0]], lean: [[-1, 0], [-0.55, 2], [-0.12, 3], [0, -4], [0.95, -4], [1.4, 0]] },
    arc: { mv: [[-1, 0, 0], [-0.55, 0.5, 1], [-0.12, 1, 2], [0.05, -2, 0.6], [0.6, -1, 0], [1.2, 0, 0]], lean: [[-1, 0], [-0.55, 2], [-0.12, 4], [0.1, -6], [0.6, -2.5], [1.2, 0]] },
}

/** visible from a to b (a snap in at a, out just after b) */
const span = (a: number, b: number): Pts => [[0, 0], [a - 0.02, 0], [a, 1], [b, 1], [b + 0.04, 0], [ND, 0]]
/** a stroke drawn out along its path and drawn back along it, as one dash [tail, head] in % of the path (pathLength 100): keys are [seconds, tail, head] */
function Draw({ d, keys, strokes, fade }: { d: string; keys: Pts; strokes: [string, number, number?][]; fade: Pts }) {
    const fz = useContext(Frozen)
    const clock = useClock()
    if (fz !== null) return null
    const a = norm(keys, ND)
    return (
        <Fade pts={fade}>
            {strokes.map(([c, w, o], i) => (
                <path key={i} d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray="0 400" strokeDashoffset={0} opacity={o ?? 1}>
                    <animate attributeName="stroke-dasharray" {...clock} keyTimes={kt(a, ND)} values={a.map(k => `${r2(k[2] - k[1])} 400`).join(';')} />
                    <animate attributeName="stroke-dashoffset" {...clock} keyTimes={kt(a, ND)} values={a.map(k => r2(-k[1])).join(';')} />
                </path>
            ))}
        </Fade>
    )
}
const WHIP_STR: [string, number, number?][] = [['currentColor', 6.4, 0.5], [WATER, 5], ['var(--sc-glass)', 1.4, 0.85]]
const WAVE_STR: [string, number, number?][] = [['currentColor', 9, 0.5], [WATER, 7.2], ['var(--sc-glass)', 1.8, 0.85]]
/** the wave: a longer, wider, more rolling stroke than the whip */
const WAVE_D = `M${KAT_AIM[0]} ${KAT_AIM[1]} C${r2(KAT_AIM[0] + 6)} ${r2(KAT_AIM[1] - 13)} ${r2(KAT_AIM[0] + 16)} ${r2(KAT_AIM[1] + 11)} ${CLASH[0]} ${CLASH[1]}`
/** the shield: a ring of water standing in front of her, a little this side of the clash */
const SHIELD: [number, number] = [r2(CLASH[0] - 3), r2(CLASH[1] - 1)]
const SHIELD_D = `M${SHIELD[0]} ${SHIELD[1] - 12} A5 12 0 1 1 ${SHIELD[0]} ${SHIELD[1] + 12} A5 12 0 1 1 ${SHIELD[0]} ${SHIELD[1] - 12}`
/** the mouth of her waterskin, and where her hand is for a given arm angle (her own frame: the shoulder is at 7.8, −48.6, the hand 17.2 out along an arm that sits 8.7° below the angle) */
const MOUTH: [number, number] = [16.5, -29.8]
const handAt = (deg: number): [number, number] => {
    const a = rad(8.7 + deg)
    return [r2(7.8 + 17.2 * Math.cos(a)), r2(-48.6 + 17.2 * Math.sin(a))]
}
/** the water she draws out of her waterskin: a rope of water from its mouth that follows her hand as the arm rises from the pouch (angle a0 at t0) to the wind-up (a1 at t1), stays
 *  tied to the hand until she strikes (tEnd), then lets go. The end of the rope is re-aimed at the hand at nine moments along the lift. */
function Tether({ t0, t1, tEnd, a0, a1 }: { t0: number; t1: number; tEnd: number; a0: number; a1: number }) {
    const fz = useContext(Frozen)
    const clock = useClock()
    if (fz !== null) return null
    const rope = (deg: number) => {
        const H = handAt(deg)
        return `M${MOUTH[0]} ${MOUTH[1]} C${r2(MOUTH[0] + 7)} ${r2(MOUTH[1] - 4)} ${r2(H[0] + 3)} ${r2(H[1] + 10)} ${H[0]} ${H[1]}`
    }
    const n = 8
    const keys: [number, string][] = [[0, rope(a0)], [t0, rope(a0)]]
    for (let i = 1; i <= n; i++) {
        const u = i / n, e = u * u * (3 - 2 * u)
        keys.push([r2(t0 + (t1 - t0) * u), rope(a0 + (a1 - a0) * e)])
    }
    keys.push([tEnd, rope(a1)], [ND, rope(a1)])
    const d0 = keys[0][1]
    const times = keys.map(k => Math.round((k[0] / ND) * 10000) / 10000).join(';')
    const values = keys.map(k => k[1]).join(';')
    return (
        <Fade pts={[[0, 0], [t0, 0], [t0 + 0.05, 1], [tEnd, 1], [tEnd + 0.12, 0], [ND, 0]]}>
            {([['currentColor', 4.6, 0.5], [WATER, 3.2, 1], ['var(--sc-glass)', 0.9, 0.85]] as [string, number, number][]).map(([c, w, o], i) => (
                <path key={i} d={d0} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o}>
                    <animate attributeName="d" {...clock} keyTimes={times} values={values} />
                </path>
            ))}
        </Fade>
    )
}

const FIRE_DX = r2(CLASH[0] - ZUK_AIM[0]), FIRE_DY = r2(CLASH[1] - ZUK_AIM[1])
/** a fireball: it leaves the fist at the punch, flies to the clash in a few strides and flares as it meets the water */
function FireBall({ v, tI }: { v: number; tI: number }) {
    return (
        <>
            <Fade pts={[[0, 0], [v - 0.01, 0], [v, 1], [tI + 0.08, 1], [tI + 0.2, 0], [ND, 0]]}>
                <g transform={`translate(${ZUK_AIM[0]} ${ZUK_AIM[1]})`}>
                    <Tr type="translate" pts={[[0, 0, 0], [v, 0, 0], [tI, FIRE_DX, FIRE_DY], [ND, FIRE_DX, FIRE_DY]]}>
                        <Tr type="scale" pts={[[0, 0.4, 0.4], [v, 0.4, 0.4], [v + 0.12, 0.75, 0.75], [tI, 0.95, 0.95], [tI + 0.14, 1.4, 1.4], [ND, 1.4, 1.4]]}><Flame /></Tr>
                    </Tr>
                </g>
            </Fade>
            {[0, 1, 2].map(j => (
                <Fade key={j} pts={[[0, 0], [v + 0.05 * (j + 1), 0], [v + 0.05 * (j + 1) + 0.02, 0.9], [tI, 0.9], [tI + 0.08, 0], [ND, 0]]}>
                    <g transform={`translate(${ZUK_AIM[0]} ${ZUK_AIM[1]})`}>
                        <Tr type="translate" pts={[[0, 0, 0], [v + 0.05 * (j + 1), 0, 0], [tI, r2(FIRE_DX * 0.55), r2(FIRE_DY * 0.55 + (j - 1) * 3)]]}><circle r={1.1} fill={FLAME} stroke="none" /></Tr>
                    </g>
                </Fade>
            ))}
        </>
    )
}
/** a held jet: the flame stays at the fist while the strike is held and reaches out to the clash, and is pushed back when the wave rolls over it */
function FireJet({ v, tI }: { v: number; tI: number }) {
    return (
        <Fade pts={[[0, 0], [v - 0.01, 0], [v, 1], [tI + 0.4, 1], [tI + 0.55, 0], [ND, 0]]}>
            <g transform={`translate(${ZUK_AIM[0]} ${ZUK_AIM[1]})`}>
                <Tr type="scale" pts={[[0, 0.3, 0.3], [v, 0.3, 0.3], [v + 0.2, FLAME_K, FLAME_K], [tI + 0.3, FLAME_K, FLAME_K], [tI + 0.5, 0.4, 0.4], [ND, 0.4, 0.4]]}><Flame /></Tr>
            </g>
        </Fade>
    )
}
/** a crescent of flame, thrown by a rising sweep: it flies out in a shallow arc */
function FireCrescent({ v, tI }: { v: number; tI: number }) {
    return (
        <Fade pts={[[0, 0], [v + 0.01, 0], [v + 0.05, 1], [tI + 0.04, 1], [tI + 0.16, 0], [ND, 0]]}>
            <g transform={`translate(${ZUK_AIM[0]} ${ZUK_AIM[1]})`}>
                <Tr type="translate" pts={[[0, 0, 0], [v + 0.05, 0, 0], [v + 0.28, r2(FIRE_DX * 0.55), r2(FIRE_DY - 7)], [tI, FIRE_DX, FIRE_DY], [ND, FIRE_DX, FIRE_DY]]} smooth>
                    <Tr type="scale" pts={[[0, 0.6, 0.6], [v + 0.05, 0.6, 0.6], [tI, 1.15, 1.15], [ND, 1.15, 1.15]]}>
                        <circle cx={-3} r={10} {...GLOW} opacity={0.3} />
                        <path d="M0 -10 C-9 -6 -9 6 0 10 C-4 5 -4 -5 0 -10 Z" fill={FLAME} stroke="currentColor" strokeWidth={1} strokeLinejoin="round" />
                        <path d="M0 -6 C-5 -3 -5 3 0 6 C-2 3 -2 -3 0 -6 Z" {...GLOW} />
                    </Tr>
                </Tr>
            </g>
        </Fade>
    )
}
/** the flash where fire meets water */
function Flare({ t }: { t: number }) {
    return (
        <Fade pts={[[0, 0], [t - 0.03, 0], [t, 0.9], [t + 0.34, 0], [ND, 0]]}>
            <g transform={`translate(${CLASH[0]} ${CLASH[1]})`}>
                <Tr type="scale" pts={[[0, 0.5, 0.5], [t, 0.5, 0.5], [t + 0.34, 1.6, 1.6]]}><circle r={8} {...GLOW} /></Tr>
            </g>
        </Fade>
    )
}
/** droplets thrown up and out where the water is hit, each on its own little arc */
const DROPS: [number, number, number][] = [[-9, 9, 0], [-4, 14, 0.04], [2, 16, 0.08], [7, 12, 0.03], [11, 7, 0.07], [-13, 4, 0.1]]
function Spray({ t }: { t: number }) {
    return (
        <>
            {DROPS.map(([dx, h, dl], i) => (
                <Fade key={i} pts={[[0, 0], [t + dl, 0], [t + dl + 0.02, 1], [t + dl + 0.62, 1], [t + dl + 0.75, 0], [ND, 0]]}>
                    <g transform={`translate(${CLASH[0]} ${CLASH[1]})`}>
                        <Tr type="translate" pts={[[0, 0, 0], [t + dl, 0, 0], [t + dl + 0.3, r2(dx * 0.7), -h], [t + dl + 0.68, r2(dx * 1.1), 4 + ((i * 5) % 11)]]} smooth>
                            <path d="M0 -2.4 C1.8 -0.6 2 1.2 0 1.9 C-2 1.2 -1.8 -0.6 0 -2.4 Z" fill={WATER} stroke="currentColor" strokeWidth={0.7} strokeLinejoin="round" />
                        </Tr>
                    </g>
                </Fade>
            ))}
        </>
    )
}
/** one exchange: her water and his fire meet at the clash at tI (half a second after the strike — long enough to see them travel) */
function Exchange({ v, kind }: { v: number; kind: Kind }) {
    const tI = r2(v + (kind === 'ball' ? 0.5 : kind === 'wave' ? 0.62 : 0.55))
    return (
        <>
            {kind === 'ball' && <Draw d={WHIP_D} strokes={WHIP_STR} fade={span(v, tI + 0.9)} keys={[[0, 0, 0], [v, 0, 0], [tI, 0, 100], [tI + 0.4, 0, 100], [tI + 0.85, 0, 0], [ND, 0, 0]]} />}
            {kind === 'wave' && <Draw d={WAVE_D} strokes={WAVE_STR} fade={span(v, tI + 0.9)} keys={[[0, 0, 0], [v, 0, 0], [tI, 0, 100], [tI + 0.4, 0, 100], [tI + 0.85, 0, 0], [ND, 0, 0]]} />}
            {kind === 'arc' && (
                <>
                    <Draw d={SHIELD_D} strokes={WHIP_STR} fade={span(v + 0.05, tI + 0.62)} keys={[[0, 0, 0], [v + 0.05, 0, 0], [v + 0.3, 0, 100], [tI + 0.3, 0, 100], [tI + 0.6, 100, 100], [ND, 100, 100]]} />
                    <Fade pts={[[0, 0], [v + 0.25, 0], [v + 0.4, 0.32], [tI + 0.3, 0.32], [tI + 0.55, 0], [ND, 0]]}><ellipse cx={SHIELD[0]} cy={SHIELD[1]} rx={5} ry={12} fill={WATER} stroke="none" /></Fade>
                </>
            )}
            {kind === 'ball' && <FireBall v={v} tI={tI} />}
            {kind === 'wave' && <FireJet v={v} tI={tI} />}
            {kind === 'arc' && <FireCrescent v={v} tI={tI} />}
            {/* the strike's own flash at his fist */}
            <Fade pts={[[0, 0], [v - 0.02, 0], [v, 0.9], [v + 0.2, 0], [ND, 0]]}><circle cx={ZUK_AIM[0]} cy={ZUK_AIM[1]} r={5} {...GLOW} /></Fade>
            <Flare t={tI} />
            <SteamPuff t={tI} k={kind === 'wave' ? 1.35 : 1} />
            {kind !== 'ball' && <SteamPuff t={r2(tI + 0.2)} k={0.85} dx={kind === 'wave' ? 6 : -5} />}
            <Spray t={tI} />
        </>
    )
}
/** a burst of steam where flame meets water, at time t (k = how much of it) */
function SteamPuff({ t, k = 1, dx = 0 }: { t: number; k?: number; dx?: number }) {
    return (
        <Fade pts={[[0, 0], [t, 0], [t + 0.2, 0.95], [t + 0.8, 0.7], [t + 1.4, 0], [ND, 0]]}>
            <g transform={`translate(${r2(CLASH[0] + dx)} ${CLASH[1] + 2})`}>
                <Tr type="translate" pts={[[0, 0, 0], [t, 0, 4], [t + 1.4, 0, -14 * k]]}>
                    <Tr type="scale" pts={[[0, 0.5 * k, 0.5 * k], [t, 0.5 * k, 0.5 * k], [t + 1.4, 1.3 * k, 1.3 * k]]}>
                        <circle cx={-6} cy={0} r={6.4} fill="var(--sc-cloud)" stroke="currentColor" strokeWidth={1} />
                        <circle cx={5} cy={-2} r={7.4} fill="var(--sc-cloud)" stroke="currentColor" strokeWidth={1} />
                        <circle cx={0} cy={-8} r={6} fill="var(--sc-cloud)" stroke="currentColor" strokeWidth={1} />
                        <circle cx={-1} cy={-1} r={6.6} fill="var(--sc-cloud)" stroke="none" />
                    </Tr>
                </Tr>
            </g>
        </Fade>
    )
}

/* ───── the Avatar State lifts everything ───── */
/** While the state lasts (22 → 26.4 s) every character and every prop rises off the ground, bobbing a little and at their own pace, with a small glowing outline.
 *  The glow is one filter (a dilated, blurred copy of the shape's silhouette in a warm white, merged under the shape) whose opacity is keyed to the loop;
 *  it is only switched on for the groups while the state lasts, so the rest of the loop pays nothing for it. */
const FLOAT_ON = 21.9, FLOAT_OFF = 28.9
const GLOW_PTS: Pts = [[0, 0], [21.9, 0], [22.8, 0.95], [27.8, 0.95], [28.8, 0], [ND, 0]]
function GlowFilter({ id }: { id: string }) {
    const fz = useContext(Frozen)
    const a = norm(GLOW_PTS, ND)
    return (
        <defs>
            <filter id={id} x="-25%" y="-15%" width="150%" height="130%" colorInterpolationFilters="sRGB">
                <feMorphology in="SourceAlpha" operator="dilate" radius={0.7} result="fat" />
                <feGaussianBlur in="fat" stdDeviation={1.5} result="soft" />
                <feFlood style={{ floodColor: 'color-mix(in srgb, var(--scene-glow) 45%, #ffffff)' }} floodOpacity={fz !== null ? sample(GLOW_PTS, fz, ND)[0] : 0} result="tint">
                    {fz === null && <animate attributeName="flood-opacity" dur={`${ND}s`} repeatCount="indefinite" keyTimes={kt(a, ND)} values={a.map(q => q[1]).join(';')} />}
                </feFlood>
                <feComposite in="tint" in2="soft" operator="in" result="halo" />
                <feMerge><feMergeNode in="halo" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
        </defs>
    )
}
const floatPts = (h: number, d: number): Pts => [[0, 0, 0], [FLOAT_ON + d, 0, 0], [22.9 + d, 0, -h], [23.7 + d, 0, -h * 0.72], [24.6 + d, 0, -h], [25.8 + d, 0, -h * 0.8], [26.9 + d, 0, -h], [27.8 + d, 0, -h * 0.82], [28.8, 0, 0]]
/** a float that, with `fallAt`, stays up (bobbing) until just before that moment and then DROPS, speeding up, to land exactly at `fallAt` */
const floatFallPts = (h: number, d: number, fallAt: number): Pts => {
    const td = r2(fallAt - 0.34), out: Pts = [[0, 0, 0], [FLOAT_ON + d, 0, 0], [r2(22.9 + d), 0, -h]]
    for (let t = 23.4 + d; t < td - 0.2; t += 0.5) out.push([r2(t), 0, r2(-h * (0.92 + 0.08 * Math.cos((t - 22.9) * 2.6)))])
    out.push([td, 0, -h])
    for (let j = 1; j <= 6; j++) { const u = j / 6; out.push([r2(td + 0.34 * u), 0, r2(-h * (1 - u * u))]) }
    return out
}
function Float({ glow, h, d = 0, fallAt, children }: { glow: string; h: number; d?: number; fallAt?: number; children: ReactNode }) {
    const fz = useContext(Frozen)
    const on = `url(#${glow})`
    const off = fallAt !== undefined ? r2(fallAt - 0.34) : FLOAT_OFF
    return (
        <g filter={fz !== null ? on : undefined}>
            {fz === null && (
                <animate attributeName="filter" dur={`${ND}s`} repeatCount="indefinite" calcMode="discrete" keyTimes={`0;${r2(FLOAT_ON / ND)};${r2(off / ND)}`} values={`none;${on};none`} />
            )}
            <Tr type="translate" pts={fallAt !== undefined ? floatFallPts(h, d, fallAt) : floatPts(h, d)} smooth={fallAt === undefined}>{children}</Tr>
        </g>
    )
}

/** a soft ground shadow: the depth cue under every figure and prop; it shrinks and fades while the Avatar State lifts them off the ground */
function Shadow({ x, y, w, d = 0, still }: { x: number; y: number; w: number; d?: number; still?: boolean }) {
    if (still) return <ellipse cx={x} cy={r2(y + 0.5)} rx={r2(w)} ry={r2(w * 0.2)} fill="var(--sc-line)" stroke="none" opacity={0.16} />
    const up: Pts = [[0, 1, 1], [FLOAT_ON + d, 1, 1], [22.9 + d, 0.72, 0.72], [27.8 + d, 0.72, 0.72], [28.8, 1, 1]]
    return (
        <Fade pts={up.map(([t, v]) => [t, v === 1 ? 1 : 0.5])}>
            <g transform={`translate(${x} ${r2(y + 0.5)})`}>
                <Tr type="scale" pts={up} smooth>
                    <ellipse rx={r2(w)} ry={r2(w * 0.2)} fill="var(--sc-line)" stroke="none" opacity={0.16} />
                </Tr>
            </g>
        </Fade>
    )
}

/* ───── Cai and his stall ───── */
const C_HIT = 29.02                              // the Avatar State lets go at 28.8: the stall comes down
const C_END = RA + 0.65                         // everything is rebuilt, unseen, here
const STALL_FADE: Pts = [[0, 1], [RA, 1], [RA + 0.6, 0], [RA + 0.9, 0], [RA + 1.5, 1], [ND, 1]]
const GRAV = 320                                // the stall's own pixels a second²
type Fall = { pts: number[][]; tLand: number }
/** one piece thrown or dropped at `t0` from rest: it flies on a parabola (velocity vx, vy — y is down — in the stall's pixels), lands on `floor` (its y offset from where it started),
 *  bounces a couple of times, slows and stops. Sampled every 0.05 s as [seconds, dx, dy]. */
function fall(t0: number, vx: number, vy: number, floor: number, rest = 0.32, slide = 0.6): Fall {
    const pts: number[][] = []
    let x = 0, y = 0, u = vx, v = vy, t = 0, bounces = 0, tLand = -1
    for (let n = 0; n < 40; n++) {
        t += 0.05; v += GRAV * 0.05; x += u * 0.05; y += v * 0.05
        if (y >= floor) {
            y = floor
            if (tLand < 0) tLand = r2(t0 + t)
            if (Math.abs(v) < 40 || bounces >= 2) { v = 0; u *= slide ** 2 } else { v = -v * rest; u *= slide; bounces++ }
            if (v === 0 && Math.abs(u) < 3) { pts.push([r2(t0 + t), r2(x), r2(y)]); break }
        }
        pts.push([r2(t0 + t), r2(x), r2(y)])
    }
    return { pts, tLand: tLand < 0 ? r2(t0 + t) : tLand }
}
/** a track that sits at `rest` until the stall comes down, follows `samples`, holds the last one, and snaps back to `rest` at the reset (while the stall is invisible) */
const wreck = (rest: number[], samples: number[][], t0 = C_HIT): Pts => {
    const first = samples[0]?.[0] ?? t0 + 0.05
    const last = samples[samples.length - 1] ?? [0, ...rest]
    return [[0, ...rest], [r2(Math.min(t0, first - 0.01)), ...rest], ...samples, [C_END, ...last.slice(1)], [C_END + 0.01, ...rest]]
}
/** a rotation that eases in (a falling piece speeds up) from `from` to `to` degrees between t0 and t1 about (cx, cy), then holds */
const topple = (t0: number, t1: number, to: number, cx: number, cy: number): Pts => {
    const out: number[][] = [[0, 0, cx, cy], [C_HIT, 0, cx, cy]]
    for (let j = 1; j <= 8; j++) { const u = j / 8; out.push([r2(t0 + (t1 - t0) * u), r2(to * u * u), cx, cy]) }
    out.push([C_END, to, cx, cy], [C_END + 0.01, 0, cx, cy])
    return out
}
/** the wheel: thrown clear, lands, and rolls on until it slows and falls over — [seconds, dx, dy, degrees] */
function wheelRoll(t0: number): number[][] {
    const out: number[][] = []
    let x = 0, y = 0, v = -3, deg = 0, vx = -55, t = 0, rolling = false
    for (let n = 0; n < 40; n++) {
        t += 0.05
        if (!rolling) {
            v += GRAV * 0.05; y += v * 0.05; x += vx * 0.05; deg += vx * 0.05 / 12 * 57.3
            if (y >= 0) { y = 0; if (v > 90) v = -v * 0.3; else rolling = true }
        } else { vx *= 0.9; x += vx * 0.05; deg += vx * 0.05 / 12 * 57.3 }
        out.push([r2(t0 + t), r2(x), r2(y), r2(deg)])
        if (rolling && Math.abs(vx) < 2) break
    }
    return out
}

function Stall({ glow }: { glow: string }) {
    const { x, y, s } = CAST.stall
    const T = C_HIT
    const roof = fall(T + 0.1, -12, -26, 40)
    const bedL = fall(T + 0.18, -34, -36, 13), bedM = fall(T + 0.12, 0, -8, 12), bedR = fall(T + 0.2, 30, -42, 13)
    const wheel = wheelRoll(T + 0.08)
    const post = (side: 1 | -1) => fall(T + 0.34, 0, 0, 26 - 0)    // each post falls from its pivot to the ground while it topples outward
    const shards = Array.from({ length: 9 }, (_, i) => ({ i, f: fall(T + 0.14 + 0.02 * i, (hash(i, 1) - 0.5) * 110, -50 - hash(i, 2) * 90, 70 - 2 - hash(i, 3) * 2), x0: -42 + i * 10.5, rot: (hash(i, 4) - 0.5) * 540 }))
    const planks = Array.from({ length: 6 }, (_, i) => ({ i, f: fall(T + 0.16 + 0.03 * i, (hash(i, 5) - 0.5) * 120, -30 - hash(i, 6) * 80, 24 - hash(i, 7) * 3), x0: -30 + i * 12, rot: (hash(i, 8) - 0.5) * 360 }))
    const place = (f: Fall, rest: [number, number] = [0, 0]) => wreck(rest, f.pts.map(([t, dx, dy]) => [t, r2(rest[0] + dx), r2(rest[1] + dy)]))
    return (
        <Float glow={glow} h={22} d={0.2} fallAt={C_HIT}>
            <Fade pts={STALL_FADE}>
                <g transform={`translate(${x} ${y}) scale(${s})`}>
                    {/* the posts snap at the bed and topple outward, then drop */}
                    {([-1, 1] as const).map(sd => (
                        <Tr key={sd} type="translate" pts={place(post(sd))} smooth={false}>
                            <Tr type="rotate" pts={topple(T + 0.1, T + 0.7, sd * 84, sd * 34, -26)} smooth><StallPosts side={sd < 0 ? 'left' : 'right'} /></Tr>
                        </Tr>
                    ))}
                    {/* the bed breaks into three: the ends fly off and spin, the middle drops straight down */}
                    <Tr type="translate" pts={place(bedL)}><Tr type="rotate" pts={topple(T + 0.18, T + 0.8, -38, -36, -10)} smooth><StallBed part="left" /></Tr></Tr>
                    <Tr type="translate" pts={place(bedM)}><Tr type="rotate" pts={topple(T + 0.12, T + 0.6, 5, 0, -10)} smooth><StallBed part="mid" /></Tr></Tr>
                    <Tr type="translate" pts={place(bedR)}><Tr type="rotate" pts={topple(T + 0.2, T + 0.8, 34, 36, -10)} smooth><StallBed part="right" /></Tr></Tr>
                    <Tr type="rotate" pts={topple(T + 0.1, T + 0.6, 78, 32, -10)} smooth><StallLegs /></Tr>
                    <Tr type="rotate" pts={topple(T + 0.2, T + 0.8, 22, 36, -18)} smooth><StallShafts /></Tr>
                    {/* the cabbages go up and out, each landing and rolling its own way */}
                    {HEAP.map(([hx, hy], i) => {
                        const f = fall(T + 0.12 + 0.025 * i, (hx + (hash(i, 9) - 0.5) * 30) * 1.1, -120 - hash(i, 10) * 70, -6 - hy, 0.38, 0.8)
                        const sg = hx + (hash(i, 9) - 0.5) * 30 >= 0 ? 1 : -1
                        return (
                            <Tr key={i} type="translate" pts={wreck([hx, hy], f.pts.map(([t, dx, dy]) => [t, r2(hx + dx), r2(hy + dy)]))}>
                                <Tr type="rotate" pts={[[0, 0], [T + 0.1, 0], [f.tLand, 300 * sg], [r2(f.tLand + 0.6), 400 * sg], [C_END, 400 * sg], [C_END + 0.01, 0]]}><Cabbage /></Tr>
                            </Tr>
                        )
                    })}
                    {/* the wheel pops off and rolls away, then wobbles over */}
                    <Tr type="translate" pts={wreck([-16, -11], wheel.map(([t, dx, dy]) => [t, r2(-16 + dx), r2(-11 + dy)]))}>
                        <Tr type="rotate" pts={wreck([0], wheel.map(([t, , , d]) => [t, d]))}><StallWheel /></Tr>
                    </Tr>
                    {/* the roof comes down on the heap, tilting, and slides */}
                    <Tr type="translate" pts={wreck([0, 0], [...roof.pts.map(([t, dx, dy]) => [t, dx, dy]), [r2(roof.tLand + 0.3), -22, 46]])} smooth={false}>
                        <Tr type="rotate" pts={topple(T + 0.1, T + 0.75, -20, 0, -70)} smooth><StallRoof /></Tr>
                    </Tr>
                    {/* thatch and splintered planks fly */}
                    <Fade pts={[[0, 0], [T + 0.08, 0], [T + 0.1, 1], [RA + 0.5, 1], [RA + 0.6, 0], [ND, 0]]}>
                        {shards.map(({ i, f, x0, rot }) => (
                            <Tr key={`s${i}`} type="translate" pts={wreck([x0, -70], f.pts.map(([t, dx, dy]) => [t, r2(x0 + dx), r2(-70 + dy)]))}>
                                <Tr type="rotate" pts={[[0, 0], [T + 0.1, 0], [f.tLand, rot], [C_END, rot], [C_END + 0.01, 0]]}><rect x={-4} y={-0.9} width={8} height={1.8} fill={AV_YELLOW} stroke="currentColor" strokeWidth={0.6} /></Tr>
                            </Tr>
                        ))}
                        {planks.map(({ i, f, x0, rot }) => (
                            <Tr key={`p${i}`} type="translate" pts={wreck([x0, -18], f.pts.map(([t, dx, dy]) => [t, r2(x0 + dx), r2(-18 + dy)]))}>
                                <Tr type="rotate" pts={[[0, 0], [T + 0.1, 0], [f.tLand, rot], [C_END, rot], [C_END + 0.01, 0]]}><rect x={-6} y={-1.1} width={12} height={2.2} fill="color-mix(in srgb, var(--sc-trunk) 60%, var(--sc-sign))" stroke="currentColor" strokeWidth={0.7} /></Tr>
                            </Tr>
                        ))}
                    </Fade>
                    {/* the crash: a shock ring along the ground, then dust when the wheel goes and again when the roof lands */}
                    <Fade pts={[[0, 0], [T, 0], [T + 0.05, 0.85], [T + 0.7, 0], [ND, 0]]}>
                        <Tr type="scale" pts={[[0, 0.3, 0.3], [T, 0.3, 0.3], [T + 0.7, 4.4, 3]]}><ellipse cx={0} cy={-1} rx={22} ry={3} fill="none" stroke="currentColor" strokeWidth={1.6} /></Tr>
                    </Fade>
                    {/* dust: when the wheel goes, and again when the roof lands */}
                    {[[T + 0.1, -2], [T + 0.55, 14]].map(([t, cx2]) => (
                        <Fade key={t} pts={[[0, 0], [t, 0], [t + 0.15, 0.9], [t + 1.3, 0], [ND, 0]]}>
                            <Tr type="scale" pts={[[0, 0.5, 0.5], [t, 0.5, 0.5], [t + 1.3, 1.7, 1.4]]}>
                                {[-34, 0, 34].map(dx => <circle key={dx} cx={cx2 + dx} cy={-6} r={8} fill="var(--sc-cloud)" stroke="currentColor" strokeWidth={1.2} />)}
                            </Tr>
                        </Fade>
                    ))}
                    {/* the standing stall: the heap's cabbages are drawn first (they leave first), then the bed, wheel, legs, posts and roof that the tracks above move */}
                </g>
            </Fade>
        </Float>
    )
}

/** a sway (degrees) about his feet, repeating every `dur` seconds */
const caiSway = (x: number, y: number, deg: number, dur: number) => (
    <Live><animateTransform attributeName="transform" type="rotate" values={`0 ${x} ${y};${-deg} ${x} ${y};0 ${x} ${y};${deg} ${x} ${y};0 ${x} ${y}`} dur={`${dur}s`} repeatCount="indefinite" /></Live>
)
/** Cai, beside his stall on its left. Everyday: a cabbage hugged to his cheek, rocking a little; he floats in the Avatar State like everything else. When the stall crashes he jumps, clutches his head and
 *  stares (wide-eyed and speechless while Aang speaks and through his own "My cabbages!"), and turns resigned for "Oh, forget it." */
function Merchant({ glow }: { glow: string }) {
    const { x, y, s } = CAST.cai
    return (
        <Float glow={glow} h={8} d={0.3}>
            <Fade pts={[[0, 1], [C_HIT - 0.05, 1], [C_HIT, 0], [RA + 0.9, 0], [RA + 1.5, 1], [ND, 1]]}>
                <g>{caiSway(x, y, 1.2, 3.4)}<CabbageMerchant x={x} y={y} s={s} pose="hug" face="happy" /></g>
            </Fade>
            <Tr type="translate" pts={[[0, 0, 0], [C_HIT, 0, 0], [C_HIT + 0.12, 0, -7], [C_HIT + 0.3, 0, 0], [ND, 0, 0]]} smooth>
                <Fade pts={[[0, 0], [C_HIT - 0.05, 0], [C_HIT, 1], [38.9, 1], [39.0, 0], [ND, 0]]}>
                    <g>{caiSway(x, y, 1.4, 0.2)}<CabbageMerchant x={x} y={y} s={s} pose="panic" face="shock" /></g>
                </Fade>
                <Fade pts={[[0, 0], [38.9, 0], [39.0, 1], [RA, 1], [RA + 0.6, 0], [ND, 0]]}>
                    <g>{caiSway(x, y, 2.2, 1.6)}<CabbageMerchant x={x} y={y} s={s} pose="panic" face="resigned" /></g>
                </Fade>
            </Tr>
        </Float>
    )
}

export function HackathonNature({ reduce }: { reduce: boolean }) {
    const aangY = AANG_Y
    const ringId = useId().replace(/[^a-zA-Z0-9]/g, '')
    const cyA = CY_A                            // the centre of the Avatar State, before he lifts
    const glow = ringId + 'glow'
    const { sokka, board, momo, katara, zuko, iroh, toph, cai, stall } = CAST
    const kat = (t: number, deg: number): number[] => [t, deg, 7.8, -48.6]
    const zuk = (t: number, deg: number): number[] => [t, deg, -8.6, -52.6]
    /** Katara: a smooth swirl (the arm rides a sine wave, two and a bit turns, sampled every 0.17 s and eased between samples), then, for each exchange, the arm of its move */
    const swirlArm = Array.from({ length: 21 }, (_, i) => kat(r2(4.8 + i * 0.17), r2(-8 + 26 * Math.sin((i * 0.17 * Math.PI * 2) / 1.7))))
    const katPts: number[][] = [kat(0, KAT_REST), kat(3.7, KAT_REST), kat(4.0, KAT_TOUCH), kat(4.25, KAT_TOUCH), kat(4.7, -8), ...swirlArm, kat(8.3, -10), ...EXCH.flatMap(({ v, kind }) => KAT_ARM[kind].map(([t, d]) => kat(r2(v + t), d))), kat(21.2, -6), kat(21.7, -12), kat(22.2, -80), kat(22.5, -75), kat(27.7, -75), kat(28.8, 0), kat(30.4, KAT_REST)]
    /** Zuko: a chambered fist and a strike for each exchange (quick, sharp), resting guarded between, then the arm comes up for Aang */
    const zukPts: number[][] = [zuk(0, -65), zuk(8.2, -65), ...EXCH.flatMap(({ v, kind }) => ZUK_ARM[kind].map(([t, d]) => zuk(r2(v + t), d))), zuk(21.3, -65), zuk(21.7, -86), zuk(22.05, 86), zuk(22.35, 78), zuk(27.7, 78), zuk(28.8, -65)]
    /** the bodies: Katara's weight travels (back as she pulls, forward as she thrusts); Zuko coils, then drives forward into the strike */
    const bodyTrack = (who: 'kat' | 'zuk', f: (m: Moves) => [number, number, number][], g: (m: Moves) => [number, number][], cx: number, cy: number) => ({
        mv: [[0, 0, 0], ...EXCH.flatMap(({ v, kind }) => f((who === 'kat' ? KAT_BODY : ZUK_BODY)[kind]).map(([t, x, y]) => [r2(v + t), x, y])), [21.2, 0, 0]] as Pts,
        lean: [[0, 0, cx, cy], ...EXCH.flatMap(({ v, kind }) => g((who === 'kat' ? KAT_BODY : ZUK_BODY)[kind]).map(([t, d]) => [r2(v + t), d, cx, cy])), [21.2, 0, cx, cy]] as Pts,
    })
    const katBody = bodyTrack('kat', m => m.mv, m => m.lean, katara.x, katara.y)
    const zukBody = bodyTrack('zuk', m => m.mv, m => m.lean, zuko.x, zuko.y)
    /** Toph's arms: angles for her LEFT arm (positive = swinging up and out, clockwise); the right arm mirrors them. [seconds, degrees] */
    const upper = (sx: 1 | -1): Pts => TOPH_UPPER.map(([t, a]) => [t, -sx * a, sx * 7.6, -41])
    const fore = (sx: 1 | -1): Pts => TOPH_FORE.map(([t, a]) => [t, -sx * a, sx * 13.4, -33.6])
    /** Sokka's eyes sweep along the lines of the scroll, down a line at a time, then glance across to Aang when the Avatar State takes him */
    const read: Pts = []
    for (let t = 0; t < 21; t += 2.4) read.push([r2(t), -1.2, -0.3], [r2(t + 1.0), 1.2, -0.3], [r2(t + 1.1), -1.2, 0.5], [r2(t + 2.2), 1.2, 0.5])
    read.push([21.6, 0, 0], [22.0, 2.4, -1.4], [29.4, 2.4, -1.4], [30.2, 0, 0])
    return (
        <DurCtx.Provider value={ND}>
            <Frozen.Provider value={reduce ? FREEZE_NATURE : null}>
                <GlowFilter id={glow} />
                {/* sky: a warm band that runs all the way round the horizon at totality, a few clouds and birds (the lane round the sun, x ≈ 300–360, stays clear) */}
                <Fade pts={NATURE_SKY}>
                    <HorizonGlow cx={396} rx={340} />
                </Fade>
                <Cloud x={90} y={30} s={0.5} o={0.9} drift />
                <Cloud x={222} y={22} s={0.3} o={0.8} drift driftClass="scene-cloud--b" />
                <Cloud x={560} y={22} s={0.42} o={0.86} drift driftClass="scene-cloud--b" />
                <Cloud x={742} y={44} s={0.3} o={0.8} drift />
                {/* the birds go quiet as the light fails, and come back with it */}
                <Fade pts={[[0, 1], [14, 1], [17, 0], [29.9, 0], [31.9, 1], [ND, 1]]}>
                    <Bird x={640} y={10} s={0.5} className="scene-fly" />
                    <Bird x={662} y={18} s={0.36} className="scene-fly" />
                </Fade>
                {/* the light drains out of the sky as the moon covers the sun */}
                <Fade pts={DIM}><rect x={0} y={0} width={780} height={150} fill={DUSK} stroke="none" /></Fade>
                <Fade pts={[[0, 0], [16.4, 0], [17.8, 0.85], [28.7, 0.85], [29.6, 0], [ND, 0]]}>
                    <g color="var(--sc-snow)"><Stars w={780} h={62} n={26} seed={11} /></g>
                </Fade>
                {/* the eclipse: the sun (its halo, disc and rays) with the moon sliding across it; the moon is only seen where it is in front of the sun until the sky is dark enough to show it */}
                <Fade pts={[[0, 1], [17.0, 1], [17.6, 0], [28.4, 0], [29.0, 1], [ND, 1]]}>
                    <g transform={`translate(${ECL[0]} ${ECL[1]})`}>
                        <Halo r={38} a={1.8} />
                        <circle r={SUN_R} fill="var(--scene-glow)" stroke="currentColor" strokeWidth={1.4} />
                    </g>
                </Fade>
                <clipPath id={`${ringId}ecl`}><circle cx={ECL[0]} cy={ECL[1]} r={MOON_R} /></clipPath>
                <g clipPath={`url(#${ringId}ecl)`}>
                    <g transform={`translate(${ECL[0]} ${ECL[1]})`}>
                        <Tr type="translate" pts={MOON}><circle r={MOON_R} fill={MOON_FILL} stroke="none" /></Tr>
                    </g>
                </g>
                {/* totality: the black disc inside a thick yellow-orange glow (as in the show) with a thin bright ring at its edge, and a bead of light ("diamond ring") either side of it */}
                <defs>
                    <radialGradient id={`${ringId}cor`}>
                        <stop offset="0.3" stopColor="var(--scene-glow)" stopOpacity="1" />
                        <stop offset="0.4" stopColor="var(--scene-glow)" stopOpacity="0.8" />
                        <stop offset="0.58" stopColor="var(--sc-flame)" stopOpacity="0.4" />
                        <stop offset="0.8" stopColor="var(--sc-flame)" stopOpacity="0.12" />
                        <stop offset="1" stopColor="var(--sc-flame)" stopOpacity="0" />
                    </radialGradient>
                </defs>
                <Fade pts={[[0, 0], [16.9, 0], [17.8, 1], [28.6, 1], [29.2, 0], [ND, 0]]}>
                    <g transform={`translate(${ECL[0]} ${ECL[1]})`}>
                        <circle r={54} fill={`url(#${ringId}cor)`} stroke="none" />
                        <circle r={MOON_R + 0.8} fill="none" stroke="var(--sc-snow)" strokeWidth={1.4} opacity={0.85} />
                        <circle r={MOON_R} fill={MOON_FILL} stroke="none" />
                    </g>
                </Fade>
                <Fade pts={[[0, 0], [16.7, 0], [17.1, 1], [17.7, 0], [ND, 0]]}><DiamondBead x={ECL[0] - 12} y={ECL[1] - 3} /></Fade>
                <Fade pts={[[0, 0], [28.4, 0], [28.7, 1], [29.3, 0], [ND, 0]]}><DiamondBead x={ECL[0] + 12} y={ECL[1] + 3} /></Fade>
                {/* Sozin's comet: the sky goes the dusky red of the finale, and the comet crosses it */}
                <defs>
                    <linearGradient id={`${ringId}red`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="color-mix(in srgb, var(--sc-panel) 30%, color-mix(in srgb, var(--sc-accent) 40%, black))" />
                        <stop offset="0.6" stopColor="var(--sc-accent)" />
                        <stop offset="1" stopColor="var(--sc-flame)" />
                    </linearGradient>
                </defs>
                <Fade pts={SKY_RED}><rect x={0} y={0} width={780} height={150} fill={`url(#${ringId}red)`} stroke="none" /></Fade>
                <SkyStreaks />
                <Comet />
                {/* the Avatar State turns the sky red-gold, as in the show */}
                <Fade pts={winN(21.8, 28.8)}>
                    {[230, 200, 170, 140, 110].map(r => <ellipse key={r} cx={X.aang} cy={52} rx={r} ry={r * 0.56} fill="var(--sc-accent)" opacity={0.055} />)}
                    {[110, 85, 62].map(r => <ellipse key={r} cx={X.aang} cy={52} rx={r} ry={r * 0.6} fill={FLAME} opacity={0.07} />)}
                    {[[20, 150, 6], [44, 190, 8], [72, 170, 7], [98, 210, 9]].map(([y, rx, ry], i) => <ellipse key={i} cx={X.aang + (i % 2 ? 24 : -20)} cy={y} rx={rx} ry={ry} fill="var(--scene-glow)" opacity={0.1} />)}
                </Fade>
                {/* rays of light turning slowly behind him */}
                <Fade pts={winN(22.2, 28.6)}>
                    <g transform={`translate(${X.aang} 48)`} stroke="var(--scene-glow)" strokeLinecap="round" fill="none">
                        <Live><animateTransform attributeName="transform" type="rotate" values="0;360" dur="36s" repeatCount="indefinite" additive="sum" /></Live>
                        {Array.from({ length: 14 }, (_, i) => <path key={i} d="M0 -58 L0 -118" transform={`rotate(${i * (360 / 14)})`} strokeWidth={i % 2 ? 1.2 : 2.4} opacity={i % 2 ? 0.14 : 0.2} />)}
                    </g>
                </Fade>
                {/* the dusk of totality: fireflies come out */}
                <Fade pts={[[0, 0], [16.5, 0], [18.5, 1], [29.4, 1], [31.4, 0], [ND, 0]]}>
                    <Firefly x={28} y={92} delay={0.4} /><Firefly x={176} y={60} delay={1.1} /><Firefly x={470} y={58} delay={0.2} /><Firefly x={668} y={72} delay={1.7} />
                </Fade>
                <Land />

                {/* soft ground shadows: the depth cue under every figure and prop; they shrink and fade as the Avatar State lifts them */}
                <Shadow x={stall.x} y={stall.y} w={52 * stall.s} d={0.35} /><Shadow x={cai.x} y={cai.y} w={12 * cai.s / 0.9} d={0.3} />
                <Shadow x={board.x} y={board.y} w={20 * board.s} d={0.1} /><Shadow x={sokka.x} y={sokka.y} w={12 * sokka.s / 0.8} d={0.1} />
                <Shadow x={iroh.x} y={iroh.y} w={26 * iroh.s / 0.92} d={0.15} />
                {/* Katara and Zuko stay planted: they are holding their elements out to Aang, so their shadows do not shrink */}
                <Shadow x={katara.x} y={katara.y} w={11 * katara.s / 0.93} still /><Shadow x={zuko.x} y={zuko.y} w={12 * zuko.s / 0.93} still />
                <Shadow x={X.aang} y={G} w={42} d={0.2} /><Shadow x={X.aang + 47} y={G} w={4} d={0.12} />
                <Shadow x={toph.x} y={toph.y} w={12 * toph.s / 0.84} d={0.3} />

                {/* ── 0 · Cai the cabbage merchant behind his stall, on the right in the back row. He hugs a cabbage to his cheek; both float in the Avatar State; when it lets go the stall
                       comes down in pieces (posts topple, the bed breaks in three, the wheel pops off and rolls away, the roof comes down, the cabbages scatter) and he clutches his head:
                       silent while Aang speaks, then "My cabbages!" and, a moment later, "Oh, forget it." ── */}
                <Merchant glow={glow} />
                <Stall glow={glow} />

                {/* ── 1 · Sokka reads a scroll beside the submarine blueprint (back row). The board and Momo float on their own in the Avatar State ── */}
                <Float glow={glow} h={6} d={0.1}><Board x={board.x} y={board.y} s={board.s} /></Float>
                <Float glow={glow} h={17} d={0.45}>
                    <Fade pts={[[0, 1], [21.9, 1], [22.1, 0], [28.9, 0], [29.1, 1], [ND, 1]]}><Momo x={momo.x} y={momo.y} s={momo.s} /></Fade>
                    <Fade pts={[[0, 0], [21.9, 0], [22.1, 1], [28.9, 1], [29.1, 0], [ND, 0]]}><Momo x={momo.x} y={momo.y} s={momo.s} flap /></Fade>
                </Float>
                <Float glow={glow} h={8} d={0.1}>
                    <Sokka x={sokka.x} y={sokka.y} s={sokka.s} boomerang={false} hand="left" scroll
                           eyesWrap={eyes => <Tr type="translate" pts={read}>{eyes}</Tr>}
                           armFx={<Live><animateTransform attributeName="transform" type="rotate" values="0 0 -40;-1 0 -40;0.7 0 -40;-0.7 0 -40;0 0 -40" dur="3.6s" repeatCount="indefinite" /></Live>} />
                </Float>

                {/* ── 2 · Katara's ribbon: she swirls it, then aims it at Zuko ── */}
                <Tr type="translate" pts={katBody.mv} smooth>
                    <Tr type="rotate" pts={katBody.lean} smooth>
                        {/* the first whirl winds AROUND her: the half of the spiral that passes behind her is drawn before her, the half in front of her after */}
                        <SwirlHalf id={`${ringId}swb`} side="back" />
                        <Katara x={katara.x} y={katara.y} s={katara.s}
                                armWrap={arm => (
                                    <Tr type="rotate" pts={katPts} smooth>
                                        {arm}
                                        {EXCH.map(({ v }) => <Fade key={v} pts={span(v - 0.45, v + 0.03)}><circle cx={26.4} cy={-46.8} r={3.1} fill={WATER} stroke="currentColor" strokeWidth={0.9} /></Fade>)}
                                    </Tr>
                                )} />
                        {/* her waterskin, on her hip: before the swirl and before every move she dips her hand to it and draws the water out, up to her raised hand */}
                        <g transform={`translate(${katara.x} ${katara.y}) scale(${katara.s})`}>
                            <g transform="translate(1.4 0)">
                                <path d="M13 -27.4 Q17.8 -26.6 18.2 -20.8 Q18.4 -14.4 15.2 -13.2 Q11.6 -14.4 11.8 -20.8 Q11.9 -25.4 13 -27.4 Z" {...F} fill={AV_BOOT} strokeWidth={1} />
                                <rect x={13.6} y={-29.6} width={3} height={2.6} rx={0.6} {...F} fill={AV_TRIM} strokeWidth={0.8} />
                                <path d="M12.6 -24.4 Q15 -22.4 17.4 -24.4" {...L} strokeWidth={0.7} />
                            </g>
                            <Tether t0={4.25} t1={4.7} tEnd={4.9} a0={KAT_TOUCH} a1={-8} />
                            {EXCH.map(({ v, kind }) => <Tether key={v} t0={r2(v - 0.88)} t1={r2(v - 0.45)} tEnd={v} a0={KAT_TOUCH} a1={KAT_WIND[kind]} />)}
                        </g>
                        <SwirlHalf id={`${ringId}swf`} side="front" />
                    </Tr>
                </Tr>

                {/* ── 3 · Katara and Zuko practise, four exchanges with room to breathe: water in tai chi's flowing way, fire in Northern Shaolin's sharp one ── */}
                {EXCH.map(({ v, kind }) => <Exchange key={v} v={v} kind={kind} />)}
                <Tr type="translate" pts={zukBody.mv} smooth>
                    <Tr type="rotate" pts={zukBody.lean} smooth>
                        <Zuko x={zuko.x} y={zuko.y} s={zuko.s}
                              armWrap={arm => (
                                  <Tr type="rotate" pts={zukPts} smooth>
                                      {arm}
                                  </Tr>
                              )} />
                    </Tr>
                </Tr>
                {/* ── 4 · Iroh warms his own tea with a breath of fire ── */}
                <Float glow={glow} h={7} d={0.15}>
                    <Iroh x={iroh.x} y={iroh.y} s={iroh.s}
                          cupWrap={arm => (
                              <Tr type="rotate" pts={[[0, 0, -11, -36], [13.4, 0, -11, -36], [13.9, 8, -11, -36], [15.6, 8, -11, -36], [16.2, 0, -11, -36]]} smooth>
                                  {arm}
                              </Tr>
                          )}
                          cupFx={
                              <>
                                  {/* the tea warms: it glows from the breath of fire, and steams */}
                                  <Fade pts={[[0, 0], [14.2, 0], [14.8, 0.8], [21.5, 0.8], [22.4, 0], [ND, 0]]}>
                                      <ellipse cx={-24.7} cy={-40.2} rx={3.1} ry={0.8} fill="var(--scene-glow)" stroke="none" />
                                  </Fade>
                                  <Fade pts={[[0, 0], [14.6, 0], [15.1, 0.9], [21.5, 0.9], [22.4, 0], [ND, 0]]}>
                                      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth={0.9} opacity={0.65}>
                                          <path d="M-25.9 -41.6 q-1.8 -2 0 -3.8 q1.8 -1.9 0 -3.8" strokeDasharray="2.6 1.8"><Live><animate attributeName="stroke-dashoffset" values="0;-8.8" dur="1.3s" repeatCount="indefinite" /></Live></path>
                                          <path d="M-23.3 -41.6 q1.8 -2.2 0 -4 q-1.8 -2 0 -4.4" strokeDasharray="2.6 1.8"><Live><animate attributeName="stroke-dashoffset" values="0;-8.8" dur="1.7s" repeatCount="indefinite" /></Live></path>
                                      </g>
                                  </Fade>
                              </>
                          } />
                    {/* Iroh is a firebender: he breathes a short jet of fire over his cup to warm the tea (from his mouth, in his own frame) */}
                    <g transform={`translate(${iroh.x} ${iroh.y}) scale(${iroh.s})`}>
                        <Fade pts={[[0, 0], [14.0, 0], [14.12, 1], [14.85, 1], [15.0, 0], [ND, 0]]}>
                            <g transform="translate(-2.5 -41.2)">
                                <Tr type="scale" pts={[[0, 0.3, 0.3], [14.0, 0.3, 0.3], [14.25, 0.85, 0.85], [14.8, 0.85, 0.85], [15.0, 0.4, 0.4], [ND, 0.4, 0.4]]}><Flame /></Tr>
                            </g>
                        </Fade>
                    </g>
                </Float>

                {/* ── 6 · Aang: meditation → arrows lit → the Avatar State, ringed by what his friends send him ── */}
                {/* Katara's and Zuko's elements, thrown across the strip (their hands glow as they let go) */}
                <Fade pts={winN(21.9, WATER_S.tailEnd + 0.4)}><circle cx={KAT_UP[0]} cy={KAT_UP[1]} r={6.5} fill={WATER} opacity={0.5} stroke="none" /></Fade>
                <Fade pts={winN(21.8, FIRE_S.tailEnd + 0.4)}><circle cx={ZUK_UP[0]} cy={ZUK_UP[1]} r={6.5} {...GLOW} opacity={0.55} /></Fade>
                <Stream id={`${ringId}wsb`} plan={WATER_S} kind="water" layer="back" />
                <Stream id={`${ringId}fsb`} plan={FIRE_S} kind="fire" layer="back" />
                <RockEffects glow={glow} />
                {/* his staff, stood on the ground to the right of the rock (our right); it floats on its own when the state takes him and, as it ends, comes to his hand */}
                <Fade pts={[[0, 1], [28.95, 1], [29.02, 0], [RA + 0.9, 0], [RA + 1.5, 1], [ND, 1]]}>
                    <Tr type="translate" pts={STAFF} smooth>
                        <Float glow={glow} h={11} d={0.12}><Glider x={X.aang + 47} y={G} r={-3} s={1} /></Float>
                    </Tr>
                </Fade>
                <Debris />
                {/* the rock and Aang on it rise together at Toph's bidding (17.3 → 19.5 s), shake with her strain, then (at 21.55 s) the rock breaks apart as the state takes him */}
                <RockRise>
                    <Fade pts={[[0, 1], [T_SPLIT, 1], [T_SPLIT + 0.2, 0], [RA + 0.9, 0], [RA + 1.5, 1], [ND, 1]]}>
                        <MeditationRock x={X.aang} y={G} />
                        <g transform={`translate(${X.aang} ${G})`}><RockSeams /></g>
                    </Fade>
                    <Fade pts={[[0, 1], [21.5, 1], [22.0, 0], [RA + 0.9, 0], [RA + 1.5, 1], [ND, 1]]}>
                        <AangMeditate x={X.aang} y={aangY} animate={false} />
                        <g transform={`translate(${X.aang} ${aangY})`}><AangLit /></g>
                    </Fade>
                </RockRise>
                {/* when it lets go he stands in front of the rubble with his staff in his hand */}
                <Fade pts={[[0, 0], [28.8, 0], [29.2, 1], [RA, 1], [RA + 0.6, 0], [ND, 0]]}>
                    <Aang x={X.aang} y={G + 5} s={1} />
                </Fade>
                {/* the pillar of light: stacked translucent columns, widest and faintest outside */}
                <Fade pts={[[0, 0], [21.6, 0], [22.4, 1], [27.8, 1], [28.7, 0], [ND, 0]]}>
                    <g fill={WATER} stroke="none">
                        <rect x={X.aang - 14} y={0} width={28} height={aangY} rx={14} opacity={0.08} />
                        <rect x={X.aang - 8} y={0} width={16} height={aangY} rx={8} opacity={0.12} />
                    </g>
                    <rect x={X.aang - 3} y={0} width={6} height={aangY} rx={3} fill={LIT} opacity={0.3} />
                </Fade>
                {/* shockwaves: two rings of light roll out across the ground as the state takes him */}
                {[0, 0.5].map(d => (
                    <Fade key={d} pts={[[0, 0], [21.6 + d, 0], [21.7 + d, 0.85], [23.4 + d, 0], [ND, 0]]}>
                        <g transform={`translate(${X.aang} ${G - 1})`}>
                            <Tr type="scale" pts={[[0, 0.3, 0.3], [21.6 + d, 0.3, 0.3], [23.4 + d, 9, 9]]}>
                                <ellipse rx={20} ry={2.2} fill="none" stroke="var(--sc-snow)" strokeWidth={1.6} vectorEffect="non-scaling-stroke" />
                            </Tr>
                        </g>
                    </Fade>
                ))}
                {/* dust ring where he leaves the rock */}
                <Fade pts={[[0, 0], [21.6, 0], [22.0, 0.8], [23.2, 0], [ND, 0]]}>
                    <g transform={`translate(${X.aang} ${aangY + 1})`}>
                        <Tr type="scale" pts={[[0, 0.4, 0.4], [21.6, 0.4, 0.4], [23.2, 1.8, 1.8]]}>
                            <ellipse rx={22} ry={4} fill="none" stroke="currentColor" strokeWidth={1.1} />
                        </Tr>
                    </g>
                </Fade>
                <Tr type="translate" pts={[[0, 0, 0], [21.7, 0, 0], [22.9, 0, -34], [27.7, 0, -34], [28.8, 0, 0]]} smooth>
                    <StoneRing id={ringId + 'sb'} cx={X.aang} cy={STONE_1.cy} layer="back" />
                    <WaterRing id={ringId + 'wb'} cx={X.aang} cy={WATER_R.cy} layer="back" />
                    <FireRing id={ringId + 'fb'} cx={X.aang} cy={FIRE_R.cy} layer="back" />
                    <AirSphere cx={X.aang} cy={cyA} />
                    <Fade pts={[[0, 0], [21.5, 0], [22.0, 1], [28.8, 1], [29.2, 0], [ND, 0]]}>
                        <Tr type="translate" pts={[[0, 0, 0], [27.7, 0, 0], [28.9, 0, G + 5 - aangY]]} smooth>
                            <AangAvatarState x={X.aang} y={aangY} />
                        </Tr>
                    </Fade>
                    <AirSphere cx={X.aang} cy={cyA} front />
                    <WaterRing id={ringId + 'wf'} cx={X.aang} cy={WATER_R.cy} layer="front" />
                    <FireRing id={ringId + 'ff'} cx={X.aang} cy={FIRE_R.cy} layer="front" />
                    <StoneRing id={ringId + 'sf'} cx={X.aang} cy={STONE_1.cy} layer="front" />
                </Tr>
                {/* the near side of each stream, over him (the far side and the rope are behind him, above) */}
                <Stream id={`${ringId}wsf`} plan={WATER_S} kind="water" layer="front" />
                <Stream id={`${ringId}fsf`} plan={FIRE_S} kind="fire" layer="front" />
                {/* the fixed points where the elements meet the air ball */}
                <Contact at={CONTACT_F} t={r2(FIRE_S.t0 + FIRE_S.lr / STREAM_V)} tone="fire" />
                <Contact at={CONTACT_W} t={r2(WATER_S.t0 + WATER_S.lr / STREAM_V)} tone="water" />
                <Contact at={CONTACT_S} t={CHUNKS[0].te} tone="stone" />

                {/* Iroh's steam swirls up as the light peaks */}
                <Fade pts={winN(22.4, 28.4)}>
                    <path d="M-2 0 C-6 -6 4 -10 0 -17 C-4 -22 4 -26 0 -32" transform={`translate(${CUP[0] + 2} ${CUP[1] - 4})`} {...L} strokeWidth={1.4} opacity={0.7}>
                        <Live><animate attributeName="stroke-dashoffset" values="0;-14" dur="1.4s" repeatCount="indefinite" /></Live>
                    </path>
                </Fade>

                {/* ── 5 · Toph, front row: she stomps, drops her arms, and the rock under Aang comes up as her arms rise from the shoulder and the elbow;
                       at the release they snap forward and settle back to her guard ── */}
                {[0, 0.5].map(d => (
                    <ellipse key={d} cx={toph.x} cy={toph.y - 1} rx={6} ry={1.6} fill="none" stroke="currentColor" strokeWidth={1} opacity={0}>
                        <Attr name="rx" pts={[[0, 6], [17.0 + d, 6], [18.4 + d, 40], [ND, 40]]} />
                        <Attr name="opacity" pts={[[0, 0], [17.0 + d, 0], [17.05 + d, 0.6], [18.4 + d, 0], [ND, 0]]} />
                    </ellipse>
                ))}
                <Float glow={glow} h={8} d={0.3}>
                    <Tr type="translate" pts={[[0, 0, 0], [17.0, 0, 0], [17.25, 0, -5], [17.5, 0, 0]]}>
                        <Toph x={toph.x} y={toph.y} s={toph.s}
                              upperWrap={(side, n) => <Tr type="rotate" pts={upper(side === 'l' ? -1 : 1)} smooth>{n}</Tr>}
                              foreWrap={(side, n) => <Tr type="rotate" pts={fore(side === 'l' ? -1 : 1)} smooth>{n}</Tr>} />
                    </Tr>
                </Float>
                <RockEffects glow={glow} front />

                {/* the dimmed light of the eclipse over the land and everyone on it (the glows of fire and water are drawn above it, in their own colour) */}
                <Fade pts={AMBIENT}><rect x={0} y={0} width={780} height={150} fill={DUSK} stroke="none" /></Fade>

                {/* ── the speech bubbles, last so nothing draws over them: each tail points at its speaker's head ── */}
                <Say cx={sokka.x - 14} y0={bubY(LINES.sokka, TIP.sokka)} lines={LINES.sokka} tip={[sokka.x - 2, TIP.sokka]} pts={sayWin('sokka')} />
                <Say cx={katara.x} y0={bubY(LINES.katara, TIP.katara)} lines={LINES.katara} tip={[katara.x, TIP.katara]} pts={sayWin('katara')} />
                <Say cx={zuko.x - 4} y0={bubY(LINES.zuko, TIP.zuko)} lines={LINES.zuko} tip={[zuko.x, TIP.zuko]} pts={sayWin('zuko')} />
                <Say cx={iroh.x + 60} y0={bubY(LINES.iroh, TIP.iroh)} lines={LINES.iroh} tip={[iroh.x, TIP.iroh]} tailAt={iroh.x + 4} pts={sayWin('iroh')} />
                <Say cx={toph.x - 36} y0={bubY(LINES.toph, TIP.toph)} lines={LINES.toph} tip={[toph.x, TIP.toph]} tailAt={toph.x} pts={sayWin('toph')} />
                <Say cx={X.aang} y0={bubY(LINES.aang, 75)} lines={LINES.aang} tip={[X.aang, 75]} pts={sayWin('aang')} />
                <Say cx={cai.x} y0={bubY(LINES.cai, TIP.cai)} lines={LINES.cai} tip={[cai.x, TIP.cai]} pts={sayWin('cai')} />
                <Say cx={X.aang} y0={bubY(LINES.aang2, 75)} lines={LINES.aang2} tip={[X.aang, 75]} pts={sayWin('aang2')} />
                <Say cx={cai.x} y0={bubY(LINES.cai2, TIP.cai)} lines={LINES.cai2} tip={[cai.x, TIP.cai]} pts={sayWin('cai2')} />

                {/* the moment the state takes him: a brief flash across the whole strip */}
                <Fade pts={[[0, 0], [21.6, 0], [21.72, 0.5], [22.5, 0], [ND, 0]]}>
                    <rect x={0} y={0} width={780} height={150} fill="var(--sc-snow)" stroke="none" />
                </Fade>
            </Frozen.Provider>
        </DurCtx.Provider>
    )
}



/* ═════════════════════════════ SPACE ═════════════════════════════ */
/*  "Portal Under Pressure" — Gravity Falls, a 28 s loop, one beat at a time (every bubble stays up ≥ chars ÷ 14 s + 1 s so it can be read).
    The Universe Portal is charging in a night clearing; Bill Cipher, the deadline, floats in closer and bigger.
      0.9–3.9  Dipper, checking the clock: "It's 11:59, Grunkle Stan."
      4.1–7.9  Stan whacks the console with a wrench: "Thirty years. One more minute. Almost."  (the charge lurches forward)
      8–11.6   Soos hammers the junction box: "It's glowing, Mr. Pines. Don't blink"
      11.7–14.5 Mabel throws glitter into the ring: "Glitter for good luck!"
      14.8–19  Bill, huge, eye on the portal: "Time is dead. Deadlines are not. Tick, tock." (the bubble sits above Mabel, its tail running right to him)
      19.2–21  the ring closes, a flash, the vortex opens; Ford steps out, waving
      21–24.2  Ford: "Thanks, Stan. What year is it?"  —  24.3–27.5 Bill: "Boo. Later. Bye bye! Ouch." as he shrinks and blinks out.
    DEPTH: three lanes on the ground — back (feet at y 124, smaller), middle (134) and front (143, larger) — with mist between them, a far and a middle row of background pines,
    and a lamp, so the clearing has layers and the characters sit at different distances.                                                              */
const SD = 28
const winS = (a: number, b: number): Pts => win(a, b, SD)
const HOLO = 'var(--sc-glass)'
/** the charge arc (dashoffset, 100 = empty): stalls, lurches when Stan hits the console, creeps, lurches again for Soos and Mabel, closes at 19.4 s */
const RING_PCT: Pts = [[0, 100], [0.8, 100], [3.2, 72], [5.4, 72], [6.2, 70], [6.9, 48], [9.6, 44], [10.4, 40], [10.9, 22], [13.0, 22], [13.8, 6], [19.0, 6], [19.4, 0]]
/** when each of the portal's ten glyphs lights up */
const GLYPH_T = [2.2, 3.6, 6.8, 7.6, 10.8, 11.2, 13.8, 14.2, 17.0, 19.3]

/** the three ground lanes (y of the feet) and the scale each lane draws at */
const BACK = 124, MID = 134, FRONT = 143
const X_DIP = 76, X_SOOS = 150, X_BOX = 181, X_STAN = 262, X_CON = 319, X_PORTAL = 420, X_FORD = 502, X_MABEL = 548, X_BILL = 640
/** the Mystery Shack (back lane, right edge), and the gnome's toadstool (front lane, in the open ground between Mabel and the Shack, clear of the console, the portal and Bill's bubbles) */
const X_SHACK = 738, S_SHACK = 0.76
const X_SHROOM = 658, X_GNOME = 637
const PORTAL_S = 0.95
/** each character's scale: gfScale() makes the heights right relative to each other (Soos 6'3\", Stan and Ford 6'0\", the twins ~5'0\"), then a depth factor for the lane */
const LANE = { back: 0.86, mid: 1, front: 1.08 }
const S = { dip: gfScale('dipper') * LANE.front, mabel: gfScale('mabel') * LANE.front, stan: gfScale('stan') * LANE.mid, ford: gfScale('ford') * LANE.mid, soos: gfScale('soos') * LANE.back }

/** the eye-moon hangs over the clearing and, like Bill's own eye, looks at whoever is speaking */
const EYE_AT: [number, number] = [330, 26]
const BILL_EYE_AT: [number, number] = [X_BILL, 49]
const LOOK_AT = { portal: [420, 80], dip: [X_DIP, 92], stan: [X_STAN, 72], soos: [X_SOOS, 70], mabel: [X_MABEL, 84], ford: [X_FORD, 66], bill: [X_BILL, 60] } as const
/** [time, who] — the eye turns to each speaker just before they talk, and back to the portal in the quiet bits */
const LOOK: [number, keyof typeof LOOK_AT][] = [[0, 'portal'], [0.7, 'dip'], [3.9, 'stan'], [7.7, 'soos'], [11.4, 'mabel'], [14.5, 'bill'], [19.0, 'portal'], [20.7, 'ford'], [24.1, 'bill'], [27.4, 'portal']]
/** pupil offset keyframes [t, dx, dy] for an eye at `from` (reach = how far the pupil may travel; span = distance at which it reaches the edge) */
function gazePts(from: [number, number], reach: number, vreach: number, span: number): Pts {
    const out: Pts = []
    LOOK.forEach(([t, who], i) => {
        const [tx, ty] = LOOK_AT[who]
        const dx = Math.max(-1, Math.min(1, (tx - from[0]) / span)) * reach
        const dy = Math.max(-0.2, Math.min(1, (ty - from[1]) / 100)) * vreach
        const prev = out[out.length - 1]
        if (prev && i > 0) out.push([t, prev[1], prev[2]])
        out.push([i === 0 ? 0 : t + 0.4, +dx.toFixed(2), +dy.toFixed(2)])
    })
    return out
}
const EYE_GAZE = gazePts(EYE_AT, 7, 3.4, 220)
const EYE_SQUEEZE: Pts = EYE_GAZE.map(([t, dx]) => [t, +(1 - Math.abs(dx) / 18).toFixed(2), 1])
const BILL_GAZE = gazePts(BILL_EYE_AT, 3.4, 1.6, 300)
/** the gnome looks at whoever is speaking (a small turn of the pupils), and ducks behind the toadstool's stem while Bill looms (14.4 → 20.6 s) */
const GNOME_GAZE = gazePts([X_GNOME, FRONT - 20], 1, 0.9, 170)
const GNOME_DUCK: Pts = [[0, 0, 0], [14.4, 0, 0], [15.1, X_SHROOM - X_GNOME, 0], [19.9, X_SHROOM - X_GNOME, 0], [20.6, 0, 0]]
const RING_C: [number, number] = [X_PORTAL, BACK + 4 + PORTAL_CY * PORTAL_S]   // centre of the portal's opening, in scene coordinates

/** a spiky "clang" burst: a quick pop at (x, y) at time t */
function Burst({ x, y, t, c = AV_YELLOW }: { x: number; y: number; t: number; c?: string }) {
    return (
        <Fade pts={[[0, 0], [t - 0.02, 0], [t, 1], [t + 0.28, 0], [SD, 0]]}>
            <g transform={`translate(${x} ${y})`}>
                <Tr type="scale" pts={[[0, 0.3, 0.3], [t, 0.3, 0.3], [t + 0.28, 1.2, 1.2]]}>
                    <path d="M0 -7 L1.8 -2.2 L7 0 L1.8 2.2 L0 7 L-1.8 2.2 L-7 0 L-1.8 -2.2 Z" fill={c} stroke="currentColor" strokeWidth={0.8} strokeLinejoin="round" />
                </Tr>
            </g>
        </Fade>
    )
}

/** Mabel's glitter: little stars arcing from her hand into the ring, at the three throws */
const GLITTER: { t: number; to: [number, number]; c: string }[] = [
    { t: 12.25, to: [402, 66], c: AV_YELLOW }, { t: 12.25, to: [418, 86], c: 'var(--sc-accent)' }, { t: 12.25, to: [434, 72], c: 'var(--sc-snow)' }, { t: 12.25, to: [408, 96], c: HOLO },
    { t: 12.75, to: [420, 60], c: 'var(--sc-accent)' }, { t: 12.75, to: [436, 92], c: AV_YELLOW }, { t: 12.75, to: [394, 84], c: HOLO }, { t: 12.75, to: [440, 80], c: 'var(--sc-snow)' },
    { t: 13.25, to: [412, 76], c: AV_YELLOW }, { t: 13.25, to: [428, 64], c: HOLO }, { t: 13.25, to: [418, 100], c: 'var(--sc-accent)' },
]
function Glitter() {
    const x0 = X_MABEL - S.mabel * 17.3, y0 = FRONT - S.mabel * 40.4
    return (
        <>
            {GLITTER.map(({ t, to: [tx, ty], c }, i) => (
                <Fade key={i} pts={[[0, 0], [t, 0], [t + 0.05, 1], [t + 0.85, 1], [t + 1.05, 0], [SD, 0]]}>
                    <Tr type="translate" pts={[[0, x0, y0], [t, x0, y0], [t + 0.4, (x0 + tx) / 2, Math.min(y0, ty) - 16 - (i % 3) * 5], [t + 0.95, tx, ty]]} smooth>
                        <path d="M0 -3 L0.9 -0.9 L3 0 L0.9 0.9 L0 3 L-0.9 0.9 L-3 0 L-0.9 -0.9 Z" fill={c} stroke="currentColor" strokeWidth={0.5} />
                    </Tr>
                </Fade>
            ))}
            {/* a lingering shimmer round the ring where it landed */}
            <Fade pts={[[0, 0], [12.6, 0], [13.2, 0.9], [14.8, 0.9], [15.6, 0], [SD, 0]]}>
                <Sparkle x={RING_C[0] - 26} y={RING_C[1] - 20} delay={0.2} s={0.8} /><Sparkle x={RING_C[0] + 24} y={RING_C[1] + 12} delay={0.7} s={0.7} /><Sparkle x={RING_C[0] + 4} y={RING_C[1] - 32} delay={1.1} s={0.6} />
            </Fade>
        </>
    )
}

export function HackathonSpace({ reduce }: { reduce: boolean }) {
    const arc = reduce ? sample(RING_PCT, FREEZE_SPACE, SD)[0] : 100
    const hit = (rest: number, hitDeg: number, cx: number, cy: number, times: number[]): Pts => {
        const a: Pts = [[0, rest, cx, cy]]
        times.forEach(t => { a.push([t - 0.01, rest, cx, cy], [t + 0.12, hitDeg, cx, cy], [t + 0.27, rest, cx, cy]) })
        return a
    }
    const glyphs = PORTAL_GLYPHS.map(([x, y, a], i) => (
        <Fade key={i} pts={[[0, 0], [GLYPH_T[i], 0], [GLYPH_T[i] + 0.3, 1], [26.0, 1], [26.8, 0], [SD, 0]]}>
            <path d="M-2 -2.6 L2 -2.6 M0 -2.6 V2.6 M-2 2.6 L2 2.6" transform={`translate(${x} ${y}) rotate(${a + 90})`} stroke="var(--sc-glass)" strokeWidth={1.4} strokeLinecap="round" fill="none" style={{ filter: 'drop-shadow(0 0 2px var(--sc-glass))' }} />
        </Fade>
    ))
    return (
        <DurCtx.Provider value={SD}>
            <Frozen.Provider value={reduce ? FREEZE_SPACE : null}>
                {/* ── sky ── */}
                <Stars w={780} h={118} n={74} seed={41} />
                <Nebula x={390} y={40} w={640} h={58} />
                <Sparkle x={250} y={16} delay={0.6} s={0.7} /><Sparkle x={470} y={12} delay={1.2} s={0.8} /><Sparkle x={720} y={20} delay={0.3} s={0.7} />
                <GfEye x={EYE_AT[0]} y={EYE_AT[1]} r={15} blink={!reduce}
                       pupilWrap={pupil => <Tr type="translate" pts={EYE_GAZE} smooth><Tr type="scale" pts={EYE_SQUEEZE}>{pupil}</Tr></Tr>} />
                {/* Bill's menace reddens the sky as the deadline nears */}
                <Fade pts={[[0, 0], [14.0, 0], [15.4, 1], [19.0, 1], [20.0, 0], [SD, 0]]}>
                    {[220, 180, 140, 100].map(r => <ellipse key={r} cx={X_BILL} cy={60} rx={r} ry={r * 0.5} fill="var(--sc-accent)" opacity={0.05} />)}
                </Fade>

                {/* ── the far tree-line, the hills, the middle row, the Mystery Shack in the distance ── */}
                <GfForest y={112} tone="far" h={30} w={14} o={0.8} xs={[[20, 1], [48, 0.8], [84, 1.1], [118, 0.9], [168, 1], [214, 0.85], [262, 1.1], [318, 0.9], [372, 1], [470, 1.1], [520, 0.85], [572, 1], [610, 0.9], [668, 1.1]]} />
                <Land />
                <GfForest y={119} tone="mid" h={36} w={16} o={0.9} xs={[[36, 1], [96, 0.9], [200, 1.1], [236, 0.8], [350, 0.9], [494, 1], [590, 0.85], [664, 1.05]]} />
                <MysteryShack x={X_SHACK} y={BACK - 2} s={S_SHACK} />
                {/* the clearing: a patch of trodden ground round the portal */}
                <ellipse cx={X_PORTAL} cy={MID} rx={150} ry={9} fill="var(--sc-near)" stroke="none" opacity={0.4} />
                <Crater x={600} y={FRONT} w={46} o={0.6} /><Crater x={26} y={FRONT} w={40} o={0.6} />

                {/* ── BACK lane (feet at 124): the portal, Soos at his junction box, a lamp ── */}
                <GfLamp x={214} y={BACK} s={0.8} />
                <UniversePortal x={X_PORTAL} y={BACK + 4} s={PORTAL_S} arc={arc}
                                arcFx={<Attr name="stroke-dashoffset" pts={RING_PCT} />}
                                glyphs={glyphs}
                                fill={
                                    <Fade pts={[[0, 0], [19.2, 0], [19.8, 1], [25.8, 1], [26.4, 0], [SD, 0]]}>
                                        <circle cx={0} cy={PORTAL_CY} r={38} fill={HOLO} opacity={0.35} />
                                        <g>
                                            <Live><animateTransform attributeName="transform" type="rotate" values={`0 0 ${PORTAL_CY};360 0 ${PORTAL_CY}`} dur="4s" repeatCount="indefinite" /></Live>
                                            {[30, 22, 14, 7].map((r, i) => <ellipse key={r} cx={0} cy={PORTAL_CY} rx={r} ry={r * 0.62} fill="none" stroke={i % 2 ? 'var(--sc-snow)' : HOLO} strokeWidth={1.6} strokeDasharray="14 9" opacity={0.9} transform={`rotate(${i * 38} 0 ${PORTAL_CY})`} />)}
                                        </g>
                                        <circle cx={0} cy={PORTAL_CY} r={9} fill="var(--sc-snow)" opacity={0.7} />
                                    </Fade>
                                } />
                <Console x={X_BOX} y={BACK} s={0.62} blink={false} />
                <Soos x={X_SOOS} y={BACK} s={S.soos}
                      armWrap={arm => <Tr type="rotate" pts={hit(8, 86, 16, -48, [8.5, 8.95, 9.4, 9.85, 10.3])}>{arm}</Tr>} />
                {[8.62, 9.07, 9.52, 9.97, 10.42].map(t => <Burst key={t} x={X_BOX - 9} y={BACK - 22} t={t} c="var(--sc-glass)" />)}

                {/* mist drifts between the back and middle lanes: it softens the far lane and sets it further off */}
                <GfMist x={300} y={MID - 6} rx={260} ry={8} o={0.1} drift={!reduce} />
                <GfMist x={560} y={MID - 2} rx={220} ry={7} o={0.08} drift={!reduce} />

                {/* cables on the ground: junction box → console → portal */}
                <path d={`M${X_BOX + 6} ${BACK - 1} C${X_BOX + 36} ${MID + 4} ${X_CON - 70} ${MID + 6} ${X_CON - 12} ${MID - 2} M${X_CON + 14} ${MID - 2} C${X_CON + 34} ${MID + 3} ${X_PORTAL - 74} ${BACK + 4} ${X_PORTAL - 52} ${BACK}`} {...L} strokeWidth={1.3} fill="none" opacity={0.85} />
                <Fade pts={[[0, 0], [19.1, 0], [19.25, 0.4], [20.0, 0], [SD, 0]]}>
                    <rect x={0} y={0} width={780} height={150} {...GLOW} />
                </Fade>

                {/* ── MIDDLE lane (feet at 134): Stan and his console, and Ford once he's out ── */}
                <Console x={X_CON} y={MID} />
                <Stan x={X_STAN} y={MID} s={S.stan}
                      armWrap={arm => <Tr type="rotate" pts={hit(-20, 60, 14, -46, [5.0, 5.55, 6.1])}>{arm}</Tr>} />
                <Burst x={X_CON - 15} y={MID - 31} t={5.12} /><Burst x={X_CON - 15} y={MID - 31} t={5.67} /><Burst x={X_CON - 15} y={MID - 31} t={6.22} />
                <Fade pts={[[0, 0], [19.6, 0], [19.9, 1], [26.0, 1], [26.8, 0], [SD, 0]]}>
                    <Tr type="translate" pts={[[0, X_PORTAL, BACK + 4], [19.7, X_PORTAL, BACK + 4], [21.0, X_FORD, MID]]} smooth>
                        <Tr type="scale" pts={[[0, 0.5, 0.5], [19.7, 0.5, 0.5], [21.0, S.ford, S.ford]]} smooth>
                            <Ford armWrap={arm => <Tr type="rotate" pts={[[0, 30, 9, -52], [21.2, 30, 9, -52], [21.5, -12, 9, -52], [21.8, 18, 9, -52], [22.1, -12, 9, -52], [22.4, 18, 9, -52], [22.7, -12, 9, -52], [23.0, 18, 9, -52], [23.4, 30, 9, -52]]}>{arm}</Tr>} />
                        </Tr>
                    </Tr>
                </Fade>

                {/* ── FRONT lane (feet at 143): Dipper and Mabel, the biggest, with grass in front of them ── */}
                <Dipper x={X_DIP} y={FRONT} s={S.dip} />
                <Mabel x={X_MABEL} y={FRONT} s={S.mabel} flip
                       armWrap={arm => <Tr type="rotate" pts={[[0, 62, 7.2, -32.6], [12.0, 62, 7.2, -32.6], [12.25, -25, 7.2, -32.6], [12.5, 62, 7.2, -32.6], [12.75, -25, 7.2, -32.6], [13.0, 62, 7.2, -32.6], [13.25, -25, 7.2, -32.6], [13.5, 62, 7.2, -32.6]]}>{arm}</Tr>} />
                <Glitter />
                {/* the gnome patch: a giant toadstool with a garden gnome peeking out from behind it (he ducks behind the stem while Bill looms) */}
                <Tr type="translate" pts={GNOME_DUCK} smooth>
                    <GfGnome x={X_GNOME} y={FRONT - 1} s={0.58}
                             pupilWrap={pupils => <Tr type="translate" pts={GNOME_GAZE} smooth>{pupils}</Tr>} />
                </Tr>
                <GfMushroom x={X_SHROOM} y={FRONT} s={0.8} />
                <GfGrass xs={[130, 212, 316, 470, 612, 712]} y={FRONT + 2} />
                {/* fireflies, a few */}
                <Firefly x={96} y={84} delay={0.4} /><Firefly x={226} y={70} delay={1.2} /><Firefly x={366} y={104} delay={0.8} /><Firefly x={520} y={72} delay={1.6} /><Firefly x={690} y={90} delay={0.1} />

                {/* ── Bill Cipher, the deadline: small and far, then bigger and closer; his eye follows the ring; he blinks out after "Rude." ── */}
                <Fade pts={[[0, 0], [0.5, 1], [26.4, 1], [27.6, 0], [SD, 0]]}>
                    <g transform={`translate(${X_BILL} 66)`}>
                        <Tr type="scale" pts={[[0, 0.5, 0.5], [0.5, 0.5, 0.5], [14.8, 1, 1], [19.0, 1, 1], [19.5, 0.85, 0.85], [24.0, 0.85, 0.85], [26.4, 0.7, 0.7], [27.6, 0.1, 0.1]]}>
                            <g>
                                <Live><animateTransform attributeName="transform" type="translate" values="0 0;0 -3;0 0" dur="3.2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.5;1" keySplines="0.4 0 0.6 1;0.4 0 0.6 1" /></Live>
                                <BillCipher pupilWrap={pupil => (
                                    <Tr type="translate" pts={BILL_GAZE} smooth>{pupil}</Tr>
                                )} />
                            </g>
                        </Tr>
                    </g>
                </Fade>

                {/* ── dialogue, on top of everything ── */}
                <Say cx={X_DIP + 4} y0={30} lines={['It’s 11:59,', 'Grunkle Stan.']} tip={[X_DIP, 72]} pts={winS(0.9, 3.9)} />
                <Say cx={X_STAN + 14} y0={8} lines={['Thirty years.', 'One more minute. Almost.']} tip={[X_STAN, 49]} pts={winS(4.1, 7.9)} />
                <Say cx={X_SOOS - 12} y0={14} lines={['It’s glowing, Mr. Pines.', 'Don’t blink']} tip={[X_SOOS, 54]} pts={winS(8.0, 11.6)} />
                <Say cx={X_MABEL} y0={34} lines={['Glitter for', 'good luck!']} tip={[X_MABEL, 73]} pts={winS(11.7, 14.5)} />
                <Say cx={X_MABEL + 4} y0={18} lines={['Time is dead.', 'Deadlines are not.', 'Tick, tock.']} tip={[X_BILL - 29, 50]} tailAt={40} side="right" pts={winS(14.8, 19.0)} />
                <Say cx={X_FORD + 30} y0={12} lines={['Thanks, Stan.', 'What year is it?']} tip={[X_FORD, 56]} tailAt={X_FORD} pts={winS(21.0, 24.2)} />
                <Say cx={X_MABEL + 6} y0={20} lines={['Boo. Later.', 'Bye bye! Ouch.']} tip={[X_BILL - 27, 52]} tailAt={44} side="right" pts={winS(24.3, 27.5)} />
            </Frozen.Provider>
        </DurCtx.Provider>
    )
}