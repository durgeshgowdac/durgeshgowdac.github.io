/**
 * POP-CULTURE CARD MARKS — the small, single-object props behind the About cards (Nature: Pokémon + Avatar; Space: Harry Potter,
 * Star Wars + Gravity Falls). Each is drawn at the card marks' own line weight (~1.3 px in an 80 × 72 box), so none of them is a
 * scaled-up scene part with a fattened outline. Shapes follow reference images where there is one: the round White Lotus tile, Ash's
 * trucker cap with the green league mark, the green pack with its orange stripe, Pikachu's notched bolt, the crossed dao, the black-on-cream
 * 9¾ roundel, the Sorting Hat's face, the folded Gryffindor scarf and the green UV "reveal" of the Bill Cipher emblem.
 *
 * Placement follows the library: grounded things (cap, pack, tail, hat, map, sign) have their base at the origin and grow into −y;
 * floating things (tile, ball, glasses, mask, the two crossed pairs, wand and scarf) are centred on it. All take the usual x, y, s, r, flip, o.
 * The two crossed pairs (DualDao, CrossedSabers) share one layout: hilts at the bottom corners, blades crossing at ±35°.
 *
 * Franchise colours are named constants below, the way ash.tsx names the ball red; outlines, paper and shade come from the theme tokens.
 */
import { useId } from 'react'
import { F, GLOW, L, P, type PlaceProps } from './core'
import { BALL_RED } from './ash'
import { PACK } from './snorlax'
import { Saber } from './starwars'
import { TRACED as T } from './popMarksTraced'

/* ───── palette ───── */
const PAPER = '#fbfaf4'
const CREAM = '#f7edc2'
const BLACK = '#17110f'
const BRASS = '#d9a93a'
const MASTER = '#6322a9'          // the Master Ball's purple …
const MASTER_PINK = '#c4309f'     // … and the two pink bumps on its shoulders
const MOUSE = '#ffcd26'           // Pikachu's yellow and the brown of his tail root
const MOUSE_BR = '#8f4a2b'
const LEAGUE_GREEN = '#3fa356'    // the green mark on Ash's cap
const PACK_ORANGE = '#ec9a2d'
const TILE_BROWN = '#6b3a22'
const TILE_CREAM = '#f3d57c'
const TILE_ORANGE = '#e8955a'
const MASK_BODY = '#3b6aa8'       // the Blue Spirit, traced in five blues
const MASK_SHADOW = '#2d527f'
const MASK_MID = '#6f9bc9'
const MASK_LIGHT = '#a9c8e3'
const MASK_PALE = '#eef4f8'
const MASK_HOLE = '#0b1520'
const STEEL = '#cfd6dc'
const STEEL_DK = '#8e99a3'
const GRIP = '#6a1f2a'            // the dao's wrapped grip
const HAT = '#664b35'             // the Sorting Hat's leather, sampled from the film still: warm browns, dark recesses, a darker brim
const HAT_SHADE = '#4a3826'
const HAT_FACE = '#26190f'
const HAT_LT = '#8c6a4c'
const SNITCH_GOLD = '#e0a93a'
const SNITCH_GROOVE = '#8d5f1b'
const SNITCH_SHINE = '#f6d77a'
const COVER = '#221d48'           // the book the blacklight is reading
const SCARLET = '#a8232b'
const GRYFF_GOLD = '#e8b93a'
const PARCHMENT = '#ead9a6'
const PARCHMENT_DK = '#c9b27a'
const FOOT_INK = '#2b241e'
const UV = '#a77bff'
const UV_GREEN = '#58e24a'        // what a blacklight turns hidden ink into (as in the Bill Cipher reference)
const UV_LIGHT = '#e6d8ff'

const ink = (w = 1.3) => ({ ...L, strokeWidth: w })
const solid = (fill: string, w = 1.3) => ({ ...F, fill, strokeWidth: w })

/* ═══════════════ NATURE · Pokémon ═══════════════ */

/** Ash's cap, traced from a photo of it: the white-fronted trucker cap with its red mesh back and wavy red peak, seen from the front-left, and the
 *  green league mark (drawn a little smaller than in the photo). Base (the peak's lowest point) at the origin, 60 wide × 46 tall. */
export function AshCap(p: PlaceProps) {
    const [lx, ly] = T.cap.logo
    return (
        <P {...p}>
            <path d={T.cap.sil} fill={PAPER} fillRule="evenodd" />
            <path d={T.cap.red} fill={BALL_RED} fillRule="evenodd" />
            <path d={T.cap.sil} {...ink(1.3)} />
            <path d={T.cap.red} {...ink(1.3)} />
            <g transform={`translate(${lx} ${ly}) scale(0.78) translate(${-lx} ${-ly})`}>
                <path d={T.cap.green} fill={LEAGUE_GREEN} stroke="currentColor" strokeWidth={0.8} strokeLinejoin="round" fillRule="evenodd" />
            </g>
        </P>
    )
}

/** Pikachu's tail: the flat yellow bolt with its wide slanted blade, two zig-zag steps and the brown root with a notched "fur" edge,
 *  traced from the sticker reference. Base (the root's tip) at the origin, tip up and to the left; ~37 wide × 60 tall. */
export function PikaTail(p: PlaceProps) {
    // the reference's outline in its own pixel space (630 px square), scaled down and re-centred
    const K = 0.108
    const w = (n: number) => n / K
    return (
        <P {...p}>
            <g transform={`scale(${K}) translate(-315 -573)`}>
                {/* yellow bolt */}
                <path d="M350 55 L474 198 L312 290 L379 356 L306 426 L276 462 L215 412 L272 352 L155 268 Z" {...solid(MOUSE, w(1.3))} />
                {/* brown root, with the fur notches along the join */}
                <path d="M306 426 L352 466 L300 520 L330 573 L255 520 L278 462 L289 440 L292 452 L298 436 L301 446 Z" {...solid(MOUSE_BR, w(1.3))} />
            </g>
        </P>
    )
}

/** Ash's pack: a rounded green rucksack with the orange band across the lower body and the small cream label above it.
 *  Base at the origin, ~34 wide × 46 tall. */
export function AshPackMark(p: PlaceProps) {
    return (
        <P {...p}>
            {/* top handle */}
            <path d="M-5 -40 C-5 -47 5 -47 5 -40" {...ink(1.3)} />
            {/* body */}
            <path d="M-17 0 V-24 C-17 -35 -9 -41 0 -41 C9 -41 17 -35 17 -24 V0 Z" {...solid(PACK)} />
            <path d="M-17 0 V-24 C-17 -35 -9 -41 -3 -41 L-6 -1 Z" fill="var(--sc-shade)" stroke="none" />
            {/* the orange band, clipped to the pack's straight sides */}
            <path d="M-17 -18.6 H17 V-10.4 H-17 Z" fill={PACK_ORANGE} stroke="currentColor" strokeWidth={1.2} strokeLinejoin="round" />
            {/* the cream label */}
            <rect x={-5.4} y={-32} width={10.8} height={5.4} rx={1.2} {...solid(CREAM, 1)} />
            {/* redraw the outline over the band */}
            <path d="M-17 0 V-24 C-17 -35 -9 -41 0 -41 C9 -41 17 -35 17 -24 V0 Z" {...ink(1.3)} />
        </P>
    )
}

/** The Master Ball — a purple top with the white M and the two pink bumps, a dark belt and a button. Centred, r ≈ 21. */
export function MasterBall(p: PlaceProps) {
    const r = 21
    return (
        <P {...p}>
            <circle r={r} {...solid(PAPER)} />
            <path d={`M${r * 0.38} ${r * 0.92} A${r} ${r} 0 0 0 ${r * 0.96} ${r * 0.3} L${r * 0.62} ${r * 0.3} Q${r * 0.56} ${r * 0.74} ${r * 0.38} ${r * 0.92} Z`} fill="var(--sc-shade)" stroke="none" />
            <path d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0 Z`} {...solid(MASTER)} />
            {/* the two pink bumps on the shoulders */}
            <ellipse cx={-12.6} cy={-8.4} rx={3.8} ry={6.6} transform="rotate(32 -12.6 -8.4)" {...solid(MASTER_PINK, 1)} />
            <ellipse cx={12.6} cy={-8.4} rx={3.8} ry={6.6} transform="rotate(-32 12.6 -8.4)" {...solid(MASTER_PINK, 1)} />
            {/* the M */}
            <path d="M-5.2 -3.6 V-13.4 L0 -7.6 L5.2 -13.4 V-3.6" stroke={PAPER} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            {/* shine */}
            <path d="M-15.6 -9 A17 17 0 0 1 -7.4 -16.4" stroke="#fff" strokeWidth={1.3} strokeLinecap="round" fill="none" opacity={0.55} />
            {/* belt and button */}
            <path d={`M${-r} 0 H${r}`} {...ink(1.9)} />
            <circle r={6.2} {...solid(PAPER, 1.4)} />
            <circle r={2.7} {...ink(1)} opacity={0.55} />
        </P>
    )
}

/* ═══════════════ NATURE · Avatar ═══════════════ */

/** The White Lotus Pai Sho tile as the show draws it: a round dark-brown tile, a pale gold ring, eight orange notched petals round a hub of
 *  small beads (eight round one in the middle). Centred, r ≈ 22. */
export function LotusTile(p: PlaceProps) {
    const petal = (i: number) => (
        <path
            key={i}
            transform={`rotate(${i * 45}) scale(0.84 1)`}
            d="M-2.8 -8.6 C-6.6 -10.2 -7.8 -14.6 -5.4 -16.8 C-4 -18 -2.2 -17.4 -1.6 -15.8 L0 -14.6 L1.6 -15.8 C2.2 -17.4 4 -18 5.4 -16.8 C7.8 -14.6 6.6 -10.2 2.8 -8.6 Z"
            {...solid(TILE_ORANGE, 1)}
        />
    )
    return (
        <P {...p}>
            <circle r={22} {...solid(TILE_BROWN, 1.4)} />
            <circle r={18.8} {...solid(TILE_CREAM, 1.1)} />
            {Array.from({ length: 8 }, (_, i) => petal(i))}
            {/* hub: a ring of beads round one in the centre */}
            <circle r={7} {...solid(TILE_CREAM, 1)} />
            {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={Math.sin((i * Math.PI) / 4) * 4.3} cy={-Math.cos((i * Math.PI) / 4) * 4.3} r={1.45} {...solid(TILE_ORANGE, 0.7)} />)}
            <circle r={1.7} {...solid(TILE_ORANGE, 0.7)} />
        </P>
    )
}

/** The wide curved dao of Zuko's pair — a broadsword whose blade swells toward a clipped point, with a gold collar, a wrapped maroon grip and
 *  a gold pommel cap. Pivot (the pommel's end) at the origin, blade up (−y), 58 long. */
function Dao() {
    return (
        <g>
            {/* blade: straight-ish back, belly swelling toward a clipped point */}
            <path d="M-2.6 -20 C-3.2 -30 -4.2 -40 -4.8 -47.6 L4.2 -58 C6.4 -52 6.6 -45 5.8 -39 C5 -32 3.6 -25 2.8 -20 Z" {...solid(STEEL, 1.2)} />
            <path d="M-2.6 -20 C-3.2 -30 -4.2 -40 -4.8 -47.6 L-1.6 -45 C-1.2 -36 -0.4 -27 0.2 -20 Z" fill="var(--sc-shade)" stroke="none" />
            <path d="M0 -22 C0.4 -32 1.2 -42 2.4 -52" {...ink(0.8)} stroke={STEEL_DK} />
            {/* gold collar, grip, gold pommel */}
            <ellipse cx={0} cy={-19} rx={5} ry={2} {...solid(BRASS, 1.1)} />
            <path d="M-2.6 -17.4 H2.6 V-4.6 H-2.6 Z" {...solid(GRIP, 1.1)} />
            <path d="M-2.6 -14 L2.6 -12.4 M-2.6 -10.2 L2.6 -8.6 M-2.6 -6.4 L2.6 -4.8" {...ink(0.7)} opacity={0.6} />
            <path d="M-3 -4.6 H3 V-0.6 Q0 1 -3 -0.6 Z" {...solid(BRASS, 1.1)} />
        </g>
    )
}

/** Zuko's dual dao, crossed (pivots at the bottom corners, ±35°) with a flame floating above the tips, a clear gap between — the same layout
 *  as the crossed lightsabers, so the two marks can sit side by side. The right-hand sword is the left one mirrored, so the pair is symmetrical, and the left-hand hilt is in front. Centred on the crossing; the flame reaches
 *  ~38 above it and the pommels ~22 below. */
export function DualDao(p: PlaceProps) {
    return (
        <P {...p}>
            <g transform="scale(0.8)">
                <g transform="translate(17 26) rotate(-35) scale(-1 1)"><Dao /></g>
                <g transform="translate(-17 26) rotate(35)"><Dao /></g>
            </g>
            {/* the fire, above the crossed swords */}
            <g transform="translate(0 -27) scale(1.2)">
                <path d="M0 -9.4 C1.2 -6.4 4.4 -4.4 4.4 -0.4 C4.4 2.6 2.4 4.6 0 4.6 C-2.4 4.6 -4.4 2.6 -4.4 -0.4 C-4.4 -2.8 -3 -3.8 -2.2 -5.6 C-1.4 -4.2 -0.8 -4.6 -0.6 -6.4 C-0.4 -7.8 -0.4 -8.6 0 -9.4 Z" {...solid('var(--scene-warm)', 1.1)} />
                <path d="M0 -2.4 C1.4 -1.2 2 0 2 1.2 C2 2.4 1.2 3.2 0 3.2 C-1.2 3.2 -2 2.4 -2 1.2 C-2 0 -0.8 -1 0 -2.4 Z" {...GLOW} />
            </g>
        </P>
    )
}

/** The Blue Spirit, traced from a still: a navy mask with a glossy dome, pale brow, eye-rims, nose, cheeks and ear-fins, a jagged crest, two white
 *  tusks and rows of square teeth. Centred, ~38 wide × 54 tall. */
export function BlueSpiritMask(p: PlaceProps) {
    return (
        <P {...p}>
            <path d={T.mask.sil} fill={MASK_BODY} fillRule="evenodd" />
            <path d={T.mask.shadow} fill={MASK_SHADOW} fillRule="evenodd" />
            <path d={T.mask.mid} fill={MASK_MID} fillRule="evenodd" />
            <path d={T.mask.light} fill={MASK_LIGHT} fillRule="evenodd" />
            <path d={T.mask.pale} fill={MASK_PALE} fillRule="evenodd" />
            <path d={T.mask.holes} fill={MASK_HOLE} fillRule="evenodd" />
            <path d={T.mask.sil} {...ink(1.2)} />
        </P>
    )
}

/* ═══════════════ SPACE · Harry Potter ═══════════════ */

/** The Platform 9¾ roundel — just the sign: a cream disc with a thick black rim and the black serif numerals, traced from the reference.
 *  Centred, r ≈ 24.5. */
export function Platform93(p: PlaceProps) {
    return (
        <P {...p}>
            <circle r={22} fill={CREAM} />
            <circle r={23.2} fill="none" stroke={BLACK} strokeWidth={2.6} />
            <path d={T.platform} fill={BLACK} fillRule="evenodd" />
        </P>
    )
}

/** Harry's round glasses (two lenses and a bridge, no arms) with the lightning-bolt scar floating above them. Centred, ~46 wide × 42 tall. */
export function HarryGlasses(p: PlaceProps) {
    return (
        <P {...p}>
            {/* the scar */}
            <path d="M2.6 -24 L-5.2 -13 L-0.8 -13 L-5.4 -3.4 L5.6 -15.2 L1.2 -15.2 L6 -24 Z" {...solid(BALL_RED, 1.1)} />
            {/* two round lenses and the bridge */}
            <circle cx={-12.6} cy={10} r={10.2} fill="var(--sc-glass)" fillOpacity={0.32} stroke="currentColor" strokeWidth={2} />
            <circle cx={12.6} cy={10} r={10.2} fill="var(--sc-glass)" fillOpacity={0.32} stroke="currentColor" strokeWidth={2} />
            <path d="M-2.4 8 Q0 5.6 2.4 8" {...ink(1.8)} />
            <path d="M-18.4 5.8 Q-16 3.4 -12.6 3.2 M6.8 5.8 Q9.2 3.4 12.6 3.2" stroke="#fff" strokeWidth={1.3} strokeLinecap="round" fill="none" opacity={0.65} />
        </P>
    )
}

/** The Sorting Hat, traced from a photo of the prop — a creased cone with its tip curled over and a ragged brim — with the face taken from a close-up of the
 *  film hat: it has no drawn eyes or mouth, just what the leather does. A heavy fold ridge, a dark recessed band under it for the eyes, a bulging cheek fold,
 *  then a wide, downturned dark mouth recess, in three tone layers (shadow, dark, light). The colours are sampled from the film still, and two soft gradients
 *  light it as the film does: a warm glow from the upper left, and the brim falling into shadow. Base at the origin, ~56 wide × 52 tall. */
export function SortingHat(p: PlaceProps) {
    const id = useId().replace(/:/g, '')
    return (
        <P {...p}>
            <defs>
                <linearGradient id={`${id}v`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#1c120a" stopOpacity="0" />
                    <stop offset="0.66" stopColor="#1c120a" stopOpacity="0" />
                    <stop offset="0.82" stopColor="#1c120a" stopOpacity="0.34" />
                    <stop offset="1" stopColor="#1c120a" stopOpacity="0.5" />
                </linearGradient>
                <linearGradient id={`${id}h`} x1="0" y1="0.2" x2="1" y2="0.6">
                    <stop offset="0" stopColor="#ffd9b0" stopOpacity="0.16" />
                    <stop offset="0.55" stopColor="#ffd9b0" stopOpacity="0" />
                </linearGradient>
            </defs>
            <path d={T.hat.sil} fill={HAT} fillRule="evenodd" />
            <path d={T.hat.shadow} fill={HAT_SHADE} fillRule="evenodd" />
            <path d={T.hat.dark} fill={HAT_FACE} fillRule="evenodd" />
            <path d={T.hat.light} fill={HAT_LT} fillRule="evenodd" />
            <path d={T.hat.sil} fill={`url(#${id}h)`} fillRule="evenodd" />
            <path d={T.hat.sil} fill={`url(#${id}v)`} fillRule="evenodd" />
            <path d={T.hat.sil} {...ink(1.3)} />
        </P>
    )
}

/** A Gryffindor scarf folded like the reference — a level band that turns over at the top right and hangs down to a fringed end, traced from the
 *  picture, scarlet with its gold stripes showing through — with the wand laid across the front of it. The scarf is a little smaller and sits low and
 *  to the left, so the wand runs on past it and its sparking tip stands clear. Centred, ~56 wide × 70 tall. */
export function WandScarf(p: PlaceProps) {
    return (
        <P {...p}>
            <g transform="translate(-2 3) scale(0.9)">
                {/* the scarf: gold underneath, scarlet on top, so every window in the red is a gold stripe */}
                <path d={T.scarf.sil} fill={GRYFF_GOLD} fillRule="evenodd" />
                <path d={T.scarf.red} fill={SCARLET} fillRule="evenodd" />
                <path d={T.scarf.sil} {...ink(1.4)} />
                <path d={T.scarf.red} {...ink(1.1)} />
            </g>
            {/* the wand, on top: a tapering shaft and a darker, thicker handle with grip rings; it passes the scarf and ends in clear air */}
            <g transform="translate(-20 26) rotate(39.4)">
                <path d="M-1.6 0 L-0.6 -72 L0.6 -72 L1.6 0 Z" {...solid('#b88552', 1.1)} />
                <path d="M-2.4 0 Q-2.8 -8 -2 -15 L2 -15 Q2.8 -8 2.4 0 Z" {...solid('#5c3b22', 1.1)} />
                <path d="M-2.3 -4 H2.3 M-2.2 -8 H2.2 M-2.1 -12 H2.1" {...ink(0.7)} stroke="#b88552" opacity={0.85} />
            </g>
            {/* sparks at the tip */}
            <g transform="translate(28.6 -34.4)">
                <path d="M0 -5.1 l1.5 3.6 3.6 1.5 -3.6 1.5 -1.5 3.6 -1.5 -3.6 -3.6 -1.5 3.6 -1.5 Z" {...GLOW} />
            </g>
            <circle cx={34} cy={-38.6} r={1.2} {...GLOW} />
            <circle cx={22.4} cy={-39.4} r={0.9} {...GLOW} />
        </P>
    )
}

/** The Marauder's Map, folded in three: a sheet of aged parchment with its two fold lines, a few ink corridors, and a short trail of footprints
 *  walking across it. Base at the origin, ~54 wide × 40 tall, tilted a few degrees. */
export function MarauderMap(p: PlaceProps) {
    const W = 17.4, H = 38
    const x0 = -W * 1.5
    // one footprint: a sole and a heel, pointing up (−y) before it is turned
    const foot = (x: number, y: number, r: number, k: number) => (
        <g key={k} transform={`translate(${x} ${y}) rotate(${r})`}>
            <ellipse cx={0} cy={-2.1} rx={1.8} ry={2.5} fill={FOOT_INK} />
            <ellipse cx={0} cy={2.5} rx={1.2} ry={1.25} fill={FOOT_INK} />
        </g>
    )
    // five steps along a diagonal, each foot nudged to alternate sides of the line, turned to point the way it walks
    const trail: [number, number][] = [[-17, -8], [-10, -12.6], [-3, -17.2], [4, -21.8], [11, -26.4]]
    return (
        <P {...p}>
            <g transform="rotate(-4)">
                {/* the three panels, the middle one folded a touch lower */}
                <path d={`M${x0} 0 V${-H} H${x0 + W} V0 Z`} {...solid(PARCHMENT, 1.3)} />
                <path d={`M${x0 + W} -1 V${-H + 1} H${x0 + 2 * W} V-1 Z`} {...solid(PARCHMENT, 1.3)} />
                <path d={`M${x0 + 2 * W} 0 V${-H} H${x0 + 3 * W} V0 Z`} {...solid(PARCHMENT, 1.3)} />
                <path d={`M${x0 + W} -1 V${-H + 1} H${x0 + 2 * W} V-1 Z`} fill={PARCHMENT_DK} stroke="none" opacity={0.35} />
                <path d={`M${x0 + W} 0 V${-H}  M${x0 + 2 * W} 0 V${-H}`} {...ink(1)} stroke={PARCHMENT_DK} />
                {/* a few ink corridors */}
                <path d="M-22 -30 H-12 V-24 M-22 -22 H-16 M-4 -33 V-26 H6 M12 -33 H22 M16 -12 H24 V-5 M-24 -8 H-14" fill="none" stroke={FOOT_INK} strokeWidth={0.9} strokeLinecap="round" strokeLinejoin="round" opacity={0.5} />
                {/* footprints, left and right alternating along a diagonal */}
                {trail.map(([x, y], i) => foot(x + (i % 2 ? 1.3 : -1.3), y + (i % 2 ? 1.6 : -1.6), 56, i))}
            </g>
        </P>
    )
}

/** The Golden Snitch, after the reference: a gold sphere engraved with a pair of big arcs, fans of short lines and a row of ticks across the top, and two
 *  long white wings with ribbed feathers sweeping up and out. The wing outline is traced from the picture (one wing, mirrored); the ribs and engraving
 *  are drawn to match it. Centred on the ball, ~67 wide × 35 tall. */
export function GoldenSnitch(p: PlaceProps) {
    const clip = useId().replace(/:/g, '')
    const r = T.snitch.r
    // the ribs run across the wing, at right angles to its sweep from root to tip
    const ribs = Array.from({ length: 10 }, (_, k) => {
        const s0 = 2 + k * 2.6
        const cx = 9 + s0 * 0.84, cy = -6.5 - s0 * 0.54
        return `M${(cx - 9 * 0.54).toFixed(1)} ${(cy - 9 * 0.84).toFixed(1)} L${(cx + 9 * 0.54).toFixed(1)} ${(cy + 9 * 0.84).toFixed(1)}`
    }).join(' ')
    const wing = (
        <g>
            <path d={T.snitch.wing} fill={PAPER} fillRule="evenodd" />
            <path d={ribs} clipPath={`url(#${clip})`} {...ink(0.7)} opacity={0.55} />
            <path d={T.snitch.wing} {...ink(1.3)} />
        </g>
    )
    const half = (
        <g>
            {/* the big arc and its inner arc, then a fan of short lines below them */}
            <path d="M-10.2 -2.6 C-10.6 3.6 -6.6 8.2 -1.4 9.4 M-8 -3.2 C-8.2 1.4 -5.4 5.2 -1.8 6.2" fill="none" stroke={SNITCH_GROOVE} strokeWidth={0.9} strokeLinecap="round" />
            <path d="M-9.4 3.6 L-6.8 5.8 M-8.2 6.4 L-5.6 7.8 M-6.2 8.4 L-4.2 9.2" fill="none" stroke={SNITCH_GROOVE} strokeWidth={0.7} strokeLinecap="round" />
            <path d="M-4.6 -10 Q-5.2 -8 -4.2 -5.8 M-1.7 -10.9 Q-2 -8.6 -1.5 -6.4" fill="none" stroke={SNITCH_GROOVE} strokeWidth={0.8} strokeLinecap="round" />
        </g>
    )
    return (
        <P {...p}>
            <defs><clipPath id={clip}><path d={T.snitch.wing} /></clipPath></defs>
            {wing}
            <g transform="scale(-1 1)">{wing}</g>
            {/* the ball */}
            <circle r={r} {...solid(SNITCH_GOLD, 1.3)} />
            <path d={`M${r * 0.4} ${r * 0.9} A${r} ${r} 0 0 0 ${r * 0.95} ${r * 0.3} L${r * 0.62} ${r * 0.3} Q${r * 0.56} ${r * 0.74} ${r * 0.4} ${r * 0.9} Z`} fill="var(--sc-shade)" stroke="none" />
            {half}
            <g transform="scale(-1 1)">{half}</g>
            <path d="M-1.2 10.2 L-0.9 7.8 M1.2 10.2 L0.9 7.8 M0 10.6 V8.2" fill="none" stroke={SNITCH_GROOVE} strokeWidth={0.7} strokeLinecap="round" />
            <path d="M-8.2 -5.6 Q-6.6 -9.2 -2.8 -10" stroke={SNITCH_SHINE} strokeWidth={1.4} strokeLinecap="round" fill="none" opacity={0.85} />
            <circle r={r} {...ink(1.3)} />
        </P>
    )
}

/* ═══════════════ SPACE · Star Wars ═══════════════ */

/** Two lightsabers crossed — the library's own sabers, red with its hilt at the left and blue at the right — in exactly the layout of the crossed
 *  dao (same pivots, ±35° and scale), so the marks match. Centred on the crossing. */
export function CrossedSabers(p: PlaceProps) {
    const S = 1.2
    // the saber's hilt ends at y = +4, so that point is its pivot
    const saber = (x: number, rot: number, tone: string) => (
        <g transform={`translate(${x} 26) rotate(${rot}) scale(${S}) translate(0 -4)`}>
            <Saber tone={tone} len={38} />
        </g>
    )
    return (
        <P {...p}>
            <g transform="scale(0.8)">
                {saber(17, -35, 'var(--sc-glass)')}
                {saber(-17, 35, BALL_RED)}
            </g>
        </P>
    )
}

/* ═══════════════ SPACE · Gravity Falls ═══════════════ */

/** A blacklight (Dipper's UV flashlight) over the cover of a book. It switches on and off: lit, a violet beam sweeps the cover and the hidden ink
 *  glows green — the Bill Cipher emblem (a triangle with an eye and a bow tie in a ring), as in the reference, with the title "THE BOOK OF / BILL"
 *  under it; off, it is just a plain dark book. The beam, the lens glow and the hidden ink share the `uv-on` class (styles/about.css), whose lit state is
 *  the plain style, so reduced motion leaves it lit. No spine is drawn, so the cover is a plain rectangle and everything on it is centred.
 *  Base (the book's lower edge) at the origin, ~66 wide × 64 tall. */
export function Blacklight(p: PlaceProps) {
    const MONO = 'var(--font-mono), ui-monospace, Menlo, Consolas, monospace'
    return (
        <P {...p}>
            {/* the book: the page block peeking out at the right and bottom, then the cover and a thin border */}
            <rect x={-11.6} y={-51.6} width={44} height={52} rx={2.5} {...solid(CREAM, 1.2)} />
            <path d="M31.4 -47 V-3 M30.2 -47 V-3 M-9 -0.4 H29 M-9 -1.4 H29" {...ink(0.5)} opacity={0.5} />
            <rect x={-14} y={-54} width={44} height={52} rx={2.5} {...solid(COVER, 1.3)} />
            <rect x={-10} y={-50} width={36} height={44} rx={1.5} {...ink(0.6)} opacity={0.35} />
            {/* the beam */}
            <g className="uv-on">
                <path d="M-24 -46 L30 -38 L8 -5 Z" fill={UV} opacity={0.28} />
                <path d="M-24 -46 L30 -38 M-24 -46 L8 -5" {...ink(0.9)} stroke={UV} opacity={0.75} />
            </g>
            {/* the hidden ink, glowing green: the emblem on the middle of the cover, the title under it */}
            <g className="uv-on">
                <g transform="translate(8 -36.2) scale(0.72)">
                    <ellipse rx={15} ry={17.4} fill="none" stroke={UV_GREEN} strokeWidth={5} opacity={0.18} />
                    <ellipse rx={15} ry={17.4} fill="none" stroke={UV_GREEN} strokeWidth={1.7} />
                    <path d="M0 -13.6 L11.4 8.6 H-11.4 Z" fill={UV_GREEN} stroke={UV_GREEN} strokeWidth={1.6} strokeLinejoin="round" />
                    <ellipse cx={0} cy={-1.8} rx={6} ry={5.6} fill={COVER} />
                    <ellipse cx={0} cy={-1.8} rx={1.5} ry={4.2} fill={UV_GREEN} />
                    <path d="M-4.4 3.2 L0 5.4 L4.4 3.2 V8.4 L0 6.4 L-4.4 8.4 Z" fill={COVER} />
                </g>
                <text x={8} y={-16.2} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={3.2} textLength={27} lengthAdjust="spacingAndGlyphs" fill={UV_GREEN}>THE BOOK OF</text>
                <text x={8} y={-8.4} textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize={5.8} textLength={19} lengthAdjust="spacingAndGlyphs" fill={UV_GREEN}>BILL</text>
            </g>
            {/* the flashlight: body, grip bands, a glow at the lens while it is on */}
            <g transform="translate(-24 -46) rotate(-58)">
                <rect x={-3.6} y={-17} width={7.2} height={15} rx={2} {...solid('var(--sc-door)', 1.2)} />
                <path d="M-3.6 -12.4 H3.6 M-3.6 -9.6 H3.6" {...ink(0.8)} stroke="var(--sc-line)" opacity={0.8} />
                <rect x={-5} y={-4.2} width={10} height={4.6} rx={1.6} {...solid('var(--sc-panel)', 1.2)} />
                <g className="uv-on"><ellipse cx={0} cy={0.6} rx={7} ry={3.4} fill={UV} opacity={0.4} /></g>
                <ellipse cx={0} cy={0.6} rx={4} ry={1.4} fill={UV_LIGHT} stroke="currentColor" strokeWidth={1} />
            </g>
        </P>
    )
}
