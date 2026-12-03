/** Cai the Cabbage Merchant and his stall (Nature world, house style). Drawn from the show's descriptions and the supplied reference pictures — nothing traced. */
import { AV_BOOT, AV_SKIN, AV_WOOD, AV_YELLOW } from './avatarPalette'
import { DOT, F, L, Limb, P, SHADE, type PlaceProps } from './core'

/** Earth Kingdom market colours: a dark cap and vest green, a mustard-khaki tunic, a deeper sash */
export const CAI_GREEN = 'color-mix(in srgb, var(--sc-tree) 58%, var(--sc-line))'
const CAI_GREEN_D = 'color-mix(in srgb, var(--sc-tree) 40%, var(--sc-line))'
const CAI_KHAKI = 'color-mix(in srgb, var(--scene-glow) 46%, var(--sc-sign))'
const CAI_GREY = 'color-mix(in srgb, var(--sc-line) 20%, var(--sc-cloud))'
const CAB = 'color-mix(in srgb, var(--sc-tree) 52%, var(--sc-alien))'
const CAB_L = 'color-mix(in srgb, var(--sc-tree) 28%, var(--sc-alien))'

/** One cabbage, centred on the origin, ~12 across: a round head with veined outer leaves */
export function Cabbage(p: PlaceProps) {
    return (
        <P {...p}>
            <circle r={6} {...F} fill={CAB} strokeWidth={1.1} />
            <path d="M-6 0.4 C-3.4 -4.6 3.4 -4.6 6 0.4 C3 -2 -3 -2 -6 0.4 Z" fill={CAB_L} stroke="none" />
            <path d="M-4.4 -3.6 C-2.4 -0.8 -2.4 2.8 -4 5 M0 -5.6 V4.6 M4.4 -3.6 C2.4 -0.8 2.4 2.8 4 5" {...L} strokeWidth={0.6} opacity={0.6} />
            <path d="M-6 1 C-8.6 0 -9 -3.6 -6.4 -4.6" {...L} strokeWidth={0.8} opacity={0.55} />
        </P>
    )
}

/** The stall is ONE structure (as in the show: a cart with a thatched roof on four posts): cart bed (x −36 … 36, y −26 … −10), a big wheel at the left, two legs and the shafts at the
 *  right, two front posts rising to the roof (y −66), a hip roof of thatch with a striped valance under its eaves, and a heap of cabbages on the bed. Ground is y = 0. The parts are
 *  separate exports so a scene can break it up piece by piece. */
const WOOD = 'color-mix(in srgb, var(--sc-trunk) 60%, var(--sc-sign))'
const WOOD_D = 'color-mix(in srgb, var(--sc-trunk) 80%, var(--sc-line))'

/** the two front posts, from the bed's top edge to the roof */
export function StallPosts({ side = 'both', ...p }: PlaceProps & { side?: 'left' | 'right' | 'both' }) {
    return (
        <P {...p}>
            {side !== 'right' && <Limb d="M-34 -26 V-66" w={4.4} fill={WOOD} />}
            {side !== 'left' && <Limb d="M34 -26 V-66" w={4.4} fill={WOOD} />}
        </P>
    )
}

/** the hip roof with its valance: eaves at y −70 (x −46 … 46), ridge at y −86, striped cloth hanging to y −63 */
export function StallRoof(p: PlaceProps) {
    const strips = Array.from({ length: 11 }, (_, i) => -42 + i * 8.4)
    return (
        <P {...p}>
            {/* the striped valance under the eaves */}
            <path d="M-42 -70 H42 V-65 q-4 5 -8.4 0 q-4 5 -8.4 0 q-4 5 -8.4 0 q-4 5 -8.4 0 q-4 5 -8.4 0 q-4 5 -8.4 0 q-4 5 -8.4 0 q-4 5 -8.4 0 q-4 5 -8.4 0 q-4 5 -8.4 0 Z" {...F} fill={CAI_KHAKI} strokeWidth={1.1} />
            {strips.map((x, i) => i % 2 === 0 && <path key={i} d={`M${x} -70 V-64`} {...L} strokeWidth={0.8} opacity={0.4} />)}
            {/* the thatch: a wide trapezoid up to the ridge, split into strips, with a bundled fringe along the eave */}
            <path d="M-48 -69 L-24 -86 H24 L48 -69 Z" {...F} fill={AV_YELLOW} strokeWidth={1.3} strokeLinejoin="round" />
            {strips.map((x, i) => <path key={i} d={`M${x * 0.5} -86 L${x * 1.06} -69.4`} {...L} strokeWidth={0.8} opacity={0.5} />)}
            <path d="M-48 -69 L-24 -86 H-8 L-26 -69 Z" {...SHADE} />
            <path d="M-47 -69.4 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2 q2 3 4.4 0.2" {...L} strokeWidth={0.8} opacity={0.65} />
            <path d="M-24 -86 H24" {...L} strokeWidth={1.8} />
        </P>
    )
}

/** a third of the bed's front: part 'left' (x −36 … −12), 'mid' (−12 … 12) or 'right' (12 … 36), y −26 … −10 — vertical planks, a darker rim along the top, iron corner straps on the ends */
export function StallBed({ part, ...p }: PlaceProps & { part: 'left' | 'mid' | 'right' }) {
    const x0 = part === 'left' ? -36 : part === 'mid' ? -12 : 12
    const planks = [0, 6, 12, 18].map(d => x0 + d)
    return (
        <P {...p}>
            <path d={`M${x0} -26 H${x0 + 24} V-10 H${x0} Z`} {...F} fill={WOOD} strokeWidth={1.2} strokeLinejoin="round" />
            {planks.slice(1).map(x => <path key={x} d={`M${x} -24 V-10`} {...L} strokeWidth={0.8} opacity={0.5} />)}
            <path d={`M${x0} -26 H${x0 + 24} V-23.6 H${x0} Z`} fill={WOOD_D} stroke="none" opacity={0.7} />
            {part === 'left' && <path d="M-36 -26 L-31 -26 L-36 -19 Z" fill={WOOD_D} stroke="none" />}
            {part === 'right' && <path d="M36 -26 L31 -26 L36 -19 Z" fill={WOOD_D} stroke="none" />}
        </P>
    )
}

/** the two short legs at the right end of the bed, and the pair of shafts reaching out from it (x 36 … 54) */
export function StallLegs(p: PlaceProps) {
    return (
        <P {...p}>
            <Limb d="M30 -10 V0" w={3.4} fill={WOOD} />
            <Limb d="M35 -10 V0" w={3.4} fill={WOOD} />
        </P>
    )
}
export function StallShafts(p: PlaceProps) {
    return (
        <P {...p}>
            <Limb d="M36 -21 L54 -17" w={3.4} fill={WOOD} />
            <Limb d="M36 -15 L54 -11" w={3.4} fill={WOOD} />
            <path d="M48 -19.4 L54 -17.8 M48 -13.4 L54 -11.8" {...L} strokeWidth={4.4} opacity={0.8} />
        </P>
    )
}

/** the big wheel, centred on its hub, 12 radius: a dark iron-grey tyre, wooden spokes */
export function StallWheel(p: PlaceProps) {
    return (
        <P {...p}>
            <circle r={12} {...F} fill="color-mix(in srgb, var(--sc-line) 35%, var(--sc-cloud))" strokeWidth={1.4} />
            <circle r={8.6} {...F} fill={WOOD} strokeWidth={0.9} />
            <path d="M0 -8.6 V8.6 M-8.6 0 H8.6 M-6.1 -6.1 L6.1 6.1 M6.1 -6.1 L-6.1 6.1" {...L} strokeWidth={1.1} />
            <circle r={2.4} {...F} fill={WOOD_D} strokeWidth={1} />
        </P>
    )
}

/** the heap of cabbages on the bed (rests on y = −26): [x, y] of each */
export const HEAP: [number, number][] = [[-30, -31], [-18, -31], [-6, -31], [6, -31], [18, -31], [30, -31], [-26, -39], [-14, -39], [14, -39], [26, -39]]

/**
 * Cai, facing front, ~68 tall with his cap (feet at the origin): a short, stooped old man in a dark-green cap with grey hair at the sides and a small grey goatee, a mustard-khaki tunic under a
 * dark-green vest and sash, baggy trousers and brown shoes.
 *   pose  'hug'    one arm round a cabbage held to his cheek (eyes shut, smiling) — his everyday state
 *         'panic'  both hands clutched on his head, elbows out, knees bent, a little leaning back
 *   face  'happy' · 'shock' (wide eyes, mouth wide open) · 'resigned' (half-lidded, flat mouth, brows pulled up in the middle)
 * The head is drawn last so the hands can clutch it.
 */
export function CabbageMerchant({ pose = 'hug', face = 'happy', ...p }: PlaceProps & { pose?: 'hug' | 'panic'; face?: 'happy' | 'shock' | 'resigned' }) {
    const panic = pose === 'panic'
    const legX = panic ? 6.4 : 4.6
    const hy = panic ? -56.6 : -58          // the head sits a little lower when he is crouched
    return (
        <P {...p}>
            <g transform={panic ? 'translate(0 3) rotate(-4 0 0)' : undefined}>
                {/* legs and shoes */}
                <Limb d={`M-4 -24 L${-legX} -5`} w={7} fill={CAI_KHAKI} />
                <Limb d={`M4 -24 L${legX} -5`} w={7} fill={CAI_KHAKI} />
                <ellipse cx={-legX - 0.6} cy={-2.2} rx={5} ry={2.6} {...F} fill={AV_BOOT} strokeWidth={1.1} />
                <ellipse cx={legX + 0.6} cy={-2.2} rx={5} ry={2.6} {...F} fill={AV_BOOT} strokeWidth={1.1} />
                {/* tunic, vest, sash */}
                <path d="M-9.6 -50 Q0 -53.6 9.6 -50 L11.6 -36 L13.4 -22 Q0 -18.6 -13.4 -22 L-11.6 -36 Z" {...F} fill={CAI_KHAKI} />
                <path d="M-8 -50.4 Q0 -47 8 -50.4 L9.6 -29 Q0 -26.6 -9.6 -29 Z" {...F} fill={CAI_GREEN} strokeWidth={1.1} />
                <path d="M-5.4 -50 L-3 -39 M5.4 -50 L3 -39" {...L} strokeWidth={0.8} opacity={0.5} />
                <path d="M-11.8 -33 Q0 -29.4 11.8 -33 L11.6 -29.4 Q0 -25.8 -11.6 -29.4 Z" {...F} fill={CAI_GREEN_D} strokeWidth={1.1} />
                <path d="M-13.4 -22 Q0 -18.6 13.4 -22 L13.2 -20 Q0 -16.6 -13.2 -20 Z" fill={CAI_GREEN} stroke="none" opacity={0.7} />
                {/* arms */}
                {panic ? (
                    <>
                        <Limb d="M-9 -47 L-19 -55 L-7 -66" w={5.6} fill={CAI_KHAKI} />
                        <Limb d="M9 -47 L19 -55 L7 -66" w={5.6} fill={CAI_KHAKI} />
                    </>
                ) : null}
                {/* head: ears, grey side hair, face */}
                <g transform={panic ? undefined : 'rotate(-7 0 -50)'}>
                    <ellipse cx={-8.4} cy={hy + 0.6} rx={1.7} ry={2.4} {...F} fill={AV_SKIN} strokeWidth={1.1} />
                    <ellipse cx={8.4} cy={hy + 0.6} rx={1.7} ry={2.4} {...F} fill={AV_SKIN} strokeWidth={1.1} />
                    <circle cx={0} cy={hy} r={8.4} {...F} fill={AV_SKIN} />
                    <path d={`M-8.4 ${hy - 2} C-10.6 ${hy + 1} -10 ${hy + 4} -8 ${hy + 4.4} L-7.2 ${hy - 1.4} Z M8.4 ${hy - 2} C10.6 ${hy + 1} 10 ${hy + 4} 8 ${hy + 4.4} L7.2 ${hy - 1.4} Z`} {...F} fill={CAI_GREY} strokeWidth={1} />
                    {/* the little goatee */}
                    <path d={`M-3 ${hy + 6.6} C-3.4 ${hy + 10.4} -1 ${hy + 13} 0 ${hy + 14} C1 ${hy + 13} 3.4 ${hy + 10.4} 3 ${hy + 6.6} C1.4 ${hy + 8.4} -1.4 ${hy + 8.4} -3 ${hy + 6.6} Z`} {...F} fill={CAI_GREY} strokeWidth={1} />
                    {/* the face */}
                    {face === 'happy' && (
                        <>
                            <path d={`M-5.2 ${hy - 0.6} Q-3.4 ${hy + 1.4} -1.6 ${hy - 0.6} M1.6 ${hy - 0.6} Q3.4 ${hy + 1.4} 5.2 ${hy - 0.6}`} {...L} strokeWidth={1} />
                            <path d={`M-6 ${hy - 3} Q-3.6 ${hy - 4.4} -1.4 ${hy - 3} M1.4 ${hy - 3} Q3.6 ${hy - 4.4} 6 ${hy - 3}`} {...L} strokeWidth={1} />
                            <path d={`M-3.2 ${hy + 4.2} Q0 ${hy + 6.8} 3.2 ${hy + 4.2}`} {...L} strokeWidth={1} />
                        </>
                    )}
                    {face === 'shock' && (
                        <>
                            <circle cx={-3.4} cy={hy - 0.6} r={2.2} fill="var(--sc-snow)" stroke="currentColor" strokeWidth={0.9} />
                            <circle cx={3.4} cy={hy - 0.6} r={2.2} fill="var(--sc-snow)" stroke="currentColor" strokeWidth={0.9} />
                            <circle cx={-3.4} cy={hy - 0.2} r={0.9} {...DOT} /><circle cx={3.4} cy={hy - 0.2} r={0.9} {...DOT} />
                            <path d={`M-6.4 ${hy - 4.6} L-1.6 ${hy - 3.8} M6.4 ${hy - 4.6} L1.6 ${hy - 3.8}`} {...L} strokeWidth={1} />
                            <path d={`M-3.4 ${hy + 3.4} Q0 ${hy + 2.6} 3.4 ${hy + 3.4} Q3.2 ${hy + 8.6} 0 ${hy + 8.6} Q-3.2 ${hy + 8.6} -3.4 ${hy + 3.4} Z`} fill="var(--sc-door)" stroke="currentColor" strokeWidth={0.9} strokeLinejoin="round" />
                            <path d={`M-1.8 ${hy + 7.4} Q0 ${hy + 5.8} 1.8 ${hy + 7.4}`} fill="var(--sc-accent)" stroke="none" />
                        </>
                    )}
                    {face === 'resigned' && (
                        <>
                            <path d={`M-5.4 ${hy - 0.4} H-1.6 M1.6 ${hy - 0.4} H5.4`} {...L} strokeWidth={1.1} />
                            <circle cx={-3.4} cy={hy + 0.4} r={0.8} {...DOT} /><circle cx={3.4} cy={hy + 0.4} r={0.8} {...DOT} />
                            <path d={`M-6.4 ${hy - 2} L-1.6 ${hy - 3.6} M6.4 ${hy - 2} L1.6 ${hy - 3.6}`} {...L} strokeWidth={1} />
                            <path d={`M-2.6 ${hy + 5.4} H2.6`} {...L} strokeWidth={1} />
                        </>
                    )}
                    {/* the cap: a dark-green skull-cap with a rolled brim */}
                    <path d={`M-9 ${hy - 3.4} C-10.4 ${hy - 13.4} 10.4 ${hy - 13.4} 9 ${hy - 3.4} C4 ${hy - 5.6} -4 ${hy - 5.6} -9 ${hy - 3.4} Z`} {...F} fill={CAI_GREEN} strokeWidth={1.2} />
                    <path d={`M-9 ${hy - 3.4} C-4 ${hy - 5.8} 4 ${hy - 5.8} 9 ${hy - 3.4} L8.6 ${hy - 5.2} C4 ${hy - 7.4} -4 ${hy - 7.4} -8.6 ${hy - 5.2} Z`} {...F} fill={CAI_GREEN_D} strokeWidth={1} />
                    <path d={`M3 ${hy - 11.4} C6 ${hy - 10} 7.6 ${hy - 8} 8 ${hy - 6} L4 ${hy - 6.6} Z`} {...SHADE} />
                </g>
                {/* the hug: the cabbage held to his cheek. Both arms are drawn BEHIND it — the shoulder and the inner forearm disappear behind the cabbage — and only the hands come round
                    in front: his near hand (our left) grips its outer edge, the other, reaching across his chest, cups it from underneath;*/}
                {!panic && (
                    <>
                        <Limb d="M-9 -47 L-18.4 -42 L-18 -49.5" w={5.6} fill={CAI_KHAKI} />
                        <Limb d="M9 -47 L9.8 -37.8 L-4.6 -41.8" w={5.6} fill={CAI_KHAKI} />
                        <Cabbage x={-10.6} y={-51.4} s={1.45} />
                        <circle cx={-16.6} cy={-49.6} r={2.5} {...F} fill={AV_SKIN} strokeWidth={1.1} />
                        <circle cx={-6.8} cy={-43.2} r={2.5} {...F} fill={AV_SKIN} strokeWidth={1.1} />
                    </>
                )}
                {panic && (
                    <>
                        <circle cx={-6.6} cy={-66.6} r={2.5} {...F} fill={AV_SKIN} strokeWidth={1.1} />
                        <circle cx={6.6} cy={-66.6} r={2.5} {...F} fill={AV_SKIN} strokeWidth={1.1} />
                    </>
                )}
            </g>
        </P>
    )
}