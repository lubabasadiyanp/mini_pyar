// Keeps the workspace across a browser refresh. sessionStorage is cleared when the tab closes.
import type { AggregationJob, Conformer } from '../types/molecular'
import type { XtbSnapshot } from './useXtbOptimization'

const KEY = 'pyar-session-v1'

export type Session = {
  screen: 'landing' | 'upload' | 'overview' | 'conformers' | 'aggregation' | 'optimization'
  input: { name: string; text: string } | null
  conformers: Conformer[]
  selectedId: string
  tab: '3d' | 'analytics'
  conformerError: string
  conformerRunning: boolean
  aggregateSize: number
  orientations: number
  aggregationJob: AggregationJob | null
  aggregationSelectedId: string
  aggregationError: string
  aggregationStarting: boolean
  jobStartedAt: number
  showSetup: boolean
  xtb: XtbSnapshot
}

export function loadSession(): Session | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Session | null
    return saved && Array.isArray(saved.conformers) && saved.xtb ? saved : null
  } catch {
    return null
  }
}

// Returns false when the browser could not store everything, so the user can be told.
export function saveSession(session: Session): boolean {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(session))
    return true
  } catch {
    try {
      // Too large: keep the structure and the page, drop the results.
      const empty = { ...session, conformers: [], aggregationJob: null, xtb: { ...session.xtb, result: null } }
      sessionStorage.setItem(KEY, JSON.stringify(empty))
    } catch {
      // Storage is unavailable; the app still works without it.
    }
    return false
  }
}
