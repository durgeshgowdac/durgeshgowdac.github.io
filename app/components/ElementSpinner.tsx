import type { CSSProperties } from 'react'
import { NATURE, SPACE } from '@/app/components/CardElementMarks'
import { NatureCenterMark } from '@/app/components/CenterMarks'
import SpinnerOwl from '@/app/components/SpinnerOwl'
import '@/app/styles/element-marks.css'

/**
 * The loading indicator: the same four marks as the hackathon cards, riding a slowly turning ring and staying upright as they go,
 * with one big mark held still at the centre of the ring (Nature: the combined Avatar element mark; Space: the owl, see SpinnerOwl, which sits outside the turning ring).
 * Nature shows the four Avatar elements, Space the four Owl House glyphs, crossfaded with the theme like every other scene.
 * Announced to screen readers as a polite status; the caption stays visible, so it still reads as "loading" when motion is reduced.
 */
export default function ElementSpinner({ label = 'Loading' }: { label?: string }) {
    const sets = [['nature', NATURE], ['space', SPACE]] as const
    return (
        <div className="element-spinner" role="status" aria-live="polite">
            <div className="element-spinner-ring" aria-hidden="true">
                {sets.map(([key, list]) => (
                    <div key={key} className={`element-spinner-set scene-${key}`}>
                        {list.map(({ name, Mark }, i) => (
                            <span key={name} className="element-spinner-mark" style={{ '--i': i } as CSSProperties}>
                                <svg viewBox="0 0 24 24"><Mark /></svg>
                            </span>
                        ))}
                    </div>
                ))}
            </div>
            <div className="element-spinner-center" aria-hidden="true">
                <div className="element-spinner-core scene-nature"><NatureCenterMark /></div>
            </div>
            <SpinnerOwl />
            <span className="element-spinner-label">{label}</span>
        </div>
    )
}