import type { ReactNode } from 'react'
import { L } from '@/app/components/scenery/illustrations/core'
import ElementMarksPicker from '@/app/components/ElementMarksPicker'

/**
 * Four small emblems for the foot of every Ch.02 hackathon card — the same four on every card, so the cards read as one set.
 *   Nature  the four elements of Avatar: The Last Airbender   Water · Earth · Fire · Air
 *   Space   the four glyphs of The Owl House                  Light · Ice · Plant · Fire (traced from the glyph sticker: thin black line-work on its soft colour glow)
 * Same crossfade as every other scene (.scene-nature / .scene-space); bold line-and-solid symbols in theme tokens only (no hard-coded colours).
 * Each emblem is drawn in a 24 × 24 box. Hover, tap or keyboard-focus a mark for its name (see ElementMarksPicker); the same two sets spin as the
 * loading indicator (see ElementSpinner), so NATURE and SPACE are exported.
 */

const r2 = (n: number) => Math.round(n * 100) / 100

/* ───── Avatar: the four elements ───── */
/* Bare line symbols, drawn the way the series draws them, each in its element's colour:
   Earth (teal) · Water (blue) · Fire (orange) · Air (yellow). */

export const EARTH = 'color-mix(in srgb, color-mix(in srgb, var(--sc-tree) 62%, var(--sc-panel)) 72%, var(--sc-line))'
export const WATER = 'color-mix(in srgb, var(--sc-panel) 78%, var(--sc-line))'
export const FIRE = 'color-mix(in srgb, var(--scene-warm) 84%, var(--sc-line))'
export const AIR = 'color-mix(in srgb, var(--scene-glow) 66%, var(--sc-line))'

/** a spiral of ever wider half-turns on the line y = cy, starting at cx; the n-th half-turn has radius u × n (keep u above the stroke width, or the turns fuse) */
const spiral = (cx: number, cy: number, u: number, turns: number) => {
    let d = `M${r2(cx)} ${r2(cy)}`
    let x = cx
    for (let n = 1; n <= turns; n++) {
        const r = u * n
        x += (n % 2 ? 1 : -1) * 2 * r
        d += ` A${r2(r)} ${r2(r)} 0 0 1 ${r2(x)} ${r2(cy)}`
    }
    return d
}

function Glyph({ color, children }: { color: string; children: ReactNode }) {
    return <g {...L} strokeWidth={1.35} stroke={color}>{children}</g>
}

/** Earth — the squat trapezoid: a spiral up top, two slabs of ground below. */
const Earth = () => (
    <Glyph color={EARTH}>
        <path d="M8 2.6 H16 L21.6 18.2 Q22.2 21.4 19 21.4 H5 Q1.8 21.4 2.4 18.2 Z" />
        <path d={spiral(10.7, 9.4, 1.3, 3)} />
        <path d="M5.4 15.2 H10.8 M13.2 15.2 H18.6" />
        <rect x={4.8} y={17.2} width={6} height={2.6} rx={0.6} />
        <rect x={13.2} y={17.2} width={6} height={2.6} rx={0.6} />
    </Glyph>
)

/** Water — a ring holding long ribbons of wave under three curling crests. */
const Water = () => (
    <Glyph color={WATER}>
        <circle cx={12} cy={12} r={10.4} />
        <path d="M2 12.4 C6.5 10.8 10.5 12.4 14 14.6 S18.6 16.6 20.2 14.6" />
        <path d="M2.8 16 C7 15 10.4 16.6 13.6 18.4 S18 19.8 19.6 18.6" />
        <path d={spiral(5.2, 9, 1.1, 2)} />
        <path d={spiral(10, 7.2, 1.1, 2)} />
        <path d={spiral(14.8, 8.2, 1.1, 2)} />
    </Glyph>
)

/** Fire — tongues of flame round a spiral. */
const Fire = () => (
    <Glyph color={FIRE}>
        <g transform="translate(12 12) scale(1.1) translate(-12 -12.2)">
            <path d="M5.6 18.4 C4.2 15 5.2 11.6 7.2 9.6 C7.2 11 7.8 12 8.8 12.6 C8.6 9 10.2 5.6 12.4 3.6 C12.6 6 14.2 8 15.2 10 C15.8 9.5 16 9 16 8.2 C18.2 10.6 19.2 14.6 17.6 18 Q16.2 20.6 12 20.6 Q8 20.6 5.6 18.4 Z" />
            <path d={spiral(10.9, 16, 1.1, 3)} />
        </g>
    </Glyph>
)

/** Air — three loose spirals: two above, one below. */
const Air = () => (
    <Glyph color={AIR}>
        <path d={spiral(3.4, 9, 1.25, 3)} />
        <path d={spiral(13.6, 9, 1.25, 3)} />
        <path d={spiral(8.6, 18, 1.25, 3)} />
    </Glyph>
)

/* ───── The Owl House: the four glyphs ───── */
/* Luz's four spell glyphs, in the order Light · Ice · Plant · Fire. Traced from the glyph sticker reference (every ring, line and circle re-drawn on top of the
   picture and checked against it), thin black line-work, empty inside, with a soft glow in the glyph's own colour hugging the lines. Each glyph is drawn in that picture's own
   pixel coordinates inside a group that scales it into our 24 × 24 box (its outer ring becomes a ring of radius 10.2 about (12, 12), the stroke is set in box units, so all
   four read at one weight); the glow is stepped translucent circles (no gradients or filters, so nothing depends on an id that a hidden copy of the mark could break).
   The colours are defined once in element-marks.css, tuned for the dark Space theme: Light gold · Ice sky-blue · Plant green · Fire orange; the ink is a near-black. */
const LIGHT = 'var(--mark-light)'
const ICE = 'var(--mark-ice)'
const PLANT = 'var(--mark-plant)'
const FIRE_GLYPH = 'var(--mark-fire)'
const GLYPH_INK = 'var(--mark-ink)'

/** a glyph drawn in source-picture pixels: (cx, cy) is its outer ring's centre and `ring` that ring's radius in those pixels; `color` is its glow.
 *  The glow is the sticker's: a soft pastel haze behind the glyph that is densest in the band between the two rings, thins toward a lighter middle and fades away
 *  past the outer ring. It is stepped translucent circles and one wide ring stroke (no gradients or filters), under thin near-black line-work. */
function Owl({ color, cx, cy, ring, children }: { color: string; cx: number; cy: number; ring: number; children: ReactNode }) {
    const k = 10.2 / ring
    return (
        <>
            <g fill={color} stroke="none">
                <circle cx={12} cy={12} r={11.9} opacity={0.12} />
                <circle cx={12} cy={12} r={11.3} opacity={0.18} />
                <circle cx={12} cy={12} r={10.7} opacity={0.28} />
                <circle cx={12} cy={12} r={10.2} opacity={0.42} />
            </g>
            <circle cx={12} cy={12} r={8.9} fill="none" stroke={color} strokeWidth={2.8} opacity={0.55} />
            <circle cx={12} cy={12} r={7} fill="var(--mark-core)" stroke="none" opacity={0.4} />
            <g {...L} stroke={GLYPH_INK} color={GLYPH_INK} strokeWidth={r2(0.65 / k)} transform={`translate(12 12) scale(${Math.round(k * 10000) / 10000}) translate(${-cx} ${-cy})`}>
                {children}
            </g>
        </>
    )
}

/** Light — a pointed cap on a ringed bead, standing on a wide triangle that rests on the ground line, a slashed stem through it, inside two rings. */
const LightGlyph = () => (
    <Owl color={LIGHT} cx={185.5} cy={184.7} ring={82.75}>
        <circle cx={185.5} cy={184.7} r={82.75} />
        <circle cx={185.5} cy={184.7} r={68.3} />
        <path d="M174.3 146.1 L185 118.5 L196.2 145.9" />
        <circle cx={185.3} cy={150.3} r={11.75} />
        <path d="M121.8 209.3 L185.3 162.1 L249.2 209.3 Z" />
        <path d="M185.3 162.1 V253" />
        <path d="M174.5 196 L197.3 183.6 M174.5 205.2 L196.2 193.4" />
    </Owl>
)

/** Ice — a tall kite on its axis, a wide arch across it, the ground line and a small diamond under it, inside two rings. */
const IceGlyph = () => (
    <Owl color={ICE} cx={408.1} cy={184.7} ring={82.75}>
        <circle cx={408.1} cy={184.7} r={82.75} />
        <circle cx={408.1} cy={184.7} r={68.3} />
        <path d="M408 116.8 L434.2 153.5 L408 211 L381.8 153.5 Z M408 116.8 V211" />
        <path d="M342 201.5 A110 110 0 0 1 474.2 201.5" />
        <path d="M345.1 211 H471.1" />
        <path d="M408 212.5 L415.5 220.5 L408 228.5 L400.5 220.5 Z" />
    </Owl>
)

/** Plant — a banded inverted triangle on a stem that forks into two arms over a ringed seed, inside two rings. */
const PlantGlyph = () => (
    <Owl color={PLANT} cx={187.7} cy={415.0} ring={82.75}>
        <circle cx={187.7} cy={415.0} r={82.75} />
        <circle cx={187.7} cy={415.0} r={68.3} />
        <path d="M168.2 362 H206.4 L187.3 391.5 Z M177.5 376.8 H197" />
        <path d="M187.3 391.5 V430.5 M169 410.4 L187.3 430.5 L206.5 410.4" />
        <circle cx={187.5} cy={448.9} r={18.4} />
        <circle cx={187.5} cy={448.9} r={5.4} fill={GLYPH_INK} stroke="none" />
    </Owl>
)

/** Fire — a pointed teardrop holding a ringed bead on a big ring with a seed, a smaller peak inside it, inside two rings. */
const FireGlyph = () => (
    <Owl color={FIRE_GLYPH} cx={410.3} cy={415.0} ring={82.75}>
        <circle cx={410.3} cy={415.0} r={82.75} />
        <circle cx={410.3} cy={415.0} r={68.3} />
        <path d="M376.4 448.4 C376.6 446.7 376.9 441.6 377.5 438.3 C378.1 435.0 379.3 431.5 380.3 428.3 C381.3 425.1 382.1 422.0 383.3 419.0 C384.5 416.0 386.3 413.3 387.5 410.5 C388.7 407.7 389.9 404.6 390.3 402.0 C390.7 399.4 389.9 397.8 390.0 395.0 C390.1 392.2 390.1 388.3 390.6 385.0 C391.2 381.7 392.2 378.3 393.3 375.0 C394.4 371.7 396.0 368.3 397.5 365.0 C399.0 361.7 400.4 358.0 402.5 355.0 C404.6 352.0 407.8 346.8 410.4 346.8 C413.0 346.8 416.1 352.0 418.3 355.0 C420.4 358.0 421.8 361.7 423.3 365.0 C424.8 368.3 426.3 371.7 427.5 375.0 C428.6 378.3 429.6 381.7 430.2 385.0 C430.7 388.3 430.7 392.2 430.8 395.0 C430.8 397.8 430.1 399.4 430.5 402.0 C430.9 404.6 432.1 407.7 433.3 410.5 C434.5 413.3 436.3 416.0 437.5 419.0 C438.7 422.0 439.5 425.1 440.5 428.3 C441.5 431.5 442.6 435.0 443.3 438.3 C443.9 441.6 444.2 446.7 444.4 448.4" />
        <path d="M390.3 402.5 L410.4 372.5 L430.5 402.5" />
        <circle cx={410.5} cy={393.7} r={20.9} />
        <circle cx={410.3} cy={448.4} r={34.0} />
        <circle cx={411.2} cy={448.6} r={5.4} fill={GLYPH_INK} stroke="none" />
    </Owl>
)

/** One mark of a set: its name, the three words it stands for, shown in the touch label, and the drawing. */
export type MarkEntry = { name: string; hint: string; Mark: () => ReactNode }

/* Listed by how central each element is to the story: Air (Aang, the last airbender, is the title and the Avatar), Water (Book One: Katara, Sokka
   and the Southern Water Tribe), Earth (Book Two: Toph and Ba Sing Se), Fire (Book Three: the Fire Nation as the antagonist, and Zuko's arc). */
export const NATURE: MarkEntry[] = [
    { name: 'Air', hint: 'Travel light, ship fast', Mark: Air },
    { name: 'Water', hint: 'Adapt when the plan breaks', Mark: Water },
    { name: 'Earth', hint: 'Stay steady under load', Mark: Earth },
    { name: 'Fire', hint: 'Meet the deadline', Mark: Fire },
]
export const SPACE: MarkEntry[] = [
    { name: 'Light', hint: 'Clarity before cleverness', Mark: LightGlyph },
    { name: 'Ice', hint: 'Cool head, steady hands', Mark: IceGlyph },
    { name: 'Plant', hint: 'Grow it one commit at a time', Mark: PlantGlyph },
    { name: 'Fire', hint: 'Burn through the backlog', Mark: FireGlyph },
]


const toSet = (key: 'nature' | 'space', list: MarkEntry[]) => ({
    key,
    marks: list.map(({ name, hint, Mark }) => ({
        name,
        hint,
        icon: <svg viewBox="0 0 24 24" aria-hidden="true"><Mark /></svg>,
    })),
})

export default function CardElementMarks() {
    return <ElementMarksPicker sets={[toSet('nature', NATURE), toSet('space', SPACE)]} />
}