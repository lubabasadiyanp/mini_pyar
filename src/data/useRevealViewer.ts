import { useCallback, useEffect, useRef, useState } from 'react'

// After a user picks a structure, bring the viewer on screen once it is ready.
// block: 'nearest' does nothing when the viewer is already fully visible.
export function useRevealViewer<T extends HTMLElement>(ready: boolean) {
  const ref = useRef<T>(null)
  const handled = useRef(0)
  const [requests, setRequests] = useState(0)

  useEffect(() => {
    if (!ready || requests === handled.current) return
    handled.current = requests
    // One frame later, so the new structure has been laid out.
    const frame = window.requestAnimationFrame(() => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ref.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'nearest' })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [ready, requests])

  const reveal = useCallback(() => setRequests((count) => count + 1), [])
  return [ref, reveal] as const
}
