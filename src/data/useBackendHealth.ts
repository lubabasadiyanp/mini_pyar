import { useEffect, useState } from 'react'
import { API_BASE_URL } from '../api'

export type BackendHealth = 'checking' | 'online' | 'offline'

export function useBackendHealth(intervalMs = 10000) {
  const [health, setHealth] = useState<BackendHealth>('checking')
  useEffect(() => {
    let active = true
    let timer = 0
    const check = async () => {
      let next: BackendHealth = 'offline'
      try {
        const response = await fetch(`${API_BASE_URL}/api/health`, { signal: AbortSignal.timeout(4000) })
        const payload = await response.json() as { status?: string }
        if (response.ok && payload.status === 'ok') next = 'online'
      } catch { /* unreachable, timed out or unreadable: offline */ }
      if (!active) return
      setHealth(next)
      timer = window.setTimeout(() => { void check() }, intervalMs)
    }
    void check()
    return () => { active = false; window.clearTimeout(timer) }
  }, [intervalMs])
  return health
}
