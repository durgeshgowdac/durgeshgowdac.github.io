/**
 * Geometry for the loading spinner's centre owl, traced from the owl reference picture and kept in that picture's own pixel coordinates (428 × 533),
 * so every point can be checked against it. OWL_TRANSFORM scales it into the 100 × 130 box the component draws in.
 * The owl is symmetric about x = 205: a symmetric outline is written as its LEFT half only (from a point on the axis to another point on the axis)
 * and symPath mirrors it back up the right side. Segments are [x, y] (a line) or [x1, y1, x2, y2, x, y] (a cubic curve).
 */
type Seg = number[]

const AXIS = 205
const MID = AXIS * 2   // mirroring x gives MID - x

function symPath(start: [number, number], segs: Seg[]): string {
    const pts: [number, number][] = [start]
    segs.forEach((s) => pts.push([s[s.length - 2], s[s.length - 1]]))
    let d = `M${start[0]} ${start[1]}`
    segs.forEach((s) => { d += s.length === 2 ? `L${s[0]} ${s[1]}` : `C${s.join(' ')}` })
    for (let i = segs.length - 1; i >= 0; i--) {
        const s = segs[i], p0 = pts[i]
        d += s.length === 2
            ? `L${MID - p0[0]} ${p0[1]}`
            : `C${MID - s[2]} ${s[3]} ${MID - s[0]} ${s[1]} ${MID - p0[0]} ${p0[1]}`
    }
    return d + 'Z'
}

/** maps the picture's pixels into a 100 × 130 box (scale 0.27, axis at x = 50, top of the head at y = 2) */
export const OWL_TRANSFORM = `translate(50 2) scale(0.27) translate(${-AXIS} -35)`
/** the mirror image about the axis, for the right-hand copy of a left-hand part */
export const OWL_MIRROR = `translate(${MID} 0) scale(-1 1)`

/** the dark head: a flat-topped, six-sided crown that slopes out to the shoulders and carries on down as the two wings */
export const OWL_HEAD = symPath([AXIS, 35], [
    [170, 35, 135, 37, 108, 45],
    [88, 72, 66, 115, 48, 162],
    [32, 190, 22, 215, 22, 242],
    [21, 292, 38, 345, 82, 392],
    [100, 408, 120, 419, 138, 427],
    [AXIS, 395],
])

/** the darker tan body behind everything: it shows as the thin crescent under the face, as the neck between the wings and as the forked fish tail */
export const OWL_BODY = symPath([AXIS, 120], [
    [50, 163],
    [138, 427],
    [163, 462],
    [136, 513],
    [160, 500, 185, 495, AXIS, 495],
])

/** the left wing (the right one is this, mirrored): a dark leaf from the shoulder to a point beside the tail, its inner edge bowing in toward the neck */
export const OWL_WING =
    'M48 162 L170 293 C177 305 176 332 168 358 C160 390 150 410 138 427 ' +
    'C120 419 100 408 82 392 C38 345 21 292 22 242 C22 215 32 190 48 162Z'

/** the light tan face: a shield with two rounded top corners, a dark brow notch between them and a rounded chin */
export const OWL_FACE = symPath([AXIS, 120], [
    [165, 95, 135, 76, 114, 62],
    [106, 57, 98, 62, 94, 72],
    [80, 100, 66, 135, 57, 160],
    [55, 168, 58, 172, 66, 178],
    [120, 210, 160, 270, AXIS, 276],
])

/** the brow: one straight line from the notch down to the beak */
export const OWL_BROW = `M${AXIS} 120 L${AXIS} 173`

/** the left eye (the right one is this, mirrored): a leaf with a pointed outer corner and a pointed inner corner */
export const OWL_EYE = 'M81 124 C92 106 118 104 138 118 C158 134 172 160 173 179 C156 188 128 188 108 176 C90 162 80 140 81 124Z'

/** the beak: a rounded teardrop on the axis */
export const OWL_BEAK = symPath([AXIS, 175], [
    [190, 177, 180, 192, 182, 208],
    [185, 225, 195, 242, AXIS, 255],
])
