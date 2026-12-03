/** Fire Nation & friends — Zuko (topknot-free, Book Three), Uncle Iroh (seated, tea-shop green). Nature world only; house style. */
import type { ReactNode } from 'react'
import { AV_BOOT, AV_HAIR, AV_SKIN, AV_TRIM, AV_YELLOW } from './avatarPalette'
import { DOT, F, L, Limb, P, SHADE, type PlaceProps } from './core'

/** Fire Nation red: the coral accent pulled towards dark wood, so it reads as a deep red in both themes */
export const ZK_RED = 'color-mix(in srgb, var(--sc-accent) 74%, var(--sc-door))'
const ZK_RED_D = 'color-mix(in srgb, var(--sc-accent) 52%, var(--sc-door))'
const ZK_DARK = 'color-mix(in srgb, var(--sc-door) 78%, var(--sc-trunk))'
const ZK_SCAR = 'color-mix(in srgb, var(--sc-accent) 58%, var(--scene-fill))'
/** Iroh's Ba Sing Se tea-shop green: an olive, kept apart from Toph's brighter green */
const IR_GREEN = 'color-mix(in srgb, var(--sc-tree) 52%, var(--sc-sign))'
const IR_GREEN_D = 'color-mix(in srgb, var(--sc-tree) 66%, var(--sc-door))'
const IR_BROWN = 'color-mix(in srgb, var(--sc-trunk) 62%, var(--sc-line))'
const IR_BEARD = 'color-mix(in srgb, var(--sc-line) 36%, var(--sc-cloud))'
const IR_GREY = 'color-mix(in srgb, var(--sc-line) 20%, var(--sc-cloud))'

/**
 * Prince Zuko, facing front, ~74 tall: short black hair (no topknot), golden eyes, brows pulled low, and the scar over his LEFT
 * eye (our right, since he faces us). A deep-red tunic with gold collar and trim, a dark belt with a flame buckle, dark trousers
 * and boots. He stands in a firebending stance: the back hand (our right) is a fist guarded at his chest; the striking arm is our
 * LEFT one, drawn stretched out sideways (shoulder at −8.6, −52.6, fist at −32, −50). `armWrap` wraps that arm so a scene can
 * rotate it about the shoulder (e.g. rotate(−65 −8.6 −52.6) = guard, 0 = strike).
 */
const ZK_COAT = 'color-mix(in srgb, var(--sc-accent) 30%, color-mix(in srgb, var(--sc-door) 60%, black))'     // the dark brown robe
const ZK_PANTS = 'color-mix(in srgb, var(--sc-accent) 62%, color-mix(in srgb, var(--sc-door) 40%, black))'   // maroon trousers
const ZK_GOLD = 'color-mix(in srgb, var(--scene-glow) 52%, var(--sc-flame))'                               // the orange-gold of the trim and sash
const ZK_BOOT = 'color-mix(in srgb, var(--sc-door) 50%, black)'

export function Zuko({ armWrap, ...p }: PlaceProps & { armWrap?: (arm: ReactNode) => ReactNode }) {
    const boot = (sx: 1 | -1) => (
        <>
            <path d={`M${5.2 * sx - 3.6} -13 H${5.2 * sx + 3.6} L${5.2 * sx + 3.8} -3.6 H${5.2 * sx - 3.8} Z`} {...F} fill={ZK_BOOT} strokeWidth={1.1} />
            <ellipse cx={5.8 * sx} cy={-2.2} rx={5.2} ry={2.6} {...F} fill={ZK_BOOT} strokeWidth={1.1} />
            <path d={`M${5.2 * sx - 3.8} -13.4 H${5.2 * sx + 3.8} V-10.6 H${5.2 * sx - 3.8} Z`} {...F} fill={ZK_GOLD} strokeWidth={0.9} />
        </>
    )
    /** the striking arm: a short dark sleeve with a gold cuff, bare forearm and fist (rotated about the shoulder at −8.6, −52.6) */
    const arm = (
        <>
            <Limb d="M-8.6 -52.6 L-19 -51.4" w={6.4} fill={ZK_COAT} />
            <Limb d="M-17.4 -51.6 L-19.4 -51.4" w={6.8} fill={ZK_GOLD} />
            <Limb d="M-19 -51.4 L-27.4 -50.6" w={4.2} fill={AV_SKIN} />
            <circle cx={-30} cy={-50.2} r={2.5} {...F} fill={AV_SKIN} strokeWidth={1.1} />
        </>
    )
    return (
        <P {...p}>
            {/* the sword on his back (no strap): its scabbard runs behind him from low on his left to over his right shoulder, where the grip, guard and pommel show */}
            <Limb d="M-11 -28 L9.4 -62" w={4.4} fill={ZK_BOOT} />
            <Limb d="M9.4 -62 L13.6 -69.4" w={3.2} fill={ZK_COAT} />
            <path d="M7 -63.6 L12.4 -60.4" {...L} strokeWidth={2.6} />
            <path d="M7.2 -63.4 L12.2 -60.6" stroke={ZK_GOLD} strokeWidth={1.4} strokeLinecap="round" fill="none" />
            <circle cx={14.2} cy={-70.4} r={1.9} {...F} fill={ZK_GOLD} strokeWidth={0.9} />
            <path d="M-11.6 -27 L-9.4 -30" stroke={ZK_GOLD} strokeWidth={2.2} strokeLinecap="round" fill="none" />
            {/* maroon trousers, wide above and drawn in at the ankle, into tall dark boots with a gold cuff */}
            <Limb d="M-5 -28 L-5.4 -12" w={7.6} fill={ZK_PANTS} />
            <Limb d="M5 -28 L5.4 -12" w={7.6} fill={ZK_PANTS} />
            {boot(-1)}{boot(1)}
            {/* the dark brown robe: a long coat to the knee, open at the front over a maroon undershirt, with gold trim up the opening and round the collar, and a wide gold sash with a knot */}
            <path d="M-9.4 -54 Q0 -57.6 9.4 -54 L11 -41 L14.6 -22 Q0 -18.6 -14.6 -22 L-11 -41 Z" {...F} fill={ZK_COAT} />
            <path d="M3.4 -56 Q6.6 -55.6 9.4 -54 L11 -41 L14.6 -22 Q8 -20 4 -19.4 Z" {...SHADE} />
            <path d="M-6 -54.6 L0 -26 L6 -54.6 L2.6 -54 L0 -44 L-2.6 -54 Z" {...F} fill={ZK_PANTS} strokeWidth={0.8} />
            <path d="M-6.2 -54.6 L-1.6 -28 L-3.6 -27.4 L-8.4 -53.6 Z M6.2 -54.6 L1.6 -28 L3.6 -27.4 L8.4 -53.6 Z" {...F} fill={ZK_GOLD} strokeWidth={0.9} strokeLinejoin="round" />
            <path d="M-13.2 -34 Q0 -30.4 13.2 -34 L13 -27.6 Q0 -24 -13 -27.6 Z" {...F} fill={ZK_GOLD} strokeWidth={1.1} />
            <path d="M-2.4 -31.6 L-8.4 -24.4 M2.4 -31.6 L7 -23.6" {...L} strokeWidth={2.2} />
            <path d="M-3 -33 L3 -33 L2.4 -28.4 L-2.4 -28.4 Z" {...F} fill={ZK_GOLD} strokeWidth={0.9} />
            <path d="M-14.6 -22 Q0 -18.6 14.6 -22 L14.4 -20.4 Q0 -17 -14.4 -20.4 Z" fill={ZK_GOLD} stroke="none" />
            {/* the guarded back arm: elbow out, fist at the chest */}
            <Limb d="M8.8 -52.6 L16 -44.4" w={6.4} fill={ZK_COAT} />
            <Limb d="M14.8 -45.8 L16 -44.4" w={6.8} fill={ZK_GOLD} />
            <Limb d="M16 -44.4 L6.4 -40.4" w={4.2} fill={AV_SKIN} />
            <circle cx={4.6} cy={-40} r={2.5} {...F} fill={AV_SKIN} strokeWidth={1.1} />
            {/* the striking arm */}
            {armWrap ? armWrap(arm) : <g transform="rotate(-65 -8.6 -52.6)">{arm}</g>}
            {/* head: ears, face, short black hair, low brows, golden eyes, the scar over the left eye */}
            <ellipse cx={-8.8} cy={-62.6} rx={1.7} ry={2.5} {...F} fill={AV_SKIN} strokeWidth={1.1} />
            <ellipse cx={8.8} cy={-62.6} rx={1.7} ry={2.5} {...F} fill={AV_SKIN} strokeWidth={1.1} />
            <circle cx={0} cy={-62.6} r={8.8} {...F} fill={AV_SKIN} />
            <path d="M-9.2 -63 C-10.4 -73.8 10.4 -73.8 9.2 -63 C7.6 -66.6 3.4 -68.2 0 -66.4 C-3.4 -68.2 -7.6 -66.6 -9.2 -63 Z" {...F} fill={AV_HAIR} strokeWidth={1.2} />
            <path d="M-4.6 -69.4 L-3.2 -72.4 L-1.4 -69.6 L0.4 -72.8 L2 -69.6 L4 -72 L4.8 -69" {...L} strokeWidth={1} />
            <path d="M1.2 -67.4 Q5.6 -68 8 -63.6 Q8.8 -60 6 -57.4 Q4.6 -60.4 3.6 -62.6 Q1.8 -64.4 1.2 -67.4 Z" fill={ZK_SCAR} stroke="currentColor" strokeWidth={0.7} strokeLinejoin="round" />
            <ellipse cx={-3.3} cy={-62.8} rx={1.6} ry={1.35} fill={AV_YELLOW} stroke="currentColor" strokeWidth={0.7} />
            <ellipse cx={3.3} cy={-62.6} rx={1.5} ry={1.05} fill={AV_YELLOW} stroke="currentColor" strokeWidth={0.7} />
            <circle cx={-3.3} cy={-62.8} r={0.6} {...DOT} /><circle cx={3.3} cy={-62.6} r={0.6} {...DOT} />
            <path d="M-6 -66 L-1.6 -64.4 M6 -66.6 L1.6 -64.6" {...L} strokeWidth={1.2} />
            <path d="M-1.9 -58.2 Q0 -59.4 1.9 -58.2" {...L} strokeWidth={0.9} />
        </P>
    )
}

/**
 * Uncle Iroh, seated cross-legged and facing front (origin = the middle of the seat on the ground, ~58 tall): a round, calm man in an
 * olive tea-shop tunic with a darker sash, long grey hair swept back from a high bare forehead (no band), bushy brows, closed contented eyes, and a full grey beard rounding to a soft
 * point (the mouth above it, no moustache); olive robe with dark brown cross-over lapels and obi; the cup is brown wood with no handle. One hand rests on his knee; the other (our LEFT arm) holds a little cup out to the side, as if to catch whatever drifts
 * by — wrap it with `cupWrap` to move it about the shoulder (−11, −36); the cup's rim is at (−24.6, −38).
 */
export function Iroh({ cupWrap, cupFx, ...p }: PlaceProps & {
    cupWrap?: (arm: ReactNode) => ReactNode
    /** drawn inside the held cup's group (so it moves with the cup), in Iroh's own frame: the cup's mouth is centred at (−24.7, −40.4), about 7 wide */
    cupFx?: ReactNode
}) {
    const cup = (
        <>
            <Limb d="M-11 -35 L-19 -28.6 L-23.6 -33.4" w={6.4} fill={IR_GREEN} />
            <Limb d="M-18.4 -29.4 L-22.4 -32.6" w={6.4} fill={IR_BROWN} />
            <circle cx={-23.6} cy={-33.8} r={2.3} {...F} fill={AV_SKIN} strokeWidth={1.1} />
            <path d="M-28.4 -40.4 H-21 L-21.8 -34.6 Q-24.7 -32.8 -27.6 -34.6 Z" {...F} fill="color-mix(in srgb, var(--sc-trunk) 70%, var(--sc-sign))" strokeWidth={1.1} />
            <ellipse cx={-24.7} cy={-40.2} rx={3.3} ry={0.9} fill="color-mix(in srgb, var(--sc-trunk) 80%, var(--sc-line))" stroke="none" />
            <path d="M-28.4 -40.4 H-21" {...L} strokeWidth={1.4} />
            {cupFx}
        </>
    )
    return (
        <P {...p}>
            {/* crossed legs, the shins in front, soft shoes */}
            <path d="M-25 -3.6 C-26.4 -11 -15 -15 -6 -14 L6 -14 C15 -15 26.4 -11 25 -3.6 C16 2 -16 2 -25 -3.6 Z" {...F} fill={IR_GREEN_D} />
            <path d="M6 -14 C15 -15 26.4 -11 25 -3.6 C20 -1.4 12 -0.4 5.4 0 C9 -5 9 -9 6 -14 Z" {...SHADE} />
            <Limb d="M-19 -6.4 L5.6 -2.6" w={6.6} fill={IR_GREEN_D} />
            <Limb d="M19 -6.4 L-5.6 -3.2" w={6.6} fill={IR_GREEN_D} />
            <ellipse cx={-7} cy={-1.8} rx={4.2} ry={2} {...F} fill={ZK_DARK} strokeWidth={1.1} />
            <ellipse cx={7} cy={-1.8} rx={4.2} ry={2} {...F} fill={ZK_DARK} strokeWidth={1.1} />
            {/* the round olive tunic, a darker sash across the middle, a cream collar */}
            <path d="M-10 -42 Q0 -45.6 10 -42 L15.6 -14 Q0 -8.4 -15.6 -14 Z" {...F} fill={IR_GREEN} />
            <path d="M4 -44 Q7.6 -43.6 10 -42 L15.6 -14 Q10 -11.6 5 -10.6 Z" {...SHADE} />
            {/* the cross-over collar: two dark brown lapels from the shoulders meeting in a V on the chest (left over right), and a wide dark brown obi */}
            <path d="M-9 -42.4 L-1 -41 L6 -25 L2.6 -24.4 Z" {...F} fill={IR_BROWN} strokeWidth={1} strokeLinejoin="round" />
            <path d="M9 -42.4 L1 -41 L-6 -25 L-2.6 -24.4 Z" {...F} fill={IR_BROWN} strokeWidth={1} strokeLinejoin="round" />
            <path d="M-15.6 -26.4 Q0 -22.4 15.6 -26.4 L15.4 -17.6 Q0 -13.6 -15.4 -17.6 Z" {...F} fill={IR_BROWN} strokeWidth={1.1} />
            <path d="M-3.4 -24.6 H3.4 V-19.6 H-3.4 Z" {...F} fill={IR_GREEN_D} strokeWidth={0.8} />
            {/* the resting hand on his knee, then the cup arm */}
            <Limb d="M11 -36 L17.6 -26 L13.6 -17.6" w={6.4} fill={IR_GREEN} />
            <Limb d="M16.6 -27.6 L13.8 -19.6" w={6.4} fill={IR_BROWN} />
            <circle cx={13.2} cy={-16.4} r={2.3} {...F} fill={AV_SKIN} strokeWidth={1.1} />
            {cupWrap ? cupWrap(cup) : cup}
            {/* head: long grey hair swept back from a high forehead and falling past the ears (the crown bare), a plain topknot (no band), big brows, shut contented eyes,
                and a long grey goatee that narrows to a point (no moustache) */}
            {/* the hair behind the head: a thick fall on each side, */}
            <path d="M-6.4 -58.6 C-12.6 -57.6 -14.2 -49.6 -12.8 -43 C-12.2 -40.4 -10.8 -39.2 -9.6 -39.6 C-9.8 -42.4 -9.2 -46 -8 -49.6 Z" {...F} fill={IR_GREY} strokeWidth={1.1} />
            <path d="M6.4 -58.6 C12.6 -57.6 14.2 -49.6 12.8 -43 C12.2 -40.4 10.8 -39.2 9.6 -39.6 C9.8 -42.4 9.2 -46 8 -49.6 Z" {...F} fill={IR_GREY} strokeWidth={1.1} />
            <path d="M-11.6 -52 C-12.4 -48.4 -12 -45.4 -11 -42.6 M11.6 -52 C12.4 -48.4 12 -45.4 11 -42.6" {...L} strokeWidth={0.7} opacity={0.5} />
            <ellipse cx={-9.4} cy={-50} rx={1.8} ry={2.6} {...F} fill={AV_SKIN} strokeWidth={1.1} />
            <ellipse cx={9.4} cy={-50} rx={1.8} ry={2.6} {...F} fill={AV_SKIN} strokeWidth={1.1} />
            <circle cx={0} cy={-50.4} r={9.6} {...F} fill={AV_SKIN} />
            <path d="M-6.6 -53.6 L-1.8 -52.8 M6.6 -53.6 L1.8 -52.8" {...L} strokeWidth={2} />
            <path d="M-5.6 -50.6 Q-3.6 -48.6 -1.6 -50.6 M5.6 -50.6 Q3.6 -48.6 1.6 -50.6" {...L} strokeWidth={1} />
            {/* the beard, as in the show: grey sideburns run down the jaw into a full beard that rounds off to a soft point below the chin. The lip is bare and the mouth sits ABOVE the beard, on the face (no moustache) */}
            <path d="M-9.6 -50 C-10.8 -44 -7.2 -41.8 -4.8 -41.6 L4.8 -41.6 C7.2 -41.8 10.8 -44 9.6 -50 C11.6 -41.6 8.2 -35 0 -31.4 C-8.2 -35 -11.6 -41.6 -9.6 -50 Z" {...F} fill={IR_BEARD} strokeWidth={1.1} strokeLinejoin="round" />
            <path d="M-6.4 -41 C-6.8 -38 -5 -35.4 -3 -34 M6.4 -41 C6.8 -38 5 -35.4 3 -34 M0 -40.6 V-33.6 M-3 -40.4 C-2.4 -37.6 -1.4 -35.6 -0.6 -34.4 M3 -40.4 C2.4 -37.6 1.4 -35.6 0.6 -34.4" {...L} strokeWidth={0.6} opacity={0.55} />
            <path d="M-3.4 -44.6 Q0 -42.2 3.4 -44.6 Q0 -43.6 -3.4 -44.6 Z" {...F} fill="var(--sc-snow)" strokeWidth={0.9} strokeLinejoin="round" />
        </P>
    )
}