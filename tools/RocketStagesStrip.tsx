/**
 * "The rocket, stage by stage": a docs-only 780 × 150 strip (Space). Nothing on the site mounts it; it exists so scenes.md can show what
 * the hero launch and the journey strip do in passing. Two panels, one SMIL clock (every loop below divides T, so they stay in step):
 *
 *   STAGING (left, T = 30 s)   the three-stage rocket from <StagedRocket/>: a gravity turn from the pad, with a caption and a lamp for every event —
 *                              S1 ignition, lift-off, S1 cut-off (the outer engines first, then the centre one), stage 1 separation, S2 ignition, fairing
 *                              jettison, S2 cut-off, stage 2 separation, S3 ignition, S3 cut-off. Stages that are let go slide away and fade (no debris field).
 *   BREAK-UP (right, 15 s x 2) <BreakingRocket/>: the same rocket lifts off, then comes apart at the seams: flash, sparks, smoke, five tumbling pieces.
 *
 * Event times (seconds of the staging clock) are derived from <StagedRocket/>'s own rules, so the captions cannot drift from the flames:
 *   outer engines cut  sep1 − (MECO + 0.3)    centre engine cut  sep1 − MECO    next stage lights  sep + GAP    stage 2 cut  sep2 − MECO
 * If you change a number here, change it in one place (the EVENTS block); everything else reads from it.
 */
import { BreakingRocket, StagedRocket, LaunchTower, Stars } from '@/app/components/scenery/illustrations'
import { F, GLOW, L, WARM } from '@/app/components/scenery/illustrations/core'

// ── the staging clock (seconds) ──
const T = 30
const MECO = 1.0      // engine cut-off → separation (a coast); <StagedRocket/>'s default
const GAP = 1.6       // separation → next stage lights; <StagedRocket/>'s default
const EVENTS = { ign: 3.0, lift: 4.5, sep1: 11.0, fair: 14.5, sep2: 19.0, burnOut: 26.0, end: 27.0 }
const E = EVENTS
const burn = {
    s1: [E.ign, E.sep1 - MECO] as const,                 // centre engine cuts here (the outer pair 0.3 s earlier)
    s2: [E.sep1 + GAP, E.sep2 - MECO] as const,
    s3: [E.sep2 + GAP, E.burnOut] as const,
}
/** [caption, from, to] in seconds; one caption at a time, the later one replaces the earlier */
const CAPTIONS: [string, number, number][] = [
    ['S1 IGNITION · 3 ENGINES', E.ign, E.lift - 0.1],
    ['LIFT-OFF', E.lift, 6.8],
    ['S1 CUT-OFF (MECO) · OUTER ENGINES FIRST', E.sep1 - MECO - 0.3, E.sep1 - 0.05],
    ['STAGE 1 SEPARATION', E.sep1, E.sep1 + GAP - 0.05],
    ['S2 IGNITION', burn.s2[0], E.fair - 0.1],
    ['FAIRING JETTISON', E.fair, E.fair + 1.8],
    ['S2 CUT-OFF (SECO)', burn.s2[1], E.sep2 - 0.05],
    ['STAGE 2 SEPARATION', E.sep2, burn.s3[0] - 0.05],
    ['S3 IGNITION', burn.s3[0], burn.s3[0] + 2.2],
    ['S3 CUT-OFF · COASTING', E.burnOut, E.burnOut + 2.4],
]
const ROCKET_H = 88
const GROUND = 134
const mono = "'DM Mono', ui-monospace, Menlo, monospace"
const loop = (dur: number) => ({ dur: `${dur}s`, repeatCount: 'indefinite' as const })
const kt = (dur: number, ...s: number[]) => s.map(v => Math.max(0, Math.min(1, v / dur)).toFixed(5)).join(';')

/** a caption that is on screen from `from` to `to` (seconds of a loop of `dur`), fading in and out quickly */
function Caption({ text, from, to, dur, x, y }: { text: string; from: number; to: number; dur: number; x: number; y: number }) {
    const f = 0.15
    return (
        <text x={x} y={y} fontFamily={mono} fontSize={8.2} letterSpacing={0.5} fill="currentColor" opacity={0}>
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt(dur, 0, from, from + f, to - f, to, dur)} {...loop(dur)} />
            {text}
        </text>
    )
}

/** a status lamp: dim until `from`, lit until `to` */
function Lamp({ x, y, label, from, to }: { x: number; y: number; label: string; from: number; to: number }) {
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle r={3} {...L} strokeWidth={0.9} {...WARM} stroke="currentColor" fillOpacity={0.12}>
                <animate attributeName="fill-opacity" values="0.12;0.12;1;1;0.12;0.12" keyTimes={kt(T, 0, from, from + 0.2, to, to + 0.3, T)} {...loop(T)} />
            </circle>
            <text x={6} y={2.8} fontFamily={mono} fontSize={7.4} fill="currentColor" opacity={0.8}>{label}</text>
        </g>
    )
}

export default function RocketStagesStrip() {
    const s0 = 0.72, s1 = 0.5                                     // the rocket shrinks a little as it recedes, like the hero's
    const y0 = GROUND - 5 * s0 - (ROCKET_H / 2) * s0              // the rocket's centre while it stands on the pad
    const px = 62
    const path = `M${px} ${y0.toFixed(1)} L${px} 84 C${px} 52, 120 40, 200 36 S 330 28, 366 24`
    const f = (sec: number) => sec / T

    // ── right panel: the break-up, on a 15 s loop (two per staging loop) ──
    const D2 = 15, bx = 585, ign2 = 2.0, lift2 = 3.4, at2 = 8.5, span2 = 0.2
    const flame2 = (
        <g opacity={0}>
            <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes={kt(D2, 0, ign2, ign2 + 0.2, at2 - 0.15, at2, D2)} {...loop(D2)} />
            <g>
                <animateTransform attributeName="transform" type="scale" values="1 0.3;1 0.3;1 0.8;1 1.15;1 1.15" keyTimes={kt(D2, 0, ign2, lift2, lift2 + 0.8, D2)} {...loop(D2)} />
                <path d="M-5.5 0 Q0 32 5.5 0 Z" {...WARM} opacity={0.92} className="scene-flicker" />
                <path d="M-2.8 0 Q0 16 2.8 0 Z" {...GLOW} className="scene-flicker" />
            </g>
        </g>
    )

    return (
        <svg className="journey" viewBox="0 0 780 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
            <Stars w={780} h={118} n={64} seed={5} />
            <path d={`M0 ${GROUND} H780 V150 H0 Z`} {...F} />
            <path d="M390 6 V134" {...L} strokeWidth={0.9} strokeDasharray="2 4" opacity={0.4} />

            {/* panel titles and the burn lamps */}
            <text x={12} y={12} fontFamily={mono} fontSize={8} letterSpacing={1.2} fill="currentColor" opacity={0.9}>STAGING</text>
            <Lamp x={86} y={9} label="S1" from={burn.s1[0]} to={burn.s1[1]} />
            <Lamp x={122} y={9} label="S2" from={burn.s2[0]} to={burn.s2[1]} />
            <Lamp x={158} y={9} label="S3" from={burn.s3[0]} to={burn.s3[1]} />
            <text x={402} y={12} fontFamily={mono} fontSize={8} letterSpacing={1.2} fill="currentColor" opacity={0.9}>BREAK-UP</text>

            {/* ───────── left: staging ───────── */}
            <LaunchTower x={px} y={GROUND} s={s0} />
            {CAPTIONS.map(([text, a, b]) => <Caption key={text} text={text} from={a} to={b} dur={T} x={12} y={25} />)}
            <g>
                <animateMotion path={path} rotate="auto" calcMode="linear" keyPoints="0;0;1;1" keyTimes={`0;${f(E.lift)};${f(E.end)};1`} {...loop(T)} />
                <g>
                    <animate attributeName="opacity" values="0;1;1;0;0" keyTimes={kt(T, 0, 0.4, E.burnOut + 2.2, E.burnOut + 3, T)} {...loop(T)} />
                    <g>
                        <animateTransform attributeName="transform" type="scale" values={`${s0};${s0};${s1};${s1}`} keyTimes={`0;${f(E.lift)};${f(E.end)};1`} {...loop(T)} />
                        <g transform={`rotate(90) translate(0 ${ROCKET_H / 2})`}>
                            <StagedRocket dur={T} ign={f(E.ign)} lift={f(E.lift)} sep1={f(E.sep1)} sep2={f(E.sep2)} fair={f(E.fair)} burnOut={f(E.burnOut)} meco={MECO} gap={GAP} />
                        </g>
                    </g>
                </g>
            </g>

            {/* ───────── right: break-up ───────── */}
            <LaunchTower x={bx} y={GROUND} s={s0} />
            <Caption text="IGNITION" from={ign2} to={lift2 - 0.1} dur={D2} x={402} y={25} />
            <Caption text="LIFT-OFF" from={lift2} to={5.6} dur={D2} x={402} y={25} />
            <Caption text="ANOMALY · BREAK-UP" from={at2} to={at2 + span2 * D2 - 0.2} dur={D2} x={402} y={25} />
            <g transform={`translate(${bx} ${GROUND - 3})`}>
                <g>
                    <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 -56;0 -56" keyTimes={kt(D2, 0, lift2, at2, D2)} calcMode="spline" keySplines="0 0 1 1;0.55 0 0.85 0.7;0 0 1 1" {...loop(D2)} />
                    <g transform={`scale(${s0})`}>
                        <BreakingRocket at={at2 / D2} span={span2} dur={D2} flame={flame2} />
                    </g>
                </g>
            </g>
        </svg>
    )
}
