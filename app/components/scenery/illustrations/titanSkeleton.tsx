/**
 * The Titan's skeleton — the Boiling Isles themselves (The Owl House), lying on its back, drawn for the Space world's About header next to the Owl House.
 * Origin = the middle of the skeleton on the ground; about 310 wide and ~105 tall at the raised fingertip, growing into negative y. Half-buried: the mound of
 * ground drawn over its foot hides everything below y = 0. Outline-and-flat-fill, like the rest of the library.
 *
 * Left to right (the pose follows the show's finale shot of the fallen Titan, simplified):
 *   - the skull, tipped back and looking UP and to the right, at the raised hand — a King-like canine skull with four horns (two on the brow, two jutting
 *     from the jaw) and one big dark socket;
 *   - the spine along the ground and the ribcage standing up out of it like a dome of tusk-like ribs (a paler row of far-side ribs behind);
 *   - the raised arm: upper arm, elbow, forearm and a hand with the index finger pointing at the sky, the other fingers curled;
 *   - the other arm lying on the ground in front of the ribs, its hand open and flat;
 *   - the pelvis, then one leg bent (thigh up to a knee, shin back down to a flat foot) and one leg straight (paler, further back) along the ground with
 *     its foot tipped up;
 *   - red moss growing thick over the bones (skull, spine, ribs, arms, legs — drippy patches with a lighter top, tufts of red grass on the ground), cracks in
 *     the old bone and a rock, nodding to the Isles growing over the bones. Raised finger: it points along the line to the rocket's break-up point in
 *     the About header (x ≈ 925, y ≈ 13 with the skeleton at x = 672, s = 1.2) — if the skeleton or the pad moves, re-aim `FINGER` below.
 * Bone colours are mixes of a bone tint with the --sc-* tokens, so the skeleton follows the theme; the far-side bones are paler (depth).
 */
import { F, L, P, type PlaceProps } from './core'

const BONE = 'color-mix(in srgb, #d9d2c0 78%, var(--sc-snow))'
const BONE_LIGHT = 'color-mix(in srgb, #efe9d8 80%, var(--sc-snow))'
const BONE_SHADE = 'color-mix(in srgb, #8e8898 80%, var(--sc-near))'
const BONE_FAR = 'color-mix(in srgb, #a7a3b6 80%, var(--sc-mid))'
const SOCKET = 'color-mix(in srgb, #0d0c20 90%, var(--sc-door))'
const MOSS = 'color-mix(in srgb, #9a3f4e 84%, var(--sc-door))'
const MOSS_DARK = 'color-mix(in srgb, #6e2a3c 82%, var(--sc-door))'
const MOSS_HI = 'color-mix(in srgb, #d0745a 80%, var(--scene-warm))'

/** the raised hand is turned about the wrist so the index finger points at the rocket's break-up point (to the right, raised a further 30° above the line to it) */
const FINGER = 52

const r1 = (n: number) => Math.round(n * 10) / 10

/** A tapering bone along a quadratic centre line: base half-width wb, tip half-width wt. Returns a closed path (numbers rounded, so SSR and the browser agree). */
function bone(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, wb: number, wt: number, steps = 10): string {
    const left: [number, number][] = []
    const right: [number, number][] = []
    for (let i = 0; i <= steps; i++) {
        const t = i / steps
        const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1
        const dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx)
        const dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy)
        const len = Math.hypot(dx, dy) || 1
        const w = wb + (wt - wb) * t
        left.push([x - (dy / len) * w, y + (dx / len) * w])
        right.push([x + (dy / len) * w, y - (dx / len) * w])
    }
    const pts = [...left, ...right.reverse()]
    return `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L')} Z`
}

/** the ribcage: seven ribs standing up out of the spine, tallest in the middle, tips leaning in towards the middle of the cage (x = -62); a paler far row between them */
const CAGE_X = -62
const NEAR = Array.from({ length: 7 }, (_, i) => {
    const x = -94 + i * 10.7
    const h = 18 + 28 * Math.sin((Math.PI * (i + 0.5)) / 7)
    const lean = -(x - CAGE_X) * 0.34
    return { x, h, tx: r1(x + lean), d: bone(x, 0, x + Math.sign(x - CAGE_X || 1) * 4, -h * 0.58, x + lean, -h, 3.8, 0.5, 9) }
})
const FAR = Array.from({ length: 6 }, (_, i) => {
    const x = -88.6 + i * 10.7
    const h = (18 + 28 * Math.sin((Math.PI * (i + 1) ) / 7)) * 0.8
    const lean = -(x - CAGE_X) * 0.28
    return { x, d: bone(x, 0, x + Math.sign(x - CAGE_X || 1) * 3, -h * 0.58, x + lean, -h, 3, 0.5, 9) }
})

/** A drippy patch of red moss lying on the top edge of a bone at (x, y): w wide, h tall (the lumps), with a few drips hanging below and a paler crest. */
function Moss({ x, y, w, h, o = 0.95 }: { x: number; y: number; w: number; h: number; o?: number }) {
    const a = x - w / 2, b = x + w / 2
    const d = `M${r1(a)} ${r1(y)} C${r1(a + w * 0.05)} ${r1(y - h)} ${r1(x - w * 0.25)} ${r1(y - h * 1.15)} ${r1(x - w * 0.05)} ${r1(y - h * 0.85)} S${r1(b - w * 0.05)} ${r1(y - h * 1.05)} ${r1(b)} ${r1(y)} `
        + `L${r1(b - w * 0.12)} ${r1(y + h * 0.35)} L${r1(x + w * 0.24)} ${r1(y + h * 0.08)} L${r1(x + w * 0.1)} ${r1(y + h * 0.55)} L${r1(x - w * 0.06)} ${r1(y + h * 0.1)} L${r1(x - w * 0.3)} ${r1(y + h * 0.4)} L${r1(a + w * 0.1)} ${r1(y + h * 0.06)} Z`
    return (
        <g opacity={o}>
            <path d={d} {...L} fill={MOSS} strokeWidth={0.7} />
            <path d={`M${r1(a + w * 0.16)} ${r1(y - h * 0.5)} Q${r1(x - w * 0.1)} ${r1(y - h * 0.95)} ${r1(x + w * 0.22)} ${r1(y - h * 0.62)}`} stroke={MOSS_HI} strokeWidth={Math.max(0.8, h * 0.22)} strokeLinecap="round" fill="none" opacity={0.85} />
            <path d={`M${r1(x + w * 0.1)} ${r1(y - h * 0.1)} Q${r1(x + w * 0.3)} ${r1(y - h * 0.3)} ${r1(b - w * 0.12)} ${r1(y - h * 0.05)}`} stroke={MOSS_DARK} strokeWidth={Math.max(0.7, h * 0.18)} strokeLinecap="round" fill="none" opacity={0.6} />
        </g>
    )
}

/** a tuft of red grass: a few blades fanning up from (x, y) */
const tuft = (x: number, y: number, k = 1) =>
    `M${r1(x)} ${r1(y)} L${r1(x - 2.6 * k)} ${r1(y - 6 * k)} M${r1(x)} ${r1(y)} L${r1(x - 0.6 * k)} ${r1(y - 8 * k)} M${r1(x)} ${r1(y)} L${r1(x + 1.4 * k)} ${r1(y - 7 * k)} M${r1(x)} ${r1(y)} L${r1(x + 3 * k)} ${r1(y - 5 * k)}`

export function TitanSkeleton(p: PlaceProps) {
    return (
        <P {...p}>
            {/* the straight leg, further back and paler: thigh and shin along the ground, the foot tipped up */}
            <path d={bone(16, -13, 50, -17, 84, -15, 5, 4.4)} {...F} fill={BONE_FAR} strokeWidth={1.2} />
            <path d={bone(84, -15, 118, -13, 150, -13, 4.2, 3.4)} {...F} fill={BONE_FAR} strokeWidth={1.2} />
            <ellipse cx={84} cy={-15} rx={6} ry={5.6} {...F} fill={BONE_FAR} strokeWidth={1.2} />
            <path d="M147 -17 C150 -22 154 -28 158 -31 L162 -28 C160 -23 158 -17 156 -10 L149 -9 Z" {...F} fill={BONE_FAR} strokeWidth={1.1} />
            <path d="M152 -22 L156 -26 M154 -17 L158 -22" {...L} strokeWidth={0.6} opacity={0.45} />
            <Moss x={50} y={-19.6} w={22} h={5} o={0.8} />
            <Moss x={118} y={-16.4} w={18} h={4.4} o={0.8} />
            <Moss x={84} y={-20.4} w={11} h={4.6} o={0.8} />

            {/* far row of ribs, the spine along the ground, then the near row */}
            {FAR.map((r) => (
                <path key={r.x} d={r.d} {...F} fill={BONE_FAR} strokeWidth={1} />
            ))}
            {Array.from({ length: 12 }, (_, i) => {
                const x = -132 + i * 10.4
                return <rect key={i} x={r1(x - 3.6)} y={r1(-6.4 - Math.max(0, -112 - x) * 0.18)} width={7.2} height={6.6} rx={2.2} {...F} fill={BONE} strokeWidth={1.1} />
            })}
            {NEAR.map((r) => (
                <g key={r.x}>
                    <path d={r.d} {...F} fill={BONE} strokeWidth={1.3} />
                    <path d={`M${r1(r.x - 1.2)} -6 Q${r1(r.x - 1.6)} ${r1(-r.h * 0.5)} ${r1(r.x - Math.sign(r.x - CAGE_X || 1) * 1.2)} ${r1(-r.h * 0.66)}`} stroke={BONE_LIGHT} strokeWidth={0.9} strokeLinecap="round" fill="none" opacity={0.75} />
                </g>
            ))}
            <path d="M-92 -4 C-90 -9 -88 -10 -86 -14 M-52 -4 C-51 -8 -48 -10 -46 -13" stroke={MOSS} strokeWidth={1.6} strokeLinecap="round" fill="none" opacity={0.65} />

            {/* the skull, tipped back: it looks up and to the right at the raised finger (its snout points up the line from the skull to the fingertip) */}
            <g transform="translate(-124 -13) rotate(-58) scale(0.62)">
                <path d="M-16 -8 C-8 -4 14 -2 40 -4 C46 -5 50 -8 49 -12 L10 -13 C0 -14 -10 -14 -16 -8 Z" {...F} fill={BONE} strokeWidth={1.6} />
                <path d={bone(36, -5, 48, -2, 56, -12, 2.6, 0.5)} {...F} fill={BONE} strokeWidth={1.4} />
                <path d={bone(14, -5, 26, 0, 34, -8, 2.6, 0.5)} {...F} fill={BONE} strokeWidth={1.4} />
                <path d={bone(-6, -46, -26, -66, -34, -100, 5.4, 0.7, 12)} {...F} fill={BONE} strokeWidth={1.7} />
                <path d="M-23 -73 L-25.4 -79.5 L-23 -84" {...L} strokeWidth={0.9} opacity={0.6} />
                <path d={bone(24, -50, 38, -62, 46, -88, 4.4, 0.6, 12)} {...F} fill={BONE} strokeWidth={1.7} />
                <path d="M-22 -14 C-30 -30 -20 -50 2 -54 C22 -57 38 -48 42 -34 C44 -28 52 -26 62 -24 C68 -22 70 -17 66 -14 L54 -13 L-22 -14 Z" {...F} fill={BONE} strokeWidth={1.8} />
                <path d="M-18 -22 C-20 -36 -10 -48 4 -50" stroke={BONE_LIGHT} strokeWidth={1.5} strokeLinecap="round" fill="none" opacity={0.7} />
                <ellipse cx={16} cy={-34} rx={9} ry={8.4} {...F} fill={SOCKET} strokeWidth={1.5} />
                <ellipse cx={60} cy={-21.6} rx={2.4} ry={1.8} fill={SOCKET} stroke="none" />
                <path d="M30 -14 L32 -9.6 L34 -14 M38 -14 L40 -9.6 L42 -14 M46 -14 L48 -9.6 L50 -14 M54 -14 L56 -9.8 L58 -14" {...F} fill={BONE_LIGHT} strokeWidth={1.1} />
                {/* age: cracks in the skull and a thick cap of moss over the crown, the brow and the horn's root */}
                <path d="M8 -53 L11 -46 L6 -41 L9 -36 M-20 -30 L-14 -26 L-16 -20 M36 -45 L33 -40 L37 -36" {...L} strokeWidth={0.7} opacity={0.55} />
                <Moss x={-10} y={-50} w={30} h={10} />
                <Moss x={22} y={-53} w={24} h={8} />
                <Moss x={-24} y={-40} w={11} h={9} />
                <Moss x={40} y={-39} w={11} h={6} o={0.9} />
                <Moss x={36} y={-66} w={7} h={4} o={0.9} />
                <Moss x={-22} y={-71} w={7} h={4} o={0.9} />
            </g>

            {/* the raised arm: shoulder, upper arm, elbow, forearm, then a hand turned at the wrist, the index finger pointing at the rocket's break-up point and the other fingers curled */}
            <path d={bone(-86, -20, -86, -40, -78, -56, 3.8, 3.2)} {...F} fill={BONE} strokeWidth={1.2} />
            <path d={bone(-78, -56, -72, -68, -66, -80, 3.2, 2.6)} {...F} fill={BONE} strokeWidth={1.2} />
            <ellipse cx={-86} cy={-20} rx={6} ry={5.4} {...F} fill={BONE} strokeWidth={1.2} />
            <ellipse cx={-78} cy={-56} rx={4.2} ry={4} {...F} fill={BONE} strokeWidth={1.1} />
            <g transform={`rotate(${FINGER} -66 -80)`}>
                <path d={bone(-65, -85, -64.4, -96, -62.5, -108, 1.8, 0.4)} {...F} fill={BONE} strokeWidth={1} />
                <path d={bone(-63, -82, -56, -90, -54, -82, 1.6, 0.4)} {...F} fill={BONE} strokeWidth={0.9} />
                <path d={bone(-63, -80, -55, -84, -55, -77, 1.5, 0.4)} {...F} fill={BONE} strokeWidth={0.9} />
                <path d={bone(-68, -80, -74, -84, -73, -76, 1.5, 0.4)} {...F} fill={BONE} strokeWidth={0.9} />
                <ellipse cx={-65} cy={-82} rx={4.2} ry={4.6} {...F} fill={BONE} strokeWidth={1.1} />
            </g>

            {/* pelvis and the bent leg: thigh up to the knee, shin back down to a foot flat on the ground */}
            <path d="M0 0 C-4 -14 0 -28 10 -35 C16 -31 22 -23 24 -12 C24 -6 22 -2 20 0 Z" {...F} fill={BONE} strokeWidth={1.3} />
            <ellipse cx={10} cy={-17} rx={3} ry={3.6} {...F} fill={SOCKET} strokeWidth={0.9} />
            <path d={bone(12, -15, 32, -34, 54, -57, 5.2, 4.6)} {...F} fill={BONE} strokeWidth={1.3} />
            <path d={bone(54, -57, 78, -40, 94, -7, 4.6, 3.8)} {...F} fill={BONE} strokeWidth={1.3} />
            <ellipse cx={54} cy={-57} rx={6.8} ry={6.2} {...F} fill={BONE} strokeWidth={1.3} />
            <ellipse cx={94} cy={-6} rx={4.6} ry={4.4} {...F} fill={BONE} strokeWidth={1.2} />
            <path d="M92 -3 L116 -3 C118 -3 119 -1 118 0 L92 0 Z" {...F} fill={BONE} strokeWidth={1.1} />
            <path d="M104 -3 L104 0 M110 -3 L110 0 M115 -3 L115 0" {...L} strokeWidth={0.6} opacity={0.45} />
            <path d="M30 -30 C36 -38 44 -48 48 -54 M70 -42 C78 -34 84 -22 90 -12" stroke={BONE_LIGHT} strokeWidth={0.9} strokeLinecap="round" fill="none" opacity={0.65} />

            {/* the other arm, lying on the ground in front of the ribs and reaching well out: upper arm, elbow, a long forearm and an open hand flat on the ground */}
            <path d={bone(-86, -6, -72, -3, -58, -3, 3.6, 3.2)} {...F} fill={BONE} strokeWidth={1.2} />
            <path d={bone(-58, -3, -34, -2, -12, -3, 3, 2.6)} {...F} fill={BONE} strokeWidth={1.2} />
            <ellipse cx={-86} cy={-6} rx={5.4} ry={4.8} {...F} fill={BONE} strokeWidth={1.2} />
            <ellipse cx={-58} cy={-3} rx={4} ry={3.4} {...F} fill={BONE} strokeWidth={1.1} />
            <path d={bone(-5, -5, 3, -6, 11, -6.6, 1.4, 0.4)} {...F} fill={BONE} strokeWidth={0.9} />
            <path d={bone(-5, -3.4, 4, -3.4, 13, -3.2, 1.4, 0.4)} {...F} fill={BONE} strokeWidth={0.9} />
            <path d={bone(-5, -1.8, 2, -0.6, 8, 0, 1.3, 0.4)} {...F} fill={BONE} strokeWidth={0.9} />
            <ellipse cx={-8} cy={-3.2} rx={4.4} ry={3} {...F} fill={BONE} strokeWidth={1.1} />

            {/* moss over the old bones: spine, ribs (a cap on each odd tip, a patch half-way down), the shoulders, both arms, pelvis, the bent leg and its foot */}
            {[-104, -76, -48, -26].map((x) => <Moss key={x} x={x} y={-6.2} w={15} h={4.6} />)}
            {NEAR.map((r, i) => (
                <g key={r.x}>
                    {i % 2 === 1 && <Moss x={r.tx} y={r1(-r.h + 5)} w={9} h={4} />}
                    {i % 3 === 0 && <Moss x={r1(r.x + (r.tx - r.x) * 0.45)} y={r1(-r.h * 0.5)} w={6} h={3.6} o={0.85} />}
                </g>
            ))}
            <Moss x={-86} y={-24.6} w={13} h={5} />
            <Moss x={-81} y={-58.6} w={10} h={4.4} />
            <Moss x={-72} y={-71} w={6} h={3.2} o={0.85} />
            <Moss x={-70} y={-7.8} w={20} h={4.6} />
            <Moss x={-38} y={-5.4} w={22} h={4} o={0.9} />
            <Moss x={8} y={-35.4} w={15} h={5.4} />
            <Moss x={33} y={-33} w={11} h={4.4} o={0.9} />
            <Moss x={54} y={-62.6} w={13} h={5} />
            <Moss x={72} y={-46} w={9} h={3.8} o={0.85} />
            <Moss x={94} y={-11} w={8} h={3.6} />
            <Moss x={106} y={-3.4} w={12} h={3.2} o={0.9} />
            <path d="M-100 -9 L-96 -16 M-60 -12 L-58 -19 M-82 -64 L-78 -71 M22 -22 L26 -28 M64 -46 L70 -40" {...L} strokeWidth={0.6} opacity={0.4} />

            {/* the mound of ground over the foot of everything, red moss on the bones and a rock by the foot */}
            <path d="M-160 4 C-130 -2 -100 -1 -70 0 C-30 1 20 -2 60 -1 C90 0 110 -3 130 -1 C150 1 170 2 190 4 L190 12 L-160 12 Z" className="sc-mid" stroke="none" />
            <path d="M-156 4 C-130 -2 -100 -1 -70 0 C-30 1 20 -2 60 -1 C90 0 110 -3 130 -1 C150 1 170 2 186 4" {...L} strokeWidth={1} opacity={0.5} />
            <path d="M28 -34 C26 -40 30 -43 34 -41 C34 -38 33 -36 32 -34 Z M-80 -50 C-82 -54 -78 -57 -75 -55 C-75 -52 -75 -50 -76 -49 Z" fill={MOSS} stroke="none" opacity={0.62} />
            <path d="M124 0 C124 -5 129 -7 134 -5 C137 -3 138 -1 138 0 Z" {...F} fill={BONE_SHADE} strokeWidth={0.9} />
            {/* red grass and little mossy mounds at the foot of the bones */}
            <path d="M-150 1 C-148 -7 -138 -9 -130 -6 C-126 -4 -125 -1 -124 1 Z" {...F} fill={MOSS} strokeWidth={0.9} />
            <path d="M158 2 C160 -7 170 -10 180 -7 C184 -5 186 -1 187 2 Z" {...F} fill={MOSS} strokeWidth={0.9} />
            <path d="M-146 -4 Q-140 -7 -134 -5 M164 -5 Q171 -8 178 -6" stroke={MOSS_HI} strokeWidth={1.1} strokeLinecap="round" fill="none" opacity={0.85} />
            <path d={[tuft(-120, 1), tuft(-92, 0.6, 0.8), tuft(-58, 0.4, 1), tuft(-12, 0.2, 0.8), tuft(36, -0.4, 1), tuft(66, -0.4, 0.8), tuft(100, -1, 1), tuft(142, 0.4, 0.9), tuft(-154, -4, 0.7), tuft(176, -6, 0.8)].join(' ')} stroke={MOSS} strokeWidth={1} strokeLinecap="round" fill="none" />
            <path d={[tuft(-118, 1, 0.6), tuft(38, -0.4, 0.7), tuft(144, 0.4, 0.7)].join(' ')} stroke={MOSS_HI} strokeWidth={0.8} strokeLinecap="round" fill="none" opacity={0.85} />
        </P>
    )
}