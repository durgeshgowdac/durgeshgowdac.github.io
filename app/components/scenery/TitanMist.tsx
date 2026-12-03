/**
 * Mist and smoke about the Titan's skeleton (About header, Space) — soft and edgeless, drawn in two layers around the bones:
 *   layer="back"  — a low veil behind the ribs and legs (the bones stand out of it);
 *   layer="front" — a thicker veil over the foot of the bones, a thin high band across the arm and knee, and three wisps of smoke that rise from
 *                   the skull, the ribcage and the knee, swell as they climb and fade out.
 * Origin (x, y) = the skeleton's origin (the middle of it, on the ground); all offsets below are in scene units around it, and the placement is
 * meant for TitanSkeleton at s = 1.2. The mist drifts slowly side to side, the wisps loop on their own clocks. `reduce` (reduced motion): everything
 * stands still, the wisps frozen half-way up. Pure atmosphere (no data-part): overlap checks ignore it.
 */
const MIST = 'color-mix(in srgb, var(--scene-warm) 34%, var(--sc-snow))'
const MIST_PALE = 'color-mix(in srgb, var(--scene-glow) 40%, var(--sc-snow))'
const SMOKE = 'color-mix(in srgb, var(--scene-warm) 40%, var(--sc-snow))'

const r1 = (n: number) => Math.round(n * 10) / 10

/** a long, soft, wavy veil from (x0, y0) of width w and height h — two wavy edges, no outline */
function veil(x0: number, y0: number, w: number, h: number, ph = 0): string {
    const q = w / 6
    const a = ph ? -1 : 1
    return `M${r1(x0)} ${r1(y0 + h * 0.5)} C${r1(x0 + q)} ${r1(y0 - h * 0.1 * a)} ${r1(x0 + q * 1.6)} ${r1(y0 + h * 0.2)} ${r1(x0 + q * 2.6)} ${r1(y0 + h * 0.05 * a)} `
        + `S${r1(x0 + q * 4.4)} ${r1(y0 + h * 0.3)} ${r1(x0 + w)} ${r1(y0 + h * 0.46)} C${r1(x0 + q * 5)} ${r1(y0 + h * 1.05)} ${r1(x0 + q * 3.6)} ${r1(y0 + h * 0.8)} ${r1(x0 + q * 2.4)} ${r1(y0 + h * 1)} `
        + `S${r1(x0 + q * 0.8)} ${r1(y0 + h * 0.92)} ${r1(x0)} ${r1(y0 + h * 0.5)} Z`
}

function Drift({ dx, dur, begin = 0, reduce, children }: { dx: number; dur: number; begin?: number; reduce: boolean; children: React.ReactNode }) {
    return (
        <g>
            {!reduce && <animateTransform attributeName="transform" type="translate" values={`0 0;${dx} 0;0 0`} keyTimes="0;0.5;1" calcMode="spline" keySplines="0.45 0 0.55 1;0.45 0 0.55 1" dur={`${dur}s`} begin={`${-begin}s`} repeatCount="indefinite" />}
            {children}
        </g>
    )
}

function Veil({ x0, y0, w, h, o, fill = MIST, dx, dur, begin, reduce }: { x0: number; y0: number; w: number; h: number; o: number; fill?: string; dx: number; dur: number; begin?: number; reduce: boolean }) {
    return (
        <Drift dx={dx} dur={dur} begin={begin} reduce={reduce}>
            <path d={veil(x0, y0, w, h)} fill={fill} stroke="none" opacity={o} />
            <path d={veil(x0 + w * 0.08, y0 + h * 0.36, w * 0.84, h * 0.62, 1)} fill={fill} stroke="none" opacity={o * 0.7} />
            <path d={veil(x0 + w * 0.2, y0 + h * 0.08, w * 0.5, h * 0.4)} fill={MIST_PALE} stroke="none" opacity={o * 0.55} />
        </Drift>
    )
}

/** one wisp of smoke: a cluster of soft puffs that rises `rise` units, drifts `sway` sideways, swells and fades; loops every `dur` s, `begin` s into its cycle */
function Wisp({ x, y, rise = 46, sway = 8, k = 1, dur = 10, begin = 0, reduce }: { x: number; y: number; rise?: number; sway?: number; k?: number; dur?: number; begin?: number; reduce: boolean }) {
    const d = `${dur}s`
    const b = `${-begin}s`
    const puffs = (
        <>
            <circle cx={0} cy={0} r={7} fill={SMOKE} />
            <circle cx={-5.5} cy={-6} r={5.4} fill={SMOKE} />
            <circle cx={5} cy={-9} r={6} fill={SMOKE} />
            <circle cx={-1} cy={-15} r={4.6} fill={SMOKE} />
            <circle cx={-4} cy={-4} r={3.4} fill={MIST_PALE} opacity={0.7} />
        </>
    )
    if (reduce) return <g transform={`translate(${x + sway * 0.5} ${y - rise * 0.5}) scale(${r1(k * 1.1)})`} opacity={0.3}>{puffs}</g>
    return (
        <g opacity={0}>
            <animate attributeName="opacity" values="0;0.42;0.28;0" keyTimes="0;0.18;0.7;1" dur={d} begin={b} repeatCount="indefinite" />
            <animateTransform attributeName="transform" type="translate" values={`${x} ${y};${x + sway} ${y - rise}`} dur={d} begin={b} repeatCount="indefinite" />
            <g>
                <animateTransform attributeName="transform" type="scale" values={`${r1(k * 0.5)};${r1(k * 1.5)}`} dur={d} begin={b} repeatCount="indefinite" />
                {puffs}
            </g>
        </g>
    )
}

export function TitanMist({ x, y, layer, reduce = false }: { x: number; y: number; layer: 'back' | 'front'; reduce?: boolean }) {
    return (
        <g transform={`translate(${x} ${y})`} pointerEvents="none">
            {layer === 'back' ? (
                <>
                    <Veil x0={-200} y0={-40} w={420} h={30} o={0.2} dx={14} dur={22} begin={4} reduce={reduce} />
                    <Veil x0={-120} y0={-74} w={300} h={24} o={0.12} dx={-12} dur={28} begin={9} reduce={reduce} />
                </>
            ) : (
                <>
                    <Veil x0={-210} y0={-20} w={440} h={26} o={0.2} dx={-16} dur={20} reduce={reduce} />
                    <Veil x0={-150} y0={-6} w={380} h={16} o={0.17} dx={12} dur={24} begin={7} reduce={reduce} />
                    <Veil x0={-140} y0={-58} w={340} h={14} o={0.15} dx={14} dur={26} begin={13} reduce={reduce} />
                    <Wisp x={-160} y={-58} rise={46} sway={10} k={0.9} dur={10} begin={0} reduce={reduce} />
                    <Wisp x={-58} y={-60} rise={50} sway={-8} k={1} dur={12} begin={5} reduce={reduce} />
                    <Wisp x={70} y={-76} rise={44} sway={9} k={0.85} dur={11} begin={8} reduce={reduce} />
                </>
            )}
        </g>
    )
}