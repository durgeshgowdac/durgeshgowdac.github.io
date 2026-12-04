'use client'
import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
  const m = window.matchMedia(QUERY)
  m.addEventListener('change', onChange)
  return () => m.removeEventListener('change', onChange)
}

/** true while the visitor prefers reduced motion — scenes then render a still frame instead of their SMIL clock */
export function useReducedMotion() {
  // server (and the first hydration pass): false, exactly as before; the client value follows right after
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
}
