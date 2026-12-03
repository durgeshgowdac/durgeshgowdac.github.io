/** Appa, with his shaggy-coat outline helpers. */
import { type ReactNode, useId } from 'react'
import { AV_BROWN, AV_FUR, AV_FUR_D, AV_PAW_D, AV_SADDLE, AV_YELLOW } from './avatarPalette'
import { DOT, F, L, P, type PlaceProps, SHADE } from './core'

/* ── Appa's soft, slightly shaggy coat: every outline is a closed ring of points joined by rounded tufts that bulge outwards ── */
type Pt = [number, number]
const bez = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, n: number): Pt[] =>
    Array.from({ length: n }, (_, i) => {
        const t = i / n
        const u = 1 - t
        return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]] as Pt
    })
/** joins `pts` (a closed loop) with quadratic tufts bulging outward by about `bump`/2, a little uneven so it reads as fur, not a scallop; `amp` scales the tufts by place */
function shag(pts: Pt[], bump: number, amp?: (m: Pt) => number): string {
    const n = pts.length
    const c: Pt = [pts.reduce((s, q) => s + q[0], 0) / n, pts.reduce((s, q) => s + q[1], 0) / n]
    let side = 0
    const seg = pts.map((q, i) => {
        const r = pts[(i + 1) % n]
        const dx = r[0] - q[0]
        const dy = r[1] - q[1]
        const len = Math.hypot(dx, dy) || 1
        const m: Pt = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]
        const nx = dy / len
        const ny = -dx / len
        side += nx * (m[0] - c[0]) + ny * (m[1] - c[1])
        return { q, r, m, nx, ny }
    })
    const s = side >= 0 ? 1 : -1
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
    seg.forEach((e, i) => {
        const k = bump * (amp ? amp(e.m) : 1) * (0.8 + (0.4 * ((i * 5) % 3)) / 2)
        d += ` Q${(e.m[0] + s * e.nx * k).toFixed(1)} ${(e.m[1] + s * e.ny * k).toFixed(1)} ${e.r[0].toFixed(1)} ${e.r[1].toFixed(1)}`
    })
    return `${d} Z`
}
/** the muzzle and the dark band across his eyes (greys taken from the reference sheet), and darker horns */
const AV_MUZZLE = 'color-mix(in srgb, var(--sc-trunk) 52%, var(--sc-rocket))'
const AV_NOSE = 'color-mix(in srgb, var(--sc-trunk) 88%, var(--sc-rocket))'
const AV_MASK = 'color-mix(in srgb, var(--sc-trunk) 74%, var(--sc-rocket))'
const AV_HORN_D = 'color-mix(in srgb, var(--sc-trunk) 80%, var(--sc-rocket))'
const APPA_BODY = shag([
    ...bez([-50, -36], [-54, -58], [-34, -70], [-8, -70], 6),
    ...bez([-8, -70], [20, -70], [42, -66], [50, -52], 8),
    ...bez([50, -52], [56, -44], [53, -35], [44, -30], 6),
    ...bez([44, -30], [34, -25], [-8, -21], [-30, -26], 10),
    ...bez([-30, -26], [-42, -29], [-48, -33], [-50, -37], 4),
], 3.6)
const APPA_HEAD = shag([
    ...bez([46, -60], [52, -70], [68, -72], [78, -66], 6),
    ...bez([78, -66], [87, -62], [92, -53], [90, -45], 5),
    ...bez([90, -45], [88, -37], [79, -33], [68, -33.6], 5),
    ...bez([68, -33.6], [56, -34], [46, -40], [44, -50], 5),
    [44.4, -54], [45, -57],
], 2.6, m => (m[0] > 79 ? 0.3 : 1))                 // the muzzle stays broad and smooth
const APPA_TAIL = shag([
    ...bez([0, -8], [-12, -14], [-30, -18], [-44, -10], 6),
    ...bez([-44, -10], [-50, -6], [-54, 0], [-52, 4], 4),
    ...bez([-52, 4], [-48, 12], [-34, 20], [-18, 16], 5),
    ...bez([-18, 16], [-10, 13], [-4, 10], [0, 7], 4),
], 3.4)
const APPA_RUFF = shag([[42, -66], [52, -71], [60, -62], [58, -48], [50, -40], [41, -44], [37, -56]], 3.6)   // the thick fur behind his cheeks
/** the ear, after the photo: a broad leaf of white fur that HANGS DOWN from the side of his head (root at the top, just behind the eye patch, tip pointing down and a little
 *  back), its edges fringed with fur; a darker fur rim runs down its back edge */
const APPA_EAR = shag([
    ...bez([54, -56], [56, -48], [48, -39], [40, -34], 6),
    ...bez([40, -34], [38, -42], [40, -50], [44, -56], 6),
], 1.1)
const appaLeg = (x: number) => shag([[x - 9.6, -34], [x - 9.6, -27], [x - 10.2, -20], [x - 10.8, -13], [x - 11, -6], [x + 11.8, -6], [x + 11.4, -13], [x + 10.8, -20], [x + 10.2, -27], [x + 9.6, -34]], 3)
/** the head group is drawn scaled 1.14 about (66, −48); this maps a point in Appa's units to where it sits inside that group, and back */
const HEAD_S = 1.14
const toHeadWorld = (q: Pt): Pt => [66 + (q[0] - 66) * HEAD_S, -48 + (q[1] + 48) * HEAD_S]

/** a furry-edged ribbon: the same shape as `taper`, but its outline is a loop of small tufts, so the marking's edge reads as fur, not a vector line */
function taperFur(segs: Seg[], keys: [number, number][], bump = 1): string {
    const { A, B } = taperOutline(segs, keys)
    const parse = (t: string): Pt => { const [x, y] = t.split(' ').map(Number); return [x, y] }
    const sub = (arr: string[]) => arr.filter((_, i) => i % 4 === 0 || i === arr.length - 1).map(parse)
    return shag([...sub(A), ...sub(B).reverse()], bump)
}
/** a marking ribbon: a filled ribbon along cubic segments that narrows toward its start (`keys` = [fraction of length, width]) */
type Seg = [Pt, Pt, Pt, Pt]
function taperOutline(segs: Seg[], keys: [number, number][], cutX?: number): { A: string[]; B: string[]; k: number } {
    const P_: Pt[] = []
    segs.forEach(([a, b, c, d]) => {
        for (let i = 0; i < 14; i++) {
            const t = i / 14, u = 1 - t
            P_.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]])
        }
    })
    P_.push(segs[segs.length - 1][3])
    const cum = [0]
    for (let i = 1; i < P_.length; i++) cum.push(cum[i - 1] + Math.hypot(P_[i][0] - P_[i - 1][0], P_[i][1] - P_[i - 1][1]))
    const wAt = (f: number) => {
        const k = keys.findIndex(q => f <= q[0])
        if (k < 1) return keys[Math.max(k, 0)][1]
        return keys[k - 1][1] + ((keys[k][1] - keys[k - 1][1]) * (f - keys[k - 1][0])) / (keys[k][0] - keys[k - 1][0] || 1)
    }
    const A: string[] = [], B: string[] = []
    P_.forEach((q, i) => {
        const a = P_[Math.max(0, i - 1)], b = P_[Math.min(P_.length - 1, i + 1)]
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = wAt(cum[i] / cum[cum.length - 1]) / 2
        A.push(`${(q[0] - ((b[1] - a[1]) / l) * w).toFixed(1)} ${(q[1] + ((b[0] - a[0]) / l) * w).toFixed(1)}`)
        B.push(`${(q[0] + ((b[1] - a[1]) / l) * w).toFixed(1)} ${(q[1] - ((b[0] - a[0]) / l) * w).toFixed(1)}`)
    })
    /* k = the first sample at or past cutX (the ribbon is split there when the tail is to swish on its own) */
    const k = cutX === undefined ? 0 : Math.max(1, P_.findIndex(q => q[0] >= cutX))
    return { A, B, k }
}
const outline = (A: string[], B: string[]) => `M${A.join(' L')} L${[...B].reverse().join(' L')} Z`
function taper(segs: Seg[], keys: [number, number][]): string {
    const { A, B } = taperOutline(segs, keys)
    return outline(A, B)
}
/** the marking pieces `ds` in the soft tan of the show's arrow (low contrast against the cream coat). The pieces of one part are drawn as ONE shape: their halos
 *  share a single group opacity, so where they overlap (spine + flank wedges, neck + shaft) there is no darker seam. */
const AV_MARK = 'color-mix(in srgb, var(--sc-trunk) 40%, var(--sc-rocket))'
const markingSet = (ds: string[]) => (
    <g>
        <g opacity={0.18}>
            {ds.map((d, i) => <path key={i} d={d} fill={AV_MARK} stroke={AV_MARK} strokeWidth={2.8} strokeLinejoin="round" />)}
        </g>
        {ds.map((d, i) => <path key={i} d={d} fill={AV_MARK} stroke={AV_MARK} strokeWidth={0.8} strokeLinejoin="round" />)}
    </g>
)

/** Appa the sky bison, facing right, ~183 wide × 87 tall with the saddle at scale 1 (a scene will usually scale him to 0.3–0.9):
 *  a thick, soft, slightly shaggy white coat on body, head, legs and tail; six legs (three near, three far) with brown paws; ONE
 *  continuous brown arrow from the forehead, over the head between his horns, along the back and out along the tail to its tip;
 *  a small pointed ear, one visible horn, a broad soft muzzle with small eyes and a gentle mouth; and a brown saddle (a deep shell swooping up at both ends, studded along the near wall) that sits straight on his coat; pass `saddle={false}` for Appa flying alone. The broad flat
 *  tail is its own group (.appa-tail, pivoting at its root); `swish` lets it sway, or pass SMIL <animateTransform type="rotate">
 *  children as `tailAnim`. `children` are riders for the saddle: draw them standing on y = −64 between x = −20 and 20; a near-side
 *  wall is then drawn in front of them so they sit INSIDE it. `reins` (a point in Appa's units, e.g. the driver's hand) adds a
 *  harness tied straight to his horns (rope coiled round the base of each, the two wraps tied together, a rope from the near horn back to the saddle) and reins from the front horn's wrap to the point. */
export function Appa({ swish = false, saddle = true, seamless = false, tailAnim, reins, children, ...p }: PlaceProps & { swish?: boolean; saddle?: boolean; seamless?: boolean; tailAnim?: ReactNode; reins?: [number, number]; children?: ReactNode }) {
    const uid = useId().replace(/[^a-zA-Z0-9]/g, '')   // unique clip ids (several Appas can be on a page)
    const leg = (x: number, far: boolean) => {
        const fill = far ? AV_FUR_D : AV_FUR
        return (
            <g key={`${far ? 'f' : 'n'}${x}`}>
                <path d={appaLeg(x)} {...F} fill={fill} />
                <path d={`M${x - 11} -1.2 C${x - 11} -9.6 ${x + 11.8} -9.6 ${x + 11.8} -1.2 Z`} {...F} fill={far ? AV_PAW_D : AV_BROWN} />
                <path d={`M${x - 4} -7.2 V-1.6 M${x + 4.2} -7.2 V-1.6`} stroke={AV_FUR} strokeWidth={0.9} strokeLinecap="round" fill="none" />
                <path d={`M${x - 5} -22 q3 -2.4 6 0 M${x + 1} -17 q3 -2.4 6 0`} {...L} strokeWidth={0.8} opacity={0.35} />
            </g>
        )
    }
    const ring = toHeadWorld([66.6, -68.2])   // the reins run from the front horn's rope wrap
    /* His arrow, as on the character sheet: ONE thin tapered spine from the forehead along the back and into the tail (where it widens into a stripe along
       the tail's top edge), three tapering wedges that hang down the flank from the spine, and a long arrowhead on the forehead. Drawn the same in every
       pose (`seamless` no longer changes anything); the tail stripe sits inside the tail's own group so it bends with the swish. */
    const SPINE: Seg[] = [[[46, -62], [30, -63.6], [8, -64.6], [-8, -64.4]], [[-8, -64.4], [-26, -64.2], [-40, -59], [-46, -49]], [[-46, -49], [-48, -45], [-48.6, -42], [-48.4, -39]]]
    const SPINE_KEYS: [number, number][] = [[0, 4.8], [0.3, 5.2], [0.6, 4.6], [1, 4.2]]
    /* the tail stripe starts under the rump (the body is drawn over it) at the width the spine ends with, so spine and tail are one band; two short diagonal bands
       slant off it across the tail, as in the flying reference */
    const TAIL_STRIPE: Seg[] = [[[4, -3], [-12, -6], [-30, -9], [-46, -4]]]
    const TAIL_KEYS: [number, number][] = [[0, 4.2], [0.35, 6], [0.75, 5], [1, 1.6]]
    const TAIL_BANDS: Seg[] = [[[-9, -8], [-12, -2], [-15, 3], [-19, 8]], [[-27, -9], [-29.6, -3], [-32, 2], [-35, 6.6]]]
    const TAIL_BAND_KEYS: [number, number][] = [[0, 7], [0.5, 5.4], [1, 1.2]]
    /* the same two bands on the FAR side of the tail's top edge: mirrored up about the stripe (foreshortened to 62%), so only their roots show above the stripe; the clip cuts them at the tail's outline */
    const TAIL_BANDS_FAR: Seg[] = TAIL_BANDS.map(seg => seg.map(([x, y]) => [x, -8 - (y + 8) * 0.62] as Pt) as unknown as Seg)
    /* flank lobes hanging from the spine, like the reference. Each one is built IN THE SPINE'S OWN FRAME: it starts on the spine's centre line at x, its axis runs
       along the spine's normal (so on the curve of the shoulder and the rump it still stands square to the spine), it is widest at the spine and ends in a soft point that
       leans toward the tail. The same lobes are mirrored to the FAR side of the spine (shorter, foreshortened: they climb the far flank, so only their lower part shows
       above the spine). Everything is clipped to his body, so no marking ever crosses the outline. Edges are fur. [x on the spine, length, half-width] */
    const WEDGES: [number, number, number][] = [[40, 17, 5.2], [16, 27, 6.8], [-8, 31, 7.6], [-30, 26, 6.6]]
    const spinePts: Pt[] = SPINE.flatMap(([p0, p1, p2, p3]) => bez(p0, p1, p2, p3, 24))
    const spineFrame = (x: number) => {
        let bi = 3
        spinePts.forEach((q, i) => { if (i > 2 && i < spinePts.length - 3 && Math.abs(q[0] - x) < Math.abs(spinePts[bi][0] - x)) bi = i })
        const a = spinePts[bi - 2], b = spinePts[bi + 2]
        const l = Math.hypot(b[0] - a[0], b[1] - a[1])
        const T: Pt = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]      // along the spine, toward the tail
        let N: Pt = [T[1], -T[0]]                                   // square to it: toward the near flank (down)
        if (N[1] < 0) N = [-N[0], -N[1]]
        return { P: spinePts[bi], T, N }
    }
    const wedge = ([x, len0, w0]: [number, number, number], side: 1 | -1 = 1) => {
        const { P, T, N } = spineFrame(x)
        const len = side === 1 ? len0 : len0 * 0.62, w = side === 1 ? w0 : w0 * 0.92, lean = len * 0.16
        const toW = ([u, v]: Pt): Pt => [P[0] + u * T[0] + side * v * N[0], P[1] + u * T[1] + side * v * N[1]]
        return shag([
            ...bez([w, -1.2], [w * 0.75, len * 0.55], [lean + 1.6, len * 0.86], [lean, len], 6),
            ...bez([lean, len], [lean - 2.2, len * 0.82], [-w * 0.7, len * 0.5], [-w, -1.2], 6),
        ].map(toW), 1)
    }
    return (
        <P {...p}>
            <defs>
                <clipPath id={`${uid}b`}><path d={APPA_BODY} /></clipPath>
                <clipPath id={`${uid}t`}><path d={APPA_TAIL} /></clipPath>
                <clipPath id={`${uid}h`}><path d={APPA_HEAD} /><path d={APPA_RUFF} /><rect x={24} y={-65} width={30} height={16} /></clipPath>
            </defs>
            {/* three far legs, then three near ones: all tuck under the belly */}
            {[-26, 10, 42].map(x => leg(x, true))}
            {[-38, -2, 32].map(x => leg(x, false))}
            {/* broad flat tail, behind the rump: the arrow carries on to its tip (soft-edged so it blends into the fur) */}
            <g transform="translate(-47 -38)">
                <g className={`appa-tail${swish ? ' scene-swish' : ''}`}>
                    {tailAnim}
                    <path d={APPA_TAIL} {...F} fill={AV_FUR} />
                    <g clipPath={`url(#${uid}t)`}>{markingSet([taperFur(TAIL_STRIPE, TAIL_KEYS), ...TAIL_BANDS.map(b => taperFur([b], TAIL_BAND_KEYS)), ...TAIL_BANDS_FAR.map(b => taperFur([b], TAIL_BAND_KEYS))])}</g>
                    <path d="M-14 8 C-24 11 -34 11 -41 8 M-16 -8 C-24 -10 -34 -10 -41 -8" {...L} strokeWidth={0.9} opacity={0.4} />
                </g>
            </g>
            {/* the body, its softer belly and a few layers of fur */}
            <path d={APPA_BODY} {...F} fill={AV_FUR} />
            <path d="M-28 -31 C8 -28 38 -33 51 -46 C53 -39 49 -34 42 -31 C28 -25 4 -23.6 -28 -31 Z" fill={AV_FUR_D} stroke="none" opacity={0.7} />
            <path d="M-40 -34 q3 -2.6 6 0 M-30 -28 q3 -2.6 6 0 M-16 -31 q3 -2.6 6 0 M2 -27 q3 -2.6 6 0 M18 -30 q3 -2.6 6 0 M28 -38 q3 -2.6 6 0 M36 -29 q3 -2.6 6 0 M-22 -44 q3 -2.6 6 0 M12 -44 q3 -2.6 6 0 M-6 -38 q3 -2.6 6 0" {...L} strokeWidth={0.9} opacity={0.38} />
            {/* the arrow along his back and the wedges down his flank (the saddle covers the middle of them) */}
            <g clipPath={`url(#${uid}b)`}>{markingSet([taperFur(SPINE, SPINE_KEYS), ...WEDGES.map(w => wedge(w, 1)), ...WEDGES.map(w => wedge(w, -1))])}</g>
            {/* the saddle, as in the show: a deep brown shell that swoops up at both ends (the front lip a little higher, with a rolled knob) and rides
                    straight on his coat, with no strap hanging down his side; the near wall is drawn after the riders (below) */}
            {saddle && (
                <>
                    <path d="M-33 -62 C-33 -72 -32 -80 -29 -86 Q-27 -89 -24 -86 C-18 -78 14 -78 20 -86 Q23 -92 27 -91 Q30 -90 29 -86 C28 -78 28 -70 27 -62 C10 -58 -14 -58 -33 -62 Z" {...F} fill={AV_SADDLE} />
                    <path d="M-24 -86 C-18 -78 14 -78 20 -86" {...L} strokeWidth={0.8} opacity={0.5} />
                </>
            )}
            {/* riders sit in the saddle: drawn in Appa's own units, cut off below the seat line so they sit rather than stand */}
            {children && (
                <>
                    <defs><clipPath id="appa-seat-clip"><rect x={-90} y={-220} width={200} height={154} /></clipPath></defs>
                    <g clipPath="url(#appa-seat-clip)">{children}</g>
                    {/* the saddle's near wall, in front of the riders: they sit inside it; dark studs run along it */}
                    {saddle && (
                        <>
                            <path d="M-32 -64 C-32 -69 -32 -73 -30 -76 C-20 -72 12 -72 24 -77 C27 -72 27 -68 27 -64 C10 -60 -14 -60 -32 -64 Z" {...F} fill={AV_SADDLE} />
                            <path d="M-30 -76 C-20 -72 12 -72 24 -77" {...L} strokeWidth={0.8} opacity={0.5} />
                            <path d="M-29 -70.6 C-14 -67.6 10 -67.6 25 -71" {...L} strokeWidth={0.7} opacity={0.4} />
                            {[-24, -13, -1, 11, 21].map(x => <circle key={x} cx={x} cy={-65.6 + (x > 0 ? 0.4 : -0.2)} r={1} fill={AV_PAW_D} stroke="none" />)}
                        </>
                    )}
                </>
            )}
            {/* the head, scaled up a touch: one horn, the soft head, a small pointed ear, then the arrow's shaft over the ridge between the
                    horns and its head on the forehead, the small eye, nostril and a gentle mouth; the harness is fixed to both horns */}
            <g transform={`translate(66 -48) scale(${HEAD_S}) translate(-66 48)`}>
                <path d={APPA_RUFF} {...F} fill={AV_FUR} />
                <path d={APPA_HEAD} {...F} fill={AV_FUR} />
                <path d="M62 -35.6 C74 -33.6 85 -37.4 90 -45 C90 -39 83 -33.4 70 -33.2 Z" {...SHADE} />
                <path d="M66 -34.6 q2.6 -2.2 5 0 M52 -42 q2.6 -2.2 5 0 M56 -48 q2.6 -2.2 5 0" {...L} strokeWidth={0.8} opacity={0.35} />
                {/* the dark band across his eyes and the broad grey muzzle */}
                <path d="M55.4 -52.8 C55.4 -58.2 61 -60.4 67 -59.8 C76 -58.8 84 -55 90 -50.6 L90 -45 C82 -47.6 70 -46.6 62 -47.4 C57.6 -47.8 55.4 -49.8 55.4 -52.8 Z" fill={AV_MASK} stroke="none" />
                <path d="M72.4 -47.4 C76 -52 86 -53 90.2 -47.6 C93 -41.6 90 -34.4 80 -33.6 C72.6 -33.6 69 -40 72.4 -47.4 Z" {...F} fill={AV_MUZZLE} strokeWidth={0.9} />
                <path d="M62 -60 q2.6 2.8 5.2 0 q2.6 2.8 5.2 0 q2.6 2.8 5.2 0" {...L} strokeWidth={0.8} opacity={0.45} />
                <path d={APPA_EAR} {...F} fill={AV_FUR} strokeWidth={1.1} />
                <path d="M44.6 -55 C41.4 -49 40.6 -43 41.4 -37.6 C43.4 -43 46.4 -49 48 -54 Z" fill={AV_FUR_D} stroke="none" opacity={0.7} />
                <path d="M52 -55 C51 -48 46 -41 41.6 -37 M49.4 -55 C47.6 -48 43.6 -42.4 40.8 -38.6 M54 -53 C54.6 -48 51.6 -42.6 46.2 -38.6" stroke={AV_FUR_D} strokeWidth={0.6} strokeLinecap="round" fill="none" opacity={0.5} />
                {/* the arrow, still ONE band: it comes in along his back (overlapping the body's spine so there is no break), over the neck and the ridge between the
                        horns, and ends in a long head pointing down the forehead to the nose */}
                <g clipPath={`url(#${uid}h)`}>
                    {markingSet([
                        taperFur([[[31, -61.2], [38, -60.8], [43, -61.4], [48, -62.8]], [[48, -62.8], [51, -66.4], [55.6, -69.4], [59.6, -69.6]], [[59.6, -69.6], [63, -69.8], [64.6, -67.4], [66.7, -65.3]]], [[0, 4.4], [0.5, 4.8], [1, 5.4]]),
                        shag([[64.4, -71.6], [75.7, -64.4], [87, -57.2], [74.8, -59.6], [62.6, -62], [64.2, -63.8], [65.8, -65.6]], 1),
                    ])}
                </g>
                {/* ONE horn is shown (the near one; the far one hides behind the head in side view). It grows from the SIDE of his head, just behind and above the eye,
                        in front of the arrow that runs down the middle of the head, and rises in a thick curve, bulges forward, and its top hooks back to a sharp point; a little mound of
                        fur hides its root */}
                {/* the horn: the short, thick buffalo horn that rises from the root and bulges forward, but its blunt top now curves back toward the rear of his head and ends in a sharp point */}
                <path d="M50.6 -58 C47.8 -66.6 52 -75.6 60.6 -80.6 C63 -82.8 63.8 -86.4 62.2 -90.6 C69 -87.4 71.4 -82.4 68.6 -77.6 C66.6 -73.8 66 -68 67.4 -58 Z" {...F} fill={AV_HORN_D} strokeWidth={1.2} />
                <path d="M52 -66.6 q6.4 -1 12.6 1.2 M53.4 -72 q5.6 -1.4 10.6 0.4 M57.4 -77 q4.4 -1.2 8.2 0 M64.6 -84.2 q2 -0.4 3.2 0.6" {...L} strokeWidth={0.7} opacity={0.5} />
                <path d="M53 -68 C55 -73 57.4 -76.6 61 -79" stroke="var(--sc-snow)" strokeWidth={0.7} strokeLinecap="round" fill="none" opacity={0.25} />
                <path d={shag([[49.4, -58], [54, -63.6], [62, -63.4], [68, -58], [60, -54.4]], 2)} {...F} fill={AV_FUR} strokeWidth={1} />
                <circle cx={72.4} cy={-51.8} r={2.5} fill={AV_YELLOW} stroke="currentColor" strokeWidth={0.7} />
                <circle cx={72.8} cy={-51.8} r={1.5} {...DOT} />
                <circle cx={73.3} cy={-52.4} r={0.5} fill="var(--sc-snow)" stroke="none" />
                {/* nose: a small dark rounded pad right at the tip of the muzzle (not a dot on top); mouth: one short curve low on the muzzle, running back from under the nose */}
                <path d="M86.4 -49.6 C89.8 -50.6 92.8 -48.2 92.4 -44.6 C92 -41.4 88.6 -40.6 86.8 -42.4 C85.4 -44.4 85.2 -48.2 86.4 -49.6 Z" {...F} fill={AV_NOSE} strokeWidth={0.8} />
                <path d="M88.2 -48 q1.4 -0.6 2.4 0.2" stroke="var(--sc-snow)" strokeWidth={0.6} strokeLinecap="round" fill="none" opacity={0.55} />
                <path d="M88.4 -40 C86 -36.8 81.6 -35.8 77.4 -37.2 M77.4 -37.2 q-1.4 -0.3 -2.2 -1.4" {...L} strokeWidth={0.9} />
                {reins && (
                    <>
                        {/* harness: rope coiled round the base of the horn, and a rope from it back to the saddle's front lip */}
                        <path d="M50 -67.6 C43 -66 36 -72 30 -82" {...L} strokeWidth={3} />
                        <path d="M50 -67.6 C43 -66 36 -72 30 -82" stroke={AV_SADDLE} strokeWidth={1.5} strokeLinecap="round" fill="none" />
                        {['M50.4 -64.4 Q58.4 -62 66.8 -64.8', 'M50 -67.8 Q58.2 -65.4 66.6 -68.2', 'M51.2 -71.4 Q58.6 -69.4 66.6 -71.8'].map(d => (
                            <g key={d}>
                                <path d={d} {...L} strokeWidth={3} />
                                <path d={d} stroke={AV_SADDLE} strokeWidth={1.5} strokeLinecap="round" fill="none" />
                            </g>
                        ))}
                    </>
                )}
            </g>
            {reins && (
                <>
                    <path d={`M${ring[0].toFixed(1)} ${ring[1].toFixed(1)} Q36 -62 ${reins[0]} ${reins[1]}`} {...L} strokeWidth={2.4} />
                    <path d={`M${ring[0].toFixed(1)} ${ring[1].toFixed(1)} Q36 -62 ${reins[0]} ${reins[1]}`} stroke={AV_SADDLE} strokeWidth={1.1} strokeLinecap="round" fill="none" />
                </>
            )}
        </P>
    )
}