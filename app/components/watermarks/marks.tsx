/**
 * The watermark doodles. Each one is the inside of a 64 × 64 box and inherits its ink from the wrapper
 * (stroke = currentColor, 1.4, round caps), so they pick up the Nature / Space palette for free.
 *   .w   warm accent fill   .ws  warm accent stroke   .d   dimmer secondary line
 * Marks with a hidden part (duck glasses, Schrödinger's cat, the drawn-on-scroll paths) carry the class the
 * stylesheet (styles/watermarks.css) animates; the markup itself is static, so it is safe in server components.
 */
import type { CSSProperties, ReactNode } from 'react'
import { BillCipher, Glider } from '@/app/components/scenery/illustrations'

export type MarkId =
// Work
    | 'crt' | 'bug' | 'semicolon' | 'teapot' | 'stamp' | 'keycap' | 'duck' | 'leaf'
    | 'rubik' | 'puzzle' | 'sticky' | 'pizza' | 'cup' | 'notebook' | 'letter' | 'keyc' | 'keyv'
    // About
    | 'screwdriver' | 'walkman' | 'gameboy' | 'coconut' | 'tent' | 'paw' | 'telescope' | 'atom'
    | 'box' | 'feynman' | 'glider' | 'firenation' | 'earthkingdom' | 'airnomads' | 'watertribe' | 'footprints' | 'bill' | 'question' | 'konami'

const T = { fontFamily: 'var(--font-mono), ui-monospace, monospace', fill: 'currentColor', stroke: 'none' } as const

/** the glider's flight: a vertical figure-8 (± 16 across, ± 67 up and down, in the mark's own units; keep in step with the wm-fly8 keyframes in watermarks.css) that crosses its start point; drawn only while the glider is flying it */
const FIG8 = Array.from({ length: 97 }, (_, i) => {
    const t = (i / 96) * Math.PI * 2
    return `${i ? 'L' : 'M'}${(32 + 16 * Math.sin(2 * t)).toFixed(1)} ${(32 - 67 * Math.sin(t)).toFixed(1)}`
}).join(' ')

/** the emblem's ring of fire, shaped after the reference bonfire art: fat, rounded flames with a swelling body, a pinched waist and a curled S-tip, in three nested layers (red-orange
 *  outer, orange middle, yellow core). 12 of them circle the disc, the tallest at the top with a lower one leaning out on each side of it (like the reference's centre flame and its two
 *  flanking tongues), shrinking towards the bottom. A flame sits on the disc at angle `a` but points only part of the way out (`r`, in degrees from straight up), so the lower ones
 *  lick up the sides; the ones on the left are mirrored (`sx`) so every tip curls outwards. Drawn pointing up from (0, 0), then placed at (`x`, `y`), turned by `r`, mirrored by `sx`;
 *  the base sits well inside the medal's edge, so the medal hides it. */
const FIRE_NATION_BONFIRE: { cls: string; d: string; x: number; y: number; r: number; sx: number; i: number }[] = (() => {
    const f = (n: number) => n.toFixed(1)
    const flame = (L: number, w: number) =>
        `M${f(-w)} 0 C${f(-w * 1.3)} ${f(-L * 0.3)} ${f(-w * 0.45)} ${f(-L * 0.42)} ${f(-w * 0.3)} ${f(-L * 0.68)} `
        + `C${f(-w * 0.22)} ${f(-L * 0.85)} ${f(w * 0.1)} ${f(-L * 0.92)} ${f(w * 0.5)} ${f(-L)} `
        + `C${f(w * 0.3)} ${f(-L * 0.78)} ${f(w * 1.0)} ${f(-L * 0.62)} ${f(w * 1.05)} ${f(-L * 0.4)} `
        + `C${f(w * 1.3)} ${f(-L * 0.22)} ${f(w * 1.15)} ${f(-L * 0.08)} ${f(w)} 0 Z`
    const N = 12
    // [length, half-width] by steps away from the top: the hero flame, its two flankers, then smaller and smaller
    const SIZE: [number, number][] = [[52, 10], [38, 8.6], [29, 8], [25, 7.6], [21, 7.2], [18, 7], [16, 7]]
    const out: { cls: string; d: string; x: number; y: number; r: number; sx: number; i: number }[] = []
    const layers: [string, number, number][] = [['bf-r', 1, 1], ['bf-o', 0.68, 0.62], ['bf-y', 0.4, 0.34]]
    const sgn = (k: number) => { const a = (k * 360) / N; return a > 180 ? a - 360 : a }
    for (const [cls, kl, kw] of layers) {
        // lowest first, so the tall flames at the top end up in front
        const order = Array.from({ length: N }, (_, k) => k).sort((p, q) => Math.abs(sgn(q)) - Math.abs(sgn(p)))
        for (const k of order) {
            const a = sgn(k)
            const rad = (a * Math.PI) / 180
            const [L, w] = SIZE[Math.round(Math.abs(a) / (360 / N))]
            out.push({ cls, d: flame((L + 3) * kl, w * kw), x: 32 + 21 * Math.sin(rad), y: 32 - 21 * Math.cos(rad), r: a * 0.55, sx: a < 0 ? -1 : 1, i: k })
        }
    }
    return out
})()

/** the Fire Nation symbol, traced from the uploaded reference emblem (Fire_Nation_emblem.webp) in its own 400 × 400 space (disc centre 200, 200): one outline holding the tall central flame, the
 *  two side flames and the bowl, with the two red gaps and the curl left as the disc's colour showing through. Smoothed into cubic curves from the image's pixels, not drawn by hand. */
const FIRE_NATION_SYMBOL = 'M203.0 49.5C201.8 45.9 202.6 47.2 201.2 51.2C199.9 55.3 198.2 63.5 195.0 73.8C191.8 84.0 188.2 96.9 181.8 112.5C175.3 128.1 161.4 155.0 156.2 167.2C151.1 179.5 152.2 180.9 151.0 186.0C149.8 191.1 149.3 193.7 149.0 198.0C148.7 202.3 148.3 206.2 149.0 211.8C149.7 217.3 150.7 224.5 153.2 231.5C155.8 238.5 160.2 247.0 164.2 253.5C168.3 260.0 177.5 267.3 177.5 270.2C177.5 273.2 167.2 271.0 164.0 271.0C160.8 271.0 160.8 270.8 158.0 270.0C155.2 269.2 151.0 268.2 147.0 266.0C143.0 263.8 137.8 260.1 134.2 257.0C130.8 253.9 129.1 252.4 126.0 247.5C122.9 242.6 117.6 233.8 115.8 227.8C113.9 221.7 113.9 217.6 114.8 211.0C115.6 204.4 117.4 197.7 121.0 188.2C124.6 178.8 132.9 164.4 136.5 154.5C140.1 144.6 141.7 134.8 142.8 128.8C143.8 122.7 143.1 121.8 142.8 118.0C142.4 114.2 142.2 110.8 140.8 106.0C139.3 101.2 135.5 91.9 134.2 89.2C133.0 86.6 133.9 86.4 133.0 90.0C132.1 93.6 130.8 104.6 129.0 110.8C127.2 116.9 124.5 122.5 122.5 126.8C120.5 131.0 120.8 130.8 116.8 136.5C112.7 142.2 103.7 152.6 98.2 161.2C92.8 169.9 87.8 179.8 84.2 188.2C80.7 196.7 78.5 205.2 77.0 212.0C75.5 218.8 75.2 221.9 75.0 229.0C74.8 236.1 74.8 246.7 76.0 254.8C77.2 262.8 79.9 271.0 82.2 277.5C84.6 284.0 86.1 287.2 90.2 293.5C94.4 299.8 101.5 309.5 107.0 315.5C112.5 321.5 117.0 325.2 123.2 329.5C129.5 333.8 138.0 338.5 144.2 341.5C150.5 344.5 152.9 345.7 161.0 347.8C169.1 349.8 186.3 352.9 193.0 353.8C199.7 354.6 198.2 352.8 201.0 352.8C203.8 352.8 202.6 354.6 209.8 353.8C216.9 352.9 233.9 350.5 243.8 347.8C253.6 345.0 261.8 340.8 268.8 337.2C275.7 333.7 280.0 330.8 285.5 326.5C291.0 322.2 297.2 316.5 301.8 311.5C306.2 306.5 309.2 302.6 312.5 296.5C315.8 290.4 319.7 280.5 321.8 274.8C323.8 269.0 324.1 265.8 324.8 261.8C325.4 257.8 325.8 253.2 325.8 250.8C325.8 248.2 324.8 248.1 324.8 246.8C324.8 245.4 325.8 245.5 325.8 242.8C325.8 240.0 325.8 236.0 324.8 230.0C323.8 224.0 321.3 213.0 319.8 207.0C318.2 201.0 318.5 201.4 315.5 194.2C312.5 187.1 307.2 175.5 301.5 164.2C295.8 153.0 285.8 136.2 281.0 126.5C276.2 116.8 274.1 110.1 272.8 105.8C271.4 101.4 273.0 101.4 272.8 100.2C272.5 99.1 272.0 97.0 271.2 98.8C270.5 100.5 268.9 104.2 268.0 111.0C267.1 117.8 265.8 131.0 266.0 139.8C266.2 148.5 266.8 154.7 269.0 163.8C271.2 172.8 276.8 186.5 279.0 194.0C281.2 201.5 281.5 204.0 282.0 209.0C282.5 214.0 282.8 218.1 282.0 223.8C281.2 229.4 278.8 237.9 277.0 242.8C275.2 247.6 273.9 249.6 271.5 252.8C269.1 255.9 265.0 259.6 262.5 261.8C260.0 263.9 259.1 264.7 256.5 265.8C253.9 266.8 250.0 267.6 246.8 268.0C243.5 268.4 240.1 268.4 237.0 268.0C233.9 267.6 231.5 267.1 228.2 265.8C225.0 264.4 220.2 261.9 217.2 259.8C214.2 257.6 212.0 255.4 210.2 252.8C208.5 250.1 207.3 246.7 206.8 243.8C206.2 240.8 205.5 239.1 206.8 235.0C208.0 230.9 211.9 222.8 214.0 219.2C216.1 215.8 217.2 215.4 219.2 214.0C221.2 212.6 223.1 211.1 226.0 210.8C228.9 210.4 232.8 210.5 236.8 211.8C240.8 213.0 247.5 217.5 250.0 218.0C252.5 218.5 251.3 217.9 251.8 214.8C252.2 211.6 252.9 204.8 252.8 199.0C252.6 193.2 251.8 186.2 250.8 180.0C249.8 173.8 248.6 168.3 246.8 162.0C244.9 155.7 243.8 151.5 239.5 142.2C235.2 133.0 226.1 118.1 221.0 106.5C215.9 94.9 211.8 82.2 208.8 72.8C205.8 63.2 204.2 53.1 203.0 49.5Z'

/** the emblem's rising ember ribbon: a dotted golden S-curl climbing above the flame (after the reference's smoke trail) */
const FIRE_NATION_SMOKE = 'M32 -52 C21 -60 45 -65 32 -74 C21 -81 41 -86 31 -94'

/** sparks that lift off the flame: [drift x, drift y, start x, start y, radius] in the mark's own units */
const FIRE_NATION_SPARKS: [number, number, number, number, number][] = [
    [-8, -34, 24, -12, 1.5], [7, -40, 38, -18, 1.2], [10, -30, 42, -6, 1.7], [-12, -38, 20, -16, 1.1],
    [3, -46, 33, -26, 1.4], [-5, -42, 28, -22, 0.9], [13, -36, 44, -14, 1.0], [-14, -28, 18, -4, 1.3],
    [5, -50, 35, -30, 0.9], [-9, -48, 27, -28, 1.2], [9, -44, 40, -24, 1.0], [-3, -32, 31, -10, 1.6],
]

/** the Earth Kingdom emblem's cracks (a small deterministic scatter, so server and browser draw the same ones): 12 jagged cracks run out from behind the emblem in every direction, every
 *  other one with a branch. Each is a path of its own, drawn in (pathLength 1) one after another when the emblem is clicked. */
const EK_CRACKS: string[] = (() => {
    const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
    const f = (n: number) => n.toFixed(1)
    const out: string[] = []
    for (let k = 0; k < 12; k++) {
        const a = ((k * 30 + (rnd(k) - 0.5) * 14) * Math.PI) / 180       // 0 = straight up
        const ux = Math.sin(a), uy = -Math.cos(a), px = Math.cos(a), py = Math.sin(a)
        const len = 16 + rnd(k + 20) * 15, n = 5
        const pts: [number, number][] = []
        for (let i = 0; i <= n; i++) {
            const r = 28 + (len * i) / n
            const off = i === 0 ? 0 : (i % 2 ? 1 : -1) * (0.6 + rnd(k * 7 + i) * 1.5)
            pts.push([32 + r * ux + off * px, 32 + r * uy + off * py])
        }
        out.push(`M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L')}`)
        // branches: every other crack splits off its third point, every third one splits again off its fourth
        const branch = (from: [number, number], side: number, ang: number, bl: number) => {
            const b = a + side * ((ang * Math.PI) / 180)
            const [sx, sy] = from
            const m1: [number, number] = [sx + (bl / 2) * Math.sin(b) + 0.9 * Math.cos(b), sy - (bl / 2) * Math.cos(b) + 0.9 * Math.sin(b)]
            const m2: [number, number] = [sx + bl * Math.sin(b), sy - bl * Math.cos(b)]
            out.push(`M${f(sx)} ${f(sy)} L${f(m1[0])} ${f(m1[1])} L${f(m2[0])} ${f(m2[1])}`)
        }
        const side = rnd(k + 40) > 0.5 ? 1 : -1
        if (k % 2 === 0) branch(pts[2], side, 28 + rnd(k + 50) * 18, 7 + rnd(k + 60) * 6)
        if (k % 3 === 1) branch(pts[3], -side, 30 + rnd(k + 70) * 18, 5 + rnd(k + 80) * 4)
    }
    return out
})()

/** the rocks that burst up round the emblem: angular, faceted stone columns pointing out from behind it (a tall spike and a stubby boulder, each in three tones: body, lit face, shadow face),
 *  drawn up from (0, 0). [angle from the top (°), scale, tall?]. The base sits inside the emblem's edge, so the emblem hides it. */
const EK_ROCKS: [number, number, boolean][] = [
    [180, 1.1, false], [-152, 1.2, false], [152, 1.25, false], [-118, 1.35, false], [118, 1.4, true],
    [-78, 1.5, true], [76, 1.4, true], [-38, 1.7, true], [38, 1.6, true], [0, 1.95, true],
]
const ROCK_TALL = ['M-5 0 L-4.2 -8 L-1.2 -15 L1.6 -12.2 L5 -6.5 L4.6 0 Z', 'M-4.2 -8 L-1.2 -15 L1.6 -12.2 L0.2 -5 Z', 'M1.6 -12.2 L5 -6.5 L4.6 0 L0.2 -5 Z']
const ROCK_STUB = ['M-6 0 L-5.4 -5 L-2 -8.5 L2.5 -7.5 L6 -3.5 L5.8 0 Z', 'M-5.4 -5 L-2 -8.5 L2.5 -7.5 L0 -3 Z', 'M2.5 -7.5 L6 -3.5 L5.8 0 L0 -3 Z']

/** loose chunks of earth that lift off and hang in the air: [angle from the top (°), size, drift x, drift y (up, negative), spin (°)] */
const EK_CHUNKS: [number, number, number, number, number][] = [
    [-125, 1.2, -9, -22, -70], [-82, 0.9, -6, -34, 90], [-40, 1.4, -4, -42, -50], [22, 1.0, 5, -38, 80], [64, 1.3, 8, -28, -90], [112, 0.85, 10, -20, 60],
]

/** puffs of dust thrown up where the rocks break through: [angle from the top (°), size, drift x, drift y] */
const EK_DUST: [number, number, number, number][] = [
    [-160, 3, -6, 4], [-120, 3.4, -8, 0], [-75, 2.6, -8, -4], [-30, 3.2, -4, -8], [30, 2.8, 4, -8], [75, 3.4, 8, -4], [120, 2.6, 8, 0], [160, 3, 6, 4],
]

/** the Air Nomads swirl, traced after the reference emblem in a 400 × 400 space (disc centre 200, 200): one pale arm that starts as a thin tip at the left, widens as it sweeps over the top and
 *  down the right, runs under the bottom and tapers into the pale centre (a round blob, drawn beside it), with the dark arm left between its turns. Built once from a spiral whose radius
 *  eases inward and whose width swells then thins; the outline is stored as a plain polygon so server and browser draw the same one. */
const AN_SWIRL = 'M49.5 221.2 L50.7 211.9 L52.4 202.8 L54.7 194.0 L57.5 185.5 L60.8 177.3 L64.4 169.4 L68.5 161.8 L73.0 154.7 L77.7 147.9 L82.8 141.5 L88.2 135.5 L93.8 129.8 L99.6 124.6 L105.6 119.8 L111.7 115.3 L118.0 111.2 L124.4 107.5 L130.9 104.2 L137.4 101.2 L144.0 98.6 L150.7 96.3 L157.4 94.4 L164.1 92.8 L170.8 91.5 L177.6 90.5 L184.3 89.8 L191.1 89.4 L197.8 89.4 L204.5 89.7 L211.1 90.4 L217.7 91.6 L224.2 93.1 L230.6 95.0 L236.8 97.3 L242.9 100.0 L248.7 103.0 L254.4 106.4 L259.8 110.1 L265.0 114.1 L269.9 118.4 L274.6 122.9 L278.9 127.8 L283.0 132.9 L286.7 138.2 L290.0 143.7 L293.0 149.4 L295.7 155.2 L298.0 161.2 L299.9 167.3 L301.5 173.5 L302.6 179.8 L303.4 186.1 L303.8 192.4 L303.8 198.7 L303.4 205.0 L302.7 211.2 L301.6 217.4 L300.1 223.4 L298.2 229.4 L296.0 235.2 L293.4 240.9 L290.6 246.3 L287.4 251.6 L283.8 256.7 L280.0 261.5 L276.0 266.1 L271.6 270.4 L267.1 274.4 L262.3 278.1 L257.3 281.5 L252.1 284.6 L246.7 287.4 L241.2 289.8 L235.6 291.9 L229.9 293.7 L224.1 295.0 L218.2 296.1 L212.3 296.7 L206.4 297.1 L199.7 297.1 L196.8 297.9 L193.3 298.1 L189.4 297.6 L185.2 296.3 L180.8 294.2 L176.5 291.3 L172.4 287.8 L168.5 283.7 L165.0 279.2 L161.9 274.2 L159.2 269.0 L156.9 263.6 L154.9 258.1 L153.2 252.6 L151.7 247.1 L150.3 241.7 L148.9 236.3 L147.3 231.0 L145.3 225.8 L142.7 220.9 L125.8 227.0 L125.6 230.3 L125.1 233.9 L124.4 238.1 L123.6 243.1 L122.8 248.8 L122.2 255.3 L121.9 262.4 L122.0 270.2 L122.7 278.5 L124.2 287.2 L126.6 296.2 L129.9 305.3 L134.3 314.4 L139.9 323.3 L146.6 331.8 L154.6 339.6 L163.9 346.5 L174.3 352.2 L185.9 356.5 L198.5 358.9 L207.4 359.1 L217.0 358.7 L226.7 357.7 L236.3 356.1 L245.8 354.0 L255.2 351.2 L264.4 347.9 L273.4 344.0 L282.2 339.6 L290.7 334.6 L298.9 329.1 L306.8 323.1 L314.3 316.7 L321.5 309.7 L328.2 302.4 L334.4 294.6 L340.2 286.4 L345.5 277.9 L350.3 269.1 L354.5 259.9 L358.2 250.6 L361.3 240.9 L363.8 231.1 L365.7 221.2 L367.0 211.1 L367.7 200.9 L367.8 190.7 L367.3 180.5 L366.1 170.3 L364.3 160.2 L362.0 150.2 L358.9 140.4 L355.3 130.7 L351.1 121.2 L346.4 112.0 L341.0 103.1 L335.2 94.5 L328.8 86.3 L321.9 78.4 L314.5 71.0 L306.6 64.0 L298.4 57.5 L289.7 51.5 L280.7 46.0 L271.3 41.1 L261.7 36.8 L251.7 33.0 L241.6 29.8 L231.2 27.3 L220.7 25.4 L210.1 24.1 L199.4 23.5 L188.7 23.5 L177.9 24.3 L167.3 25.8 L156.8 28.1 L146.4 31.2 L136.3 34.9 L126.5 39.4 L117.1 44.5 L108.1 50.3 L99.5 56.7 L91.4 63.6 L83.8 71.1 L76.8 79.0 L70.4 87.4 L64.6 96.1 L59.5 105.2 L55.0 114.6 L51.2 124.2 L48.1 133.9 L45.6 143.8 L43.8 153.7 L42.7 163.7 L42.3 173.6 L42.5 183.4 L43.4 193.1 L44.8 202.7 L46.9 212.0 L49.5 221.2 Z'
const AN_HOOK = 'M250 250 C250 284 206 292 190 276'   // the dark arm's curled tip, cut into the pale centre

/** wind streaks that sweep round the emblem when it is clicked: [start angle from the top (°), sweep (°), start radius, end radius] in the mark's own units; each is sampled into a gentle spiral
 *  so the tail curls outwards, and drawn in (pathLength 1) one after another */
const AN_STREAKS: [number, number, number, number][] = [
    [-20, 95, 35.5, 40], [40, 80, 37, 43], [105, 100, 35, 41], [170, 85, 37.5, 44], [225, 90, 35.5, 42], [285, 75, 37, 45], [330, 70, 40, 47],
]
const AN_STREAK_PATHS: string[] = AN_STREAKS.map(([a0, sweep, r0, r1]) => {
    const pts: string[] = []
    for (let k = 0; k <= 14; k++) {
        const t = k / 14
        const a = ((a0 + sweep * t) * Math.PI) / 180
        const r = r0 + (r1 - r0) * t * t
        pts.push(`${(32 + r * Math.sin(a)).toFixed(1)} ${(32 - r * Math.cos(a)).toFixed(1)}`)
    }
    return `M${pts.join(' L')}`
})

/** little puffs of air thrown off by the spin: [angle from the top (°), start radius, size, drift x, drift y] */
const AN_PUFFS: [number, number, number, number, number][] = [
    [-150, 31, 2.4, -7, 5], [-105, 31, 2.8, -9, -2], [-55, 31, 2.2, -6, -8], [-10, 31, 2.6, 2, -9],
    [40, 31, 2.4, 7, -7], [95, 31, 2.8, 9, 0], [140, 31, 2.2, 6, 8], [185, 31, 2.6, -2, 9],
]

/** the Water Tribe emblem's three waves, in the emblem's own 400-unit space: sine strokes drawn two periods wider than the circle they sit in (so sliding them one period sideways loops
 *  seamlessly), clipped to that circle. [centre y] for each wave; the amplitude, period and stroke are the reference's. */
const WT_PERIOD = 150
const WT_WAVES: string[] = [160, 222, 284].map(yc => {
    const pts: string[] = []
    for (let x = 100 - 2 * WT_PERIOD; x <= 400 + WT_PERIOD; x += 10) {
        pts.push(`${x} ${(yc + 17 * Math.sin(((x - 100) / WT_PERIOD) * Math.PI * 2)).toFixed(1)}`)
    }
    return `M${pts.join(' L')}`
})

/** water droplets that leap off the emblem when it is clicked: [angle from the top (°), drift x, drift y (up is negative)], launched from its edge, arcing out and falling back */
const WT_DROPS: [number, number, number][] = [
    [-75, -11, -16], [-50, -7, -24], [-25, -4, -28], [0, 1, -31], [22, 4, -27], [48, 8, -23], [72, 11, -15], [100, 9, -6],
]

/** one of Appa's paw prints, centred on 0,0, ≈ 31 × 37: a broad pad and three toes (a sky bison has three toes on each of its six feet), splashed with mud */
const APPA_PRINT = (
    <>
        <path d="M-12 3 C-14 13 -8 17 0 17 C8 17 14 13 12 3 C10 -4 -10 -4 -12 3 Z" className="appa-mud" />
        <ellipse cx="-10.5" cy="-8" rx="5.2" ry="6.2" transform="rotate(-20 -10.5 -8)" className="appa-mud" />
        <ellipse cx="0" cy="-13.5" rx="5.8" ry="7" className="appa-mud" />
        <ellipse cx="10.5" cy="-8" rx="5.2" ry="6.2" transform="rotate(20 10.5 -8)" className="appa-mud" />
        <circle cx="-16.5" cy="11" r="1.3" className="appa-mud" stroke="none" />
        <circle cx="15.5" cy="14" r="1" className="appa-mud" stroke="none" />
        <circle cx="17.5" cy="-2" r="0.9" className="appa-mud" stroke="none" />
        <circle cx="-17.5" cy="0" r="0.8" className="appa-mud" stroke="none" />
    </>
)
/** a print placed in the 64-unit box (centre x,y; tilt; each print drawn at 0.8 so six fit the gutter) */
const appaPaw = (x: number, y: number, r: number) => <g transform={`translate(${x} ${y}) rotate(${r}) scale(0.8)`}>{APPA_PRINT}</g>

/** Ctrl+C / Ctrl+V keycaps: click one (or really copy / paste) and a "works on my machine" stamp thumps down well clear of the key, under it */
const copyPasteKey = (letter: string) => (
    <>
        <g className="wm-keypress">
            <rect x="5" y="4" width="54" height="46" rx="8" />
            <rect x="11.5" y="9.5" width="41" height="32" rx="5" className="d" />
            <path d="M7.5 45 V49 Q7.5 55 14 55" className="d" />
            <text x="32" y="25.6" textAnchor="middle" fontSize="12.4" fontWeight="600" {...T}>Ctrl</text>
            <text x="32" y="39.2" textAnchor="middle" fontSize="13.6" fontWeight="600" {...T}>+ {letter}</text>
        </g>
        <g className="wm-keystamp">
            <g transform="rotate(-4 32 86)">
                <rect x="-8" y="72" width="80" height="29" rx="3" strokeDasharray="3.4 2.2" strokeWidth="1.9" />
                <text x="32" y="84.4" textAnchor="middle" fontSize="9.6" fontWeight="600" {...T}>works on</text>
                <text x="32" y="96" textAnchor="middle" fontSize="9.6" fontWeight="600" {...T}>my machine</text>
            </g>
        </g>
    </>
)

export const MARKS: Record<MarkId, ReactNode> = {
    /* ─────────────── Work ─────────────── */

    // CRT monitor with a blinking prompt
    crt: (
        <>
            <rect x="10" y="9" width="44" height="35" rx="5" />
            <rect x="15" y="14" width="34" height="25" rx="3" className="d" />
            <path d="M20 22 L25 26.5 L20 31" strokeWidth="1.8" />
            <path className="wm-blink" d="M29 32 H37" strokeWidth="2" />
            <path d="M26 44 L24 52 H40 L38 44 M19 52 H45" />
            <circle cx="48" cy="41" r="1.2" className="w" />
        </>
    ),

    // a bug hiding in the margin. Hover: it shows up as an uncoloured outline and the cursor becomes a magnifier.
    // Click: you catch it: a coloured bug inside a magnifying glass, with a quip under it (click again for another)
    bug: (
        <>
            <g className="bug-lens">
                <circle cx="27" cy="27" r="20" strokeWidth="2.2" className="bug-glass" />
                <path d="M41.6 41.6 L58 58" strokeWidth="4.6" />
                <path d="M15 17 Q19 11 26 10" className="d" />
            </g>
            <g className="bug-body">
                <ellipse cx="27" cy="31" rx="6.4" ry="8.6" className="bug-shell" />
                <circle cx="27" cy="20" r="3.8" className="bug-head" />
                <path d="M27 24 V39.5" className="d" />
                <path d="M25 16.6 L22.5 12 M29 16.6 L31.5 12" className="d" />
                <path d="M20.8 27.5 L14.5 24.5 M20.6 32 L13.5 33 M21.8 37 L16 41.5 M33.2 27.5 L39.5 24.5 M33.4 32 L40.5 33 M32.2 37 L38 41.5" />
                <circle cx="27" cy="31" r="2.1" className="bug-spot" />
            </g>
        </>
    ),

    // a semicolon with a halo
    semicolon: (
        <>
            <ellipse cx="32" cy="14" rx="11" ry="3.6" className="d" />
            <circle cx="32" cy="27" r="3.4" className="w" />
            <path d="M32 40 V45 Q32 51 26.5 54.5" strokeWidth="3.2" />
            <path d="M17 24 l1.4 3 3 1.4 -3 1.4 -1.4 3 -1.4 -3 -3 -1.4 3 -1.4 z M48 36 l1 2.2 2.2 1 -2.2 1 -1 2.2 -1 -2.2 -2.2 -1 2.2 -1 z" className="d" />
        </>
    ),

    // HTTP 418: I'm a teapot
    teapot: (
        <>
            <path d="M14 32 Q14 20 32 20 Q50 20 50 32 Q50 47 41 49 H23 Q14 47 14 32 Z" />
            <path d="M24 20 Q32 12 40 20" />
            <circle cx="32" cy="12" r="2.2" />
            <path d="M50 30 Q59 28 60 19" strokeWidth="1.8" />
            <path d="M14 30 Q5 30 5 38.5 Q5 45 14.5 45" />
            <path d="M25 9 q-3 -3 0 -6 M33 8 q-3 -3 0 -6" className="d" />
            <path d="M18 54 H46" className="d" />
            <text x="32" y="40" textAnchor="middle" fontSize="13" fontWeight="600" {...T}>418</text>
        </>
    ),

    // "works on my machine" rubber stamp
    stamp: (
        <>
            <rect x="27" y="2.5" width="10" height="11" rx="4" />
            <rect x="24" y="13.5" width="16" height="5" rx="1.5" />
            <rect x="16" y="18.5" width="32" height="4.5" rx="1.5" />
            <g className="wm-imprint">
                <g transform="rotate(-4 32 44)">
                    <rect x="2.5" y="28.5" width="59" height="31" rx="3" strokeDasharray="3.4 2.2" strokeWidth="1.9" />
                    <text x="32" y="41.4" textAnchor="middle" fontSize="8.8" fontWeight="600" {...T}>works on</text>
                    <text x="32" y="53.6" textAnchor="middle" fontSize="8.8" fontWeight="600" {...T}>my machine</text>
                </g>
            </g>
        </>
    ),

    // the Ctrl+Z key
    keycap: (
        <g className="wm-keypress">
            <rect x="5" y="7" width="54" height="47" rx="8" />
            <rect x="11.5" y="12.5" width="41" height="33" rx="5" className="d" />
            <path d="M7.5 48 V52 Q7.5 58 14 58 H50 Q56.5 58 56.5 52 V48" className="d" />
            <text x="32" y="28.6" textAnchor="middle" fontSize="12.4" fontWeight="600" {...T}>Ctrl</text>
            <text x="32" y="42.2" textAnchor="middle" fontSize="13.6" fontWeight="600" {...T}>+ Z</text>
        </g>
    ),

    keyc: copyPasteKey('C'),
    keyv: copyPasteKey('V'),

    // rubber duck wearing headphones (click it: the taped-up nerd glasses go on)
    duck: (
        <>
            <circle cx="37" cy="21" r="10.5" />
            <path d="M46.5 21 L56 23.8 L46.5 27.6 Z" className="w" />
            <path d="M31 31 Q12 31 10 43 Q10 55 28 55 H44 Q58 55 56 43 Q55 34 45 31" />
            <path d="M10.5 41 Q4 39 5 31 Q10 33 14 37" />
            <path d="M22 45 Q30 52 40 45" className="d" />
            <circle cx="41.5" cy="18.5" r="1.1" fill="currentColor" stroke="none" />
            <path d="M33.2 17 C30.5 1.5 48.5 1.5 47.8 15" strokeWidth="2.3" />
            <rect x="29.2" y="17" width="8" height="12" rx="3.6" className="w" />
            <rect x="29.2" y="17" width="8" height="12" rx="3.6" strokeWidth="1.6" />
            <g className="wm-gl">
                <circle cx="42" cy="19" r="4.8" strokeWidth="1.6" />
                <path d="M37.2 19 L36 18.4" />
                <rect x="36.5" y="12.6" width="10" height="3.6" rx="0.6" transform="rotate(-24 41.5 14.4)" className="w" />
            </g>
        </>
    ),

    // a leaf: a pointed blade with a midrib, side veins and a short curved stem
    leaf: (
        <>
            <path d="M16 49 C10 29 27 11 53 11 C55 37 37 55 16 49 Z" />
            <path d="M16 49 C28 38 40 26 53 11" className="d" />
            <path d="M24 41 C21 36 22 31 25 27 M32 33 C29 28 31 23 35 19" className="d" />
            <path d="M27 44 C33 44 39 41 42 36 M36 36 C42 36 47 32 49 27" className="d" />
            <path d="M16 49 C13 53 10 56 6 59" />
        </>
    ),

    // Rubik's cube
    rubik: (
        <>
            <path d="M32 8 L54 20 V44 L32 56 L10 44 V20 Z" />
            <path d="M10 20 L32 32 L54 20 M32 32 V56" />
            <path d="M24.7 12 L46.7 24 M17.3 16 L39.3 28 M17.3 24 L39.3 12 M24.7 28 L46.7 16" className="d" />
            <path d="M10 28 L32 40 M10 36 L32 48 M17.3 24 V48 M24.7 28 V52" className="d" />
            <path d="M32 40 L54 28 M32 48 L54 36 M39.3 28 V52 M46.7 24 V48" className="d" />
            <polygon points="32,8 24.7,12 32,16 39.3,12" className="w" />
        </>
    ),

    // a puzzle piece
    puzzle: (
        <>
            <path d="M12 22 H25 C25 11 39 11 39 22 H52 V32 C60 32 60 44 52 44 V55 H12 V44 C19 44 19 32 12 32 Z" />
            <circle cx="31" cy="39" r="2.2" className="w" />
        </>
    ),

    // sticky note: the text is hidden until you hover it, then flips down line by line like a desk calendar
    sticky: (
        <>
            <path d="M6 8 H58 V45 L45 58 H6 Z" />
            <path d="M58 45 H45 V58" className="d" />
            <rect x="22" y="2.5" width="20" height="8" rx="1.2" className="w" />
            <circle cx="13" cy="8" r="1.7" className="d" />
            <circle cx="51" cy="8" r="1.7" className="d" />
            <path className="wm-dots d" d="M25 31 h.01 M32 31 h.01 M39 31 h.01" strokeWidth="2.8" />
            <text className="wm-tx wm-tx1" x="12" y="27" fontSize="11.4" fontWeight="600" {...T}>TODO:</text>
            <text className="wm-tx wm-tx2" x="11" y="45" fontSize="13.2" fontWeight="600" {...T}>sleep</text>
            <path d="M12 49 H46" className="d" strokeDasharray="2.4 2" />
        </>
    ),

    // pizza slice and a battery (it used to be an energy drink): click the slice and the battery charges red → yellow → green, then drains
    pizza: (
        <>
            <g className="wm-slice">
                <path d="M7 14 Q20 8 35 14 L21 52 Z" />
                <path d="M8.8 19.5 Q20 13.5 33 19.5" className="d" />
                <circle cx="17" cy="27" r="2.6" className="w" />
                <circle cx="26" cy="29.5" r="2.4" className="w" />
                <circle cx="21" cy="39" r="2.3" className="w" />
            </g>
            <rect className="wm-fluid" x="45.2" y="21.4" width="10.6" height="31.2" rx="1.8" />
            <rect x="43" y="19" width="15" height="36" rx="3.2" />
            <rect x="47" y="13.5" width="7" height="5.5" rx="1.6" />
            <polygon points="50.5,27 46.2,37.5 49.8,37.5 48.2,47.5 54.8,34.5 51,34.5" className="w" />
        </>
    ),

    // a coffee cup that just says "milk"
    cup: (
        <>
            <rect x="9" y="2.5" width="46" height="8.5" rx="3" />
            <path d="M12.5 11 H51.5 L47 59 H17 Z" />
            <path d="M14.3 23 H49.7 L47.6 46 H16.4 Z" className="w" />
            <text x="32" y="39.8" textAnchor="middle" fontSize="12.4" fontWeight="600" {...T}>milk</text>
        </>
    ),

    // notebook, margin doodle, coffee ring
    notebook: (
        <>
            <rect x="14" y="8" width="36" height="48" rx="3" />
            <path d="M10 15 H19 M10 23 H19 M10 31 H19 M10 39 H19 M10 47 H19" strokeWidth="1.8" />
            <path d="M25 8 V56" className="d" />
            <path d="M30 18 H45 M30 26 H45 M30 34 H40" className="d" />
            <circle cx="41" cy="46" r="5.2" className="d" strokeDasharray="14 3" />
            <path d="M31 44 l1.2 2.6 2.8 .4 -2 2 .5 2.8 -2.5 -1.3 -2.5 1.3 .5 -2.8 -2 -2 2.8 -.4 z" className="w" />
        </>
    ),

    // wax-sealed letter
    letter: (
        <>
            <rect x="8" y="15" width="48" height="35" rx="2.5" />
            <path d="M8 17 L32 36 L56 17" />
            <circle cx="32" cy="37" r="7.4" className="w" />
            <circle cx="32" cy="37" r="4.8" className="d" />
            <text x="32" y="40" textAnchor="middle" fontSize="7" fontWeight="500" {...T}>D</text>
        </>
    ),

    /* ─────────────── About ─────────────── */

    // screwdriver, with the screw that came loose
    screwdriver: (
        <>
            <g transform="translate(32 32) scale(1.2) rotate(45) translate(-32 -32)">
                <rect x="28" y="5" width="8" height="21" rx="3.5" />
                <path d="M30.5 10 V21 M33.5 10 V21" className="d" />
                <rect x="30" y="26" width="4" height="4" />
                <path d="M32 30 V50 M30.4 50 H33.6 L33 57 H31 Z" />
            </g>
            <circle cx="48" cy="50" r="7.6" />
            <path d="M42.6 44.6 L53.4 55.4" strokeWidth="2.2" />
            <path d="M58 40 q-2 2 -1 5 M60 44 q-1 2 0 3" className="d" />
            <circle cx="48" cy="50" r="1.3" className="w" />
        </>
    ),

    // walkman with WIRED headphones: both earpieces hang above the player and their cables meet in a plug on top of it.
    // Type "play": the cassette keeps turning and notes drift out; "pause" stops it
    walkman: (
        <>
            <path d="M13 17 C13 0 51 0 51 17" strokeWidth="2.2" />
            <rect x="8.2" y="14" width="9.6" height="13.5" rx="4.2" className="w" />
            <rect x="8.2" y="14" width="9.6" height="13.5" rx="4.2" strokeWidth="1.6" />
            <rect x="46.2" y="14" width="9.6" height="13.5" rx="4.2" className="w" />
            <rect x="46.2" y="14" width="9.6" height="13.5" rx="4.2" strokeWidth="1.6" />
            <path d="M13 27.5 C13 35 25 31 31 35.5" strokeWidth="1.5" />
            <path d="M51 27.5 C51 35 39 31 33 35.5" strokeWidth="1.5" />
            <rect x="29" y="34.5" width="6" height="4" rx="1.2" className="w" />
            <rect x="9" y="38.5" width="46" height="21.5" rx="4" />
            <rect x="14.5" y="42.5" width="35" height="9" rx="2" className="d" />
            <g className="wm-reel"><circle cx="24.5" cy="47" r="3.2" /><path d="M24.5 44.2 V49.8 M21.7 47 H27.3" className="d" /></g>
            <g className="wm-reel"><circle cx="39.5" cy="47" r="3.2" /><path d="M39.5 44.2 V49.8 M36.7 47 H42.3" className="d" /></g>
            <rect x="14" y="54" width="5" height="3.6" rx="1" />
            <rect x="22" y="54" width="5" height="3.6" rx="1" className="w" />
            <rect x="30" y="54" width="5" height="3.6" rx="1" />
            {[[11, 9, -7, 0], [32, 3, 3, 1], [53, 9, 8, 2]].map(([x, y, nx, i]) => (
                <g key={i} transform={`translate(${x} ${y})`}>
                    <g className="wm-note" style={{ '--i': i, '--nx': `${nx}px` } as CSSProperties}>
                        <ellipse cx="0" cy="0" rx="2.7" ry="2" transform="rotate(-20)" fill="currentColor" stroke="none" />
                        <path d="M2.5 -0.6 V-9.5 Q6.2 -8.6 6.4 -5.2" strokeWidth="1.4" />
                    </g>
                </g>
            ))}
        </>
    ),

    // handheld console (the Konami pop-up)
    gameboy: (
        <>
            <path d="M14 8 Q14 6 16 6 H48 Q50 6 50 8 V50 Q50 58 42 58 H16 Q14 58 14 56 Z" />
            <rect x="18" y="10" width="28" height="22" rx="2.5" className="d" />
            <rect x="22" y="14" width="20" height="14" rx="1.5" />
            <path d="M24 39 H27 V42 H30 V45 H27 V48 H24 V45 H21 V42 H24 Z" />
            <circle cx="40" cy="46" r="2.8" className="w" />
            <circle cx="45" cy="41" r="2.8" className="w" />
            <path d="M26 53 L30 51 M33 53 L37 51" strokeWidth="1.8" />
            <path d="M31 17 l3 3 -3 3" className="d" />
        </>
    ),

    // tender coconut, after the reference: green husk, a faceted pale cap, a bent blue straw. Every click squirts coconut water out of the straw
    coconut: (
        <>
            <path d="M6.5 26 L19.3 28.9 H45.2 L57 25.9 C59.5 38 57 54 42 60 C36 62.5 28 62.5 23 61 C10 57.5 4 44 6.5 26 Z" className="coco-body" />
            <path d="M53 28.5 C56 40 51 54 38 60.5 C34 62 29.5 62 26.5 61.6 C42 57.5 50 44 51.5 28.8 Z" className="coco-shade" stroke="none" />
            <path d="M6.5 26 L19.3 28.9 H45.2 L57 25.9 C59.5 38 57 54 42 60 C36 62.5 28 62.5 23 61 C10 57.5 4 44 6.5 26 Z" />
            <path d="M6.5 26 L21 14.2 Q31.5 11.4 42 13.8 L57 25.9 L45.2 28.9 H19.3 Z" className="coco-cap" />
            <ellipse cx="31.7" cy="14.3" rx="10.2" ry="2.8" className="coco-hole" />
            <path d="M26.3 17.3 L19.8 28.6 M39.2 17.3 L45.2 28.6" />
            <path d="M7.8 36 V41 M8.8 46 L11.5 52" strokeWidth="2" />
            <path d="M31 14 L33.2 4.5 L44.5 2.3" strokeWidth="4.8" />
            <path d="M31 14 L33.2 4.5 L44.5 2.3" className="coco-straw" strokeWidth="2.4" />
            <g transform="translate(44.5 2.3)">
                {/* the jet: a short stream of water that shoots out of the straw along an arc */}
                <path className="wm-jet" pathLength="1" d="M0 0 C7 -16 22 -17 30 -3" />
                {/* the spray: each drop flies sideways at a steady pace (outer group) while rising and then falling under gravity (inner group) */}
                {([[20, 13, 27, 1.5], [27, 17, 33, 1.2], [33, 11, 24, 1.8], [16, 15, 31, 1.1], [29, 19, 35, 1.4], [23, 12, 26, 1.6], [12, 16, 30, 1.0], [35, 9, 21, 1.3], [25, 14, 28, 1.7], [31, 18, 34, 1.1], [8, 12, 24, 1.2], [-9, 13, 22, 1.4]] as const).map(([dx, up, dn, r], i) => (
                    <g key={i} className="wm-dx" style={{ '--dx': `${dx}px`, '--i': i } as CSSProperties}>
                        <g className="wm-dy" style={{ '--up': `${up}px`, '--dn': `${dn}px` } as CSSProperties}>
                            <circle cx="0" cy="0" r={r} className="wm-drop" />
                        </g>
                    </g>
                ))}
            </g>
        </>
    ),

    // tent (the camping spot, reused)
    tent: (
        <>
            <path d="M7 53 L32 13 L57 53 Z" />
            <path d="M32 13 L24 53 M32 13 L40 53" className="d" />
            <path d="M26.5 53 L32 35 L37.5 53" className="w" opacity="0.75" />
            <path d="M3 53 H61" className="d" />
            <path d="M32 13 V6" />
            <polygon points="32,6 41,8.5 32,11" className="w" />
            <path d="M44 41 L55 49 M20 41 L9 49" className="d" />
        </>
    ),

    // Appa's single muddy paw print, left behind in Ba Sing Se when Long Feng's Dai Li took him ("Appa's Lost Days", S2 E16).
    // Click it: the other five prints appear, and with them all of Appa's six feet (three left, three right), set the way a six-legged bison that
    // walks like an elephant would leave them: two columns, evenly spaced rows, the right column half a stride ahead of the left. A funny line comes with them.
    paw: (
        <>
            {appaPaw(12, 52, -4)}
            <g className="wm-pawx" style={{ '--i': 0 } as CSSProperties}>{appaPaw(46, 34.5, 5)}</g>
            <g className="wm-pawx" style={{ '--i': 1 } as CSSProperties}>{appaPaw(12, 17, -3)}</g>
            <g className="wm-pawx" style={{ '--i': 2 } as CSSProperties}>{appaPaw(46, -0.5, 6)}</g>
            <g className="wm-pawx" style={{ '--i': 3 } as CSSProperties}>{appaPaw(12, -18, -5)}</g>
            <g className="wm-pawx" style={{ '--i': 4 } as CSSProperties}>{appaPaw(46, -35.5, 4)}</g>
        </>
    ),

    // telescope on a tripod, one star
    telescope: (
        <>
            <g transform="rotate(-25 32 32)">
                <rect x="6" y="28" width="7" height="6" rx="1.5" />
                <rect x="13" y="26" width="26" height="10" rx="2" />
                <rect x="39" y="23.5" width="11" height="15" rx="2" />
                <path d="M24 26 V36 M45 23.5 V38.5" className="d" />
            </g>
            <path d="M30 38 L20 59 M30 38 L41 59 M30 38 V59" />
            <path d="M53 9 l1.7 4.3 4.3 1.7 -4.3 1.7 -1.7 4.3 -1.7 -4.3 -4.3 -1.7 4.3 -1.7 z" className="w" />
        </>
    ),

    // atom: three orbits, one electron in the warm colour
    atom: (
        <>
            <ellipse cx="32" cy="32" rx="24" ry="9.5" />
            <ellipse cx="32" cy="32" rx="24" ry="9.5" transform="rotate(60 32 32)" />
            <ellipse cx="32" cy="32" rx="24" ry="9.5" transform="rotate(120 32 32)" />
            <circle cx="32" cy="32" r="3" fill="currentColor" stroke="none" />
            <circle cx="56" cy="32" r="2.5" fill="currentColor" stroke="none" />
            <circle cx="44" cy="52.8" r="2.5" fill="currentColor" stroke="none" />
            <circle cx="20" cy="52.8" r="2.7" className="w" />
        </>
    ),

    // Schrödinger's box. Hover: the cat peeks out. Click: the cat is snipped into view for a few seconds (click again to hide it, or let it hide itself):
    // alive the first time, dead the next, alive again after that. The dead cat has X eyes, and the ? turns into a skull (or, the next time, a poison bottle). A quip comes with each.
    box: (
        <>
            <g className="wm-cat">
                <path d="M27 17 V7.5 L33 12.2 Q36 11.4 39 12.2 L45 7.5 V17" />
                <g className="cat-eyes">
                    <circle cx="33" cy="14.6" r="0.9" fill="currentColor" stroke="none" />
                    <circle cx="39" cy="14.6" r="0.9" fill="currentColor" stroke="none" />
                </g>
                <path className="cat-x" d="M31.8 13.4 l2.4 2.4 M34.2 13.4 l-2.4 2.4 M37.8 13.4 l2.4 2.4 M40.2 13.4 l-2.4 2.4" strokeWidth="1.1" />
                <path d="M23 15 L29 15.8 M49 15 L43 15.8" className="d" />
            </g>
            <rect x="10" y="27" width="36" height="28" rx="1.5" />
            <path d="M10 27 L20 17 H56 L46 27 Z" />
            <path d="M46 27 L56 17 V45 L46 55" />
            <text className="box-q" x="28" y="47" textAnchor="middle" fontSize="17" fontWeight="500" opacity="0.75" {...T}>?</text>
            <g className="box-skull">
                <path d="M20.5 40 Q20.5 31.5 28 31.5 Q35.5 31.5 35.5 40 Q35.5 43 33 44 V48 H23 V44 Q20.5 43 20.5 40 Z" />
                <circle cx="24.6" cy="39.6" r="2.4" fill="currentColor" stroke="none" />
                <circle cx="31.4" cy="39.6" r="2.4" fill="currentColor" stroke="none" />
                <path d="M28 42.4 l-1.4 2.4 h2.8 z" fill="currentColor" stroke="none" />
                <path d="M25.5 45.5 V48 M28 45.5 V48 M30.5 45.5 V48" strokeWidth="1" />
            </g>
            <g className="box-bottle">
                <path d="M24.5 36 V32 H31.5 V36 Q35.5 38 35.5 43 V49 Q35.5 52 32.5 52 H23.5 Q20.5 52 20.5 49 V43 Q20.5 38 24.5 36 Z" />
                <rect x="25.2" y="29" width="5.6" height="3" rx="0.8" className="w" />
                <path d="M24 44 l8 6 M32 44 l-8 6" strokeWidth="1.3" />
                <circle cx="28" cy="40.6" r="1.6" fill="currentColor" stroke="none" />
            </g>
        </>
    ),

    // Feynman diagram: it draws itself as it scrolls in
    feynman: (
        <>
            <path className="wm-draw" pathLength="1" d="M7 9 L27 31" />
            <path className="wm-draw" pathLength="1" d="M7 55 L27 33" />
            <path className="wm-draw" pathLength="1" d="M29 32 q2 -5.5 4 0 t4 0 t4 0 t4 0" />
            <path className="wm-draw" pathLength="1" d="M45 32 L58 12" />
            <path className="wm-draw" pathLength="1" d="M45 32 L58 52" />
            <circle cx="28" cy="32" r="2.4" className="w" />
            <circle cx="45" cy="32" r="2.4" className="w" />
            <path d="M15 19 l-4 .2 1.8 -3.8 z M15 45 l-4 -.2 1.8 3.8 z M52 21 l-.2 4 3.6 -2 z M52 43 l-.2 -4 3.6 2 z" className="d" />
        </>
    ),

    // Aang's glider: the site's own (open) glider from the scenery art, resting tipped to the right. Click it: a dotted figure-8 appears, the glider flies it
    // (turning to face the way it is going), the path fades again, and it lands back in its place, still tipped to the right
    glider: (
        <>
            <path className="wm-glpath" d={FIG8} />
            <g className="wm-glflyer"><Glider open x={32} y={53.7} s={0.62} /></g>
        </>
    ),

    // Fire Nation emblem, after the reference image: a round dark-rimmed disc holding the symbol traced from that image (a tall central flame and two thinner flames rising out of a deep bowl,
    // split by two gaps, the right one ending in a small curl), recoloured in flame orange. Click it: the emblem burns (after the reference bonfire art): a ring of layered flames (red, orange, yellow) all the way round it, tallest at the top, each swaying from its base;
    // sparks lift off and a dotted golden ribbon curls up above it all.
    firenation: (
        <>
            <g className="fn-fire">
                {FIRE_NATION_BONFIRE.map(({ cls, d, x, y, r, sx, i }, n) => (
                    <g key={n} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${sx} 1)`}>
                        <path d={d} className={`wm-bf ${cls}`} style={{ '--i': i } as CSSProperties} />
                    </g>
                ))}
            </g>
            <path d={FIRE_NATION_SMOKE} className="fn-smoke" />
            <g className="fn-embers">
                {FIRE_NATION_SPARKS.map(([ex, ey, x0, y0, r], i) => (
                    <circle key={i} cx={x0} cy={y0} r={r} className={`wm-ember${i % 3 === 1 ? ' wm-ember--y' : ''}`} style={{ '--ex': `${ex}px`, '--ey': `${ey}px`, '--i': i } as CSSProperties} />
                ))}
            </g>
            <circle cx="32" cy="32" r="31" className="fn-rim" stroke="none" />
            <circle cx="32" cy="32" r="29" className="fn-disc" stroke="none" />
            <g transform="translate(32 32) scale(0.155) translate(-200 -200)">
                <path d={FIRE_NATION_SYMBOL} className="fn-flame" stroke="none" fillRule="evenodd" />
            </g>
        </>
    ),

    // Earth Kingdom emblem, after the reference emblem: a thin gold rim round a dark olive disc, a rounded olive-gold square holding a dark circle, and a small rounded square at the centre. Click it: the emblem stomps, cracks run out
    // across the ground all round it, faceted rocks burst up from behind it like earthbending, loose chunks lift off and hang in the air, dust puffs out, and then it all settles back
    earthkingdom: (
        <>
            <g className="ek-cracks">
                {EK_CRACKS.map((d, i) => (
                    <g key={i}>
                        <path d={d} pathLength={1} className="ek-crack-bg" style={{ '--i': i } as CSSProperties} />
                        <path d={d} pathLength={1} className="ek-crack" style={{ '--i': i } as CSSProperties} />
                    </g>
                ))}
            </g>
            <g className="ek-rocks">
                {EK_ROCKS.map(([a, sc, tall], i) => {
                    const rad = (a * Math.PI) / 180
                    const [body, lit, shade] = tall ? ROCK_TALL : ROCK_STUB
                    return (
                        <g key={i} transform={`translate(${(32 + 25 * Math.sin(rad)).toFixed(1)} ${(32 - 25 * Math.cos(rad)).toFixed(1)}) rotate(${(a * 0.85).toFixed(1)}) scale(${sc})`}>
                            <g className="ek-rock" style={{ '--i': i } as CSSProperties}>
                                <path d={body} className="ek-rock-body" />
                                <path d={lit} className="ek-rock-lit" />
                                <path d={shade} className="ek-rock-shade" />
                            </g>
                        </g>
                    )
                })}
            </g>
            <g className="ek-chunks">
                {EK_CHUNKS.map(([a, sz, fx, fy, fr], i) => {
                    const rad = (a * Math.PI) / 180
                    return (
                        <g key={i} transform={`translate(${(32 + 27 * Math.sin(rad)).toFixed(1)} ${(32 - 27 * Math.cos(rad)).toFixed(1)}) scale(${sz})`}>
                            <g className="ek-chunk" style={{ '--fx': `${fx}px`, '--fy': `${fy}px`, '--fr': `${fr}deg`, '--i': i } as CSSProperties}>
                                <path d="M-2.5 0.5 L-1 -2.6 L2.4 -1.8 L2.9 1.4 L-0.4 2.8 Z" className="ek-rock-body" />
                                <path d="M-1 -2.6 L2.4 -1.8 L0.2 0.2 Z" className="ek-rock-lit" />
                            </g>
                        </g>
                    )
                })}
            </g>
            <g className="ek-dusts">
                {EK_DUST.map(([a, sz, dx, dy], i) => {
                    const rad = (a * Math.PI) / 180
                    return <circle key={i} cx={(32 + 30 * Math.sin(rad)).toFixed(1)} cy={(32 - 30 * Math.cos(rad)).toFixed(1)} r={sz} className="ek-dust" style={{ '--ex': `${dx}px`, '--ey': `${dy}px`, '--i': i } as CSSProperties} />
                })}
            </g>
            <g className="ek-emblem">
                <circle cx="32" cy="32" r="30" className="ek-gold" stroke="none" />
                <circle cx="32" cy="32" r="28.7" className="ek-disc" stroke="none" />
                <rect x="13.4" y="13.4" width="37.2" height="37.2" rx="3.3" className="ek-plate" stroke="none" />
                <circle cx="32" cy="32" r="15.2" className="ek-disc" stroke="none" />
                <rect x="27.9" y="27.9" width="8.2" height="8.2" rx="1" className="ek-plate" stroke="none" />
            </g>
        </>
    ),

    // Air Nomads emblem, after the reference image: a round silver-rimmed disc of slate blue with the pale Air Nomads swirl (one spiral arm winding in from a thin tip to a round centre, the dark
    // arm ending in a small hook). Click it: the swirl spins a full turn while the emblem lifts and settles, wind streaks sweep round it one after another and little puffs of air blow outwards.
    airnomads: (
        <>
            <g className="an-streaks">
                {AN_STREAK_PATHS.map((d, i) => (
                    <g key={i}>
                        <path d={d} pathLength={1} className="an-streak-bg" style={{ '--i': i } as CSSProperties} />
                        <path d={d} pathLength={1} className="an-streak" style={{ '--i': i } as CSSProperties} />
                    </g>
                ))}
            </g>
            <g className="an-puffs">
                {AN_PUFFS.map(([a, r, sz, dx, dy], i) => {
                    const rad = (a * Math.PI) / 180
                    return <circle key={i} cx={(32 + r * Math.sin(rad)).toFixed(1)} cy={(32 - r * Math.cos(rad)).toFixed(1)} r={sz} className="an-puff" style={{ '--ex': `${dx}px`, '--ey': `${dy}px`, '--i': i } as CSSProperties} />
                })}
            </g>
            <g className="an-emblem">
                <circle cx="32" cy="32" r="31" className="an-rim" stroke="none" />
                <circle cx="32" cy="32" r="29.8" className="an-disc" stroke="none" />
                <g className="an-swirl">
                    <g transform="translate(32 32) scale(0.155) translate(-200 -200)">
                        <path d={AN_SWIRL} className="an-pale" stroke="none" />
                        <circle cx="192" cy="214" r="62" className="an-pale" stroke="none" />
                        <path d={AN_HOOK} className="an-hook" />
                    </g>
                </g>
            </g>
        </>
    ),

    // Water Tribe emblem, after the reference image: a round disc of soft blue inside a navy ring and a thin light-blue rim; a navy circle (cut off by the ring on the right) holding three waves,
    // and the crescent it leaves on the left. Click it: the waves flow sideways, the emblem squashes like a splash, ripples spread out round it and droplets leap off and fall back.
    watertribe: (
        <>
            <g className="wt-ripples">
                {[0, 1, 2].map(i => <circle key={i} cx="32" cy="32" r="31" className="wt-ripple" style={{ '--i': i } as CSSProperties} />)}
            </g>
            <g className="wt-drops">
                {WT_DROPS.map(([a, dx, dy], i) => {
                    const rad = (a * Math.PI) / 180
                    return (
                        <g key={i} transform={`translate(${(32 + 30 * Math.sin(rad)).toFixed(1)} ${(32 - 30 * Math.cos(rad)).toFixed(1)})`}>
                            <path d="M0 -2.8 C1.7 -0.7 2.2 0.6 2.2 1.3 A2.2 2.2 0 0 1 -2.2 1.3 C-2.2 0.6 -1.7 -0.7 0 -2.8 Z" className="wt-drop" style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, '--i': i } as CSSProperties} />
                        </g>
                    )
                })}
            </g>
            <g className="wt-emblem">
                <defs>
                    <clipPath id="wt-clip-disc"><circle cx="200" cy="200" r="176" /></clipPath>
                    <clipPath id="wt-clip-circle"><circle cx="254" cy="200" r="135" /></clipPath>
                </defs>
                <g transform="translate(32 32) scale(0.155) translate(-200 -200)">
                    <circle cx="200" cy="200" r="200" className="wt-rim" stroke="none" />
                    <circle cx="200" cy="200" r="189" className="wt-navy" stroke="none" />
                    <circle cx="200" cy="200" r="176" className="wt-disc" stroke="none" />
                    <g clipPath="url(#wt-clip-circle)">
                        <g className="wt-flow">
                            {WT_WAVES.map((d, i) => <path key={i} d={d} className="wt-wave" />)}
                        </g>
                    </g>
                    <g clipPath="url(#wt-clip-disc)">
                        <circle cx="254" cy="200" r="135" className="wt-outline" />
                    </g>
                </g>
            </g>
        </>
    ),

    // the Marauder's Map: footprints along a dotted path, one step at a time
    footprints: (
        <>
            <path d="M8 57 Q24 50 30 38 T57 8" strokeDasharray="1 5" opacity="0.55" />
            {[0.1, 0.3, 0.5, 0.7, 0.9].map((t, i) => {
                const side = i % 2 ? 1 : -1
                const x = 8 + 49 * t + side * 4.2
                const y = 57 - 49 * t + side * 4.2
                return (
                    <g key={i} className="wm-step" style={{ '--i': i } as CSSProperties} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(42) scale(1.25)`}>
                        <path d="M0 3.8 Q-3 3 -3 -0.5 Q-3 -3.8 0 -3.8 Q3 -3.8 3 -0.5 Q3 3 0 3.8 Z" className="w" />
                        <ellipse cx="0" cy="-6.4" rx="1.7" ry="1.4" />
                    </g>
                )
            })}
        </>
    ),

    // Bill Cipher: the site's own figure (brick triangle, eye, top hat, cane), scaled to the box
    bill: <BillCipher x={32} y={46} s={0.86} />,

    // the Konami code as keycaps: ↑ ↑ ↓ ↓ ← → ← → B A (the cue that sits beside the hidden Game Boy)
    konami: (
        <g transform="translate(2 0)">
            <rect x="23" y="3" width="14" height="14" rx="3" />
            <rect x="7" y="19" width="14" height="14" rx="3" />
            <rect x="23" y="19" width="14" height="14" rx="3" />
            <rect x="39" y="19" width="14" height="14" rx="3" />
            <path d="M30 6.5 L25.2 13 H34.8 Z" className="w" />
            <path d="M10.4 26 L17.6 21.8 V30.2 Z" className="w" />
            <path d="M30 30.6 L25.2 23.2 H34.8 Z" className="w" />
            <path d="M49.6 26 L42.4 21.8 V30.2 Z" className="w" />
            <circle cx="18" cy="49" r="8" />
            <circle cx="42" cy="49" r="8" />
            <text x="18" y="52.4" textAnchor="middle" fontSize="9.6" fontWeight="600" {...T}>B</text>
            <text x="42" y="52.4" textAnchor="middle" fontSize="9.6" fontWeight="600" {...T}>A</text>
        </g>
    ),

    // a question mark
    question: (
        <>
            <path d="M21 22 Q21 9 32.5 9 Q45 9 45 21 Q45 29 37 34 Q32.5 37 32.5 43" strokeWidth="3.2" />
            <circle cx="32.5" cy="54" r="2.8" fill="currentColor" stroke="none" />
            <path d="M50 8 l1 2.4 2.4 1 -2.4 1 -1 2.4 -1 -2.4 -2.4 -1 2.4 -1 z" className="w" />
        </>
    ),
}

/** the UV (blacklight) flashlight that replaces the cursor inside the blacklight zone (About › Inspiration, 404): a slim dark torch with a ridged grip, a flared head and a glowing violet lens.
 *  Drawn in its own 48 × 48 box, handle running down-right; the lens centre (8,24) is the pointer position. */
export function TorchArt() {
    return (
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <g transform="rotate(45 8 24)">
                <path d="M8 16.5 L19 20.5 V27.5 L8 31.5 Z" fill="#2b2340" />
                <rect x="19" y="21" width="23" height="6" rx="2.6" fill="#2b2340" />
                <path d="M26 21.4 V26.6 M29 21.4 V26.6 M32 21.4 V26.6 M35 21.4 V26.6" strokeWidth="1" opacity="0.7" />
                <rect x="21" y="18.4" width="5" height="2.6" rx="1" fill="#6b4fd8" stroke="none" />
                <ellipse cx="8" cy="24" rx="2.2" ry="6.4" fill="#c8a4ff" stroke="#8f63ff" />
                <ellipse cx="7.4" cy="22" rx="0.8" ry="2" fill="#fff" stroke="none" opacity="0.8" />
            </g>
        </svg>
    )
}

/** the magnifying glass that replaces the cursor over a hidden bug: the very same lens as the bug's own svg (64-unit box, lens centre 27,27) */
export function LensArt() {
    return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="27" cy="27" r="20" fill="rgba(160,215,245,0.3)" />
            <path d="M41.6 41.6 L58 58" strokeWidth="4.6" />
            <path d="M15 17 Q19 11 26 10" strokeWidth="1.2" opacity="0.6" />
        </svg>
    )
}