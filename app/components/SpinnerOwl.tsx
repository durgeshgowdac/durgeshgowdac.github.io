import { OWL_BEAK, OWL_BODY, OWL_BROW, OWL_EYE, OWL_FACE, OWL_HEAD, OWL_MIRROR, OWL_TRANSFORM, OWL_WING } from '@/app/components/spinnerOwlShapes'

/**
 * The owl at the centre of the Space-mode loading ring, redrawn from the owl reference: a flat, front-facing owl in four browns with a thin dark outline.
 * Layers, back to front: dark head and wings · darker tan body (crescent under the face, neck, forked tail) · the two wings, each with its own edge ·
 * light tan face shield with a brow line down to the beak · two leaf eyes · teardrop beak.
 * Colours are the --owl-* tokens in element-marks.css; the line is --mark-ink, the ink of the glyphs it sits among, in screen pixels (non-scaling) so it stays crisp at any size.
 * A soft golden glow sits behind and around it (see .element-spinner-owl in element-marks.css). It stays still inside the turning ring and only blinks now and then.
 */
export default function SpinnerOwl() {
    const ink = { stroke: 'var(--mark-ink)', strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const, vectorEffect: 'non-scaling-stroke' as const }
    const edge = { ...ink, strokeWidth: 1.4 }
    const fine = { ...ink, strokeWidth: 1.1 }
    return (
        <div className="element-spinner-owl scene-space" aria-hidden="true">
            <svg viewBox="0 0 100 130" focusable="false">
                <g transform={OWL_TRANSFORM}>
                    <path d={OWL_HEAD} fill="var(--owl-dark)" {...edge} />
                    <path d={OWL_BODY} fill="var(--owl-body)" {...edge} />
                    <path d={OWL_WING} fill="var(--owl-dark)" {...edge} />
                    <path d={OWL_WING} fill="var(--owl-dark)" {...edge} transform={OWL_MIRROR} />
                    <path d={OWL_FACE} fill="var(--owl-face)" {...edge} />
                    <path d={OWL_BROW} fill="none" {...fine} />
                    <path className="element-spinner-owl-eye" d={OWL_EYE} fill="var(--owl-eye)" {...fine} />
                    <g transform={OWL_MIRROR}>
                        <path className="element-spinner-owl-eye" d={OWL_EYE} fill="var(--owl-eye)" {...fine} />
                    </g>
                    <path d={OWL_BEAK} fill="var(--owl-eye)" {...fine} />
                </g>
            </svg>
        </div>
    )
}
