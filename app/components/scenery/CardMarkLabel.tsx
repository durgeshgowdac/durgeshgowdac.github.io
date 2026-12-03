'use client'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

/**
 * The mark in the corner of an About card, as a real button with a small label: its name and a one-line hint (a short description, or a joke
 * that belongs to both the drawing and the card). Same behaviour and look as the ElementMarksPicker label on the hackathon cards.
 *
 * A mouse opens the label on hover; a tap (or a click, or Tab to the button) opens it too, and tapping the mark again, tapping anywhere else,
 * pressing Esc or waiting a few seconds on touch closes it. Hover alone is all a `title` tooltip gave, and a phone has no hover.
 *
 * Takes already-drawn marks, so it knows nothing about Pokémon or Gravity Falls; AboutCardIcon does the drawing. Both worlds stay in the DOM
 * and crossfade (.scene-nature / .scene-space), and only the visible one can be tapped or tabbed to. Styles: .card-mark-* in styles/about.css.
 */

type Mark = { key: 'nature' | 'space'; name: string; hint: string; icon: ReactNode }

const TOUCH_LABEL_MS = 4500

export default function CardMarkLabel({ marks }: { marks: Mark[] }) {
  const root = useRef<HTMLDivElement>(null)
  const lastPointer = useRef('mouse')
  const [active, setActive] = useState<Mark['key'] | null>(null)
  const id = useId()

  // touch has no "pointer left", so close on a tap elsewhere / Esc, and let a touch label time out
  useEffect(() => {
    if (!active) return
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setActive(null) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setActive(null) }
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', esc)
    const timer = lastPointer.current === 'mouse' ? undefined : window.setTimeout(() => setActive(null), TOUCH_LABEL_MS)
    return () => {
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', esc)
      if (timer) window.clearTimeout(timer)
    }
  }, [active])

  return (
    <div className="card-mark-wrap" ref={root}>
      {marks.map(m => (
        <button
          key={m.key}
          type="button"
          className={`card-mark-btn scene-${m.key}`}
          data-on={active === m.key || undefined}
          aria-label={`${m.name}: ${m.hint}`}
          onPointerDown={e => { lastPointer.current = e.pointerType }}
          onPointerEnter={e => { if (e.pointerType === 'mouse') setActive(m.key) }}
          onPointerLeave={e => { if (e.pointerType === 'mouse') setActive(a => (a === m.key ? null : a)) }}
          // keyboard focus only: a tap also focuses the button on some phones, and that must not fight the tap's own toggle
          onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setActive(m.key) }}
          onBlur={() => setActive(a => (a === m.key ? null : a))}
          onClick={e => {
            const mouse = e.detail > 0 && lastPointer.current === 'mouse'   // hover already opened it: a click keeps it open
            setActive(a => (mouse ? m.key : a === m.key ? null : m.key))
          }}
        >
          {m.icon}
          {active === m.key && (
            <span id={`${id}-${m.key}`} className="card-mark-label" aria-hidden="true">
              <strong>{m.name}</strong>
              <span>{m.hint}</span>
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
