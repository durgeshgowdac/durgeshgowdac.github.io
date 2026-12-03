/** Aang's air-nomad clothes, drawn from the show's description: a loose, long-sleeved YELLOW tunic with a mandarin (stand-up) collar; an ORANGE shawl draped over the shoulders (it sits OVER the
 *  sleeves, open in a V at the chest) and belted at the waist with a maroon-orange sash; brown trousers gathered at the ankle; tall red-orange boots. Shared by the standing, the meditating and the
 *  Avatar State figures, which all use the same torso (shoulders at y = −37, sash at −22 … −17) — `dy` moves the torso for a figure that sits lower.
 *  Draw order: tunic, sleeves, shawl (with collar and sash), hands. */
import { AV_ORANGE, AV_YELLOW } from './avatarPalette'
import { F, L, Limb, SHADE } from './core'

export const AV_SASH = 'color-mix(in srgb, var(--sc-accent) 66%, color-mix(in srgb, var(--scene-warm) 50%, var(--sc-trunk)))'
export const AV_PANTS = 'color-mix(in srgb, var(--sc-trunk) 62%, var(--sc-sign))'
export const AV_RED_BOOT = 'color-mix(in srgb, var(--sc-accent) 58%, var(--scene-warm))'

/** the yellow tunic body */
export function AangTunic({ dy = 0 }: { dy?: number }) {
    return (
        <g transform={dy ? `translate(0 ${dy})` : undefined}>
            <path d="M-7.4 -37 Q0 -40.4 7.4 -37 L9 -17.4 Q0 -14 -9 -17.4 Z" {...F} fill={AV_YELLOW} />
            <path d="M3.2 -38.6 Q5.6 -38.2 7.4 -37 L9 -17.4 Q5 -16 3.6 -16 Z" {...SHADE} />
        </g>
    )
}
/** the shawl over the shoulders and chest (two panels meeting in a V), the sash that belts it, and the yellow mandarin collar on top */
export function AangShawl({ dy = 0, sx = 1 }: { dy?: number; sx?: number }) {
    return (
        <g transform={`translate(0 ${dy}) scale(${sx} 1)`}>
            <path d="M-3.6 -38 C-8.6 -38 -12 -35.8 -11.8 -32 C-11.6 -30 -10.6 -29 -9.2 -28.4 L-1.6 -21.4 L-2.4 -30.6 Z" {...F} fill={AV_ORANGE} strokeLinejoin="round" />
            <path d="M3.6 -38 C8.6 -38 12 -35.8 11.8 -32 C11.6 -30 10.6 -29 9.2 -28.4 L1.6 -21.4 L2.4 -30.6 Z" {...F} fill={AV_ORANGE} strokeLinejoin="round" />
            <path d="M3.6 -38 C8.6 -38 12 -35.8 11.8 -32 C11.6 -30 10.6 -29 9.2 -28.4 L5.4 -31 C6 -34 5.4 -36.6 3.6 -38 Z" {...SHADE} />
            <path d="M-8.6 -35.6 C-10 -34 -10.2 -32.4 -9.8 -30.6" {...L} strokeWidth={0.7} opacity={0.45} />
            <path d="M-9.4 -22.4 Q0 -18.8 9.4 -22.4 L9.2 -17.2 Q0 -13.6 -9.2 -17.2 Z" {...F} fill={AV_SASH} strokeWidth={1.1} />
            <path d="M1.4 -19.6 L3.8 -14.6 L5.8 -15.8 L3.8 -19.8 Z" fill={AV_SASH} stroke="currentColor" strokeWidth={0.8} strokeLinejoin="round" />
            <path d="M-5.6 -39.4 Q0 -42.4 5.6 -39.4 L4.8 -35.4 Q0 -33.4 -4.8 -35.4 Z" {...F} fill={AV_YELLOW} strokeWidth={1.1} />
        </g>
    )
}
/** a long, loose yellow sleeve from `a` to `b` (the hand goes on top) */
export function AangSleeve({ a, b, w = 5.4 }: { a: [number, number]; b: [number, number]; w?: number }) {
    return <Limb d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} w={w} fill={AV_YELLOW} />
}
/** a leg of brown trousers from the hip to the ankle, gathered in, into a tall red-orange boot (centred on `x`, sole at y = 0, toe `toe` to the side) with a darker band round its top */
export function AangLeg({ hip, ankle, x, toe = 0 }: { hip: [number, number]; ankle: [number, number]; x: number; toe?: number }) {
    return (
        <>
            <Limb d={`M${hip[0]} ${hip[1]} L${ankle[0]} ${ankle[1]}`} w={7.4} fill={AV_PANTS} />
            <path d={`M${ankle[0] - 3.2} ${ankle[1] - 3} L${ankle[0] + 3.2} ${ankle[1] - 3} L${x + 3.4} -3 H${x - 3.4} Z`} {...F} fill={AV_RED_BOOT} strokeWidth={1.1} strokeLinejoin="round" />
            <ellipse cx={x + toe} cy={-1.8} rx={4.8} ry={2.3} {...F} fill={AV_RED_BOOT} strokeWidth={1.1} />
            <path d={`M${ankle[0] - 3.4} ${ankle[1] - 2.6} L${ankle[0] + 3.4} ${ankle[1] - 2.6}`} {...L} strokeWidth={1.6} />
        </>
    )
}