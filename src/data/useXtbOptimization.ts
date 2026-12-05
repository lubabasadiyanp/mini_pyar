// State lives above the page so a run and its result survive navigation.
import { useRef, useState } from 'react'
import { API_BASE_URL } from '../api'
import { useFileText } from './useFileText'

export type XtbResult = { filename: string; energy: number; xyz: string }

export type XtbSnapshot = {
  other: { name: string; text: string } | null
  charge: string
  uhf: string
  gfn: string
  running: boolean
  error: string
  result: XtbResult | null
}

function safeBackendMessage(payload: unknown): string | undefined {
  if (!payload || typeof payload !== 'object' || !('detail' in payload)) return
  const detail = (payload as { detail?: unknown }).detail
  if (typeof detail !== 'string') return
  return detail.replace(/(?:\/(?:home|tmp|var|usr|opt|workspace)\/|[A-Za-z]:\\)[^\s,;'"]+/g, '[path]')
}

function isValidXyz(content: string): boolean {
  const lines = content.trim().split(/\r?\n/)
  const count = Number(lines[0]?.trim())
  if (!Number.isInteger(count) || count < 1 || lines.length < count + 2) return false
  return lines.slice(2, count + 2).every((line) => {
    const parts = line.trim().split(/\s+/)
    return parts.length >= 4 && /^[A-Za-z]{1,3}$/.test(parts[0]) && parts.slice(1, 4).every((value) => value !== '' && Number.isFinite(Number(value)))
  })
}

export function useXtbOptimization(uploadedFile: File | null, saved?: XtbSnapshot) {
  const [otherFile, setOtherFile] = useState<File | null>(() => (saved?.other ? new File([saved.other.text], saved.other.name) : null))
  const [charge, setCharge] = useState(saved?.charge ?? '0')
  const [uhf, setUhf] = useState(saved?.uhf ?? '0')
  const [gfn, setGfn] = useState(saved?.gfn ?? '2')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [error, setError] = useState(saved?.running ? 'The page was reloaded while the optimization was running, so its result was lost. Run it again.' : saved?.error ?? '')
  const [result, setResult] = useState<XtbResult | null>(saved?.result ?? null)
  const otherText = useFileText(otherFile)
  const run = useRef(0)
  const file = otherFile ?? uploadedFile

  const reset = () => {
    run.current += 1
    setOtherFile(null)
    setStartedAt(null)
    setError('')
    setResult(null)
  }

  const chooseFile = (next: File | null) => {
    setOtherFile(next)
    setResult(null)
    setError('')
  }

  const optimize = async () => {
    if (startedAt !== null) return
    setError('')
    setResult(null)
    if (!file || !file.name.toLowerCase().endsWith('.xyz')) { setError('Choose a file with the .xyz extension.'); return }
    const integer = (value: string) => /^-?\d+$/.test(value) && Number.isSafeInteger(Number(value))
    if (!integer(charge) || !integer(uhf)) { setError('Charge and UHF must be valid whole numbers.'); return }
    if (!['0', '1', '2', '3'].includes(gfn)) { setError('Choose a supported method.'); return }

    const current = ++run.current
    const isStale = () => current !== run.current
    setStartedAt(Date.now())
    try {
      let content: string
      try { content = await file.text() } catch (reason) { throw new Error('Could not read the selected XYZ file.', { cause: reason }) }
      if (!isValidXyz(content)) throw new Error('The selected file does not contain a valid XYZ atom count and coordinate rows.')
      const form = new FormData()
      form.append('file', file)
      form.append('charge', charge)
      form.append('uhf', uhf)
      form.append('gfn', gfn)
      const response = await fetch(`${API_BASE_URL}/api/run-xtb-optimization`, { method: 'POST', body: form })
      let payload: unknown
      try { payload = await response.json() } catch (reason) { throw new Error('The optimization service returned an unreadable response.', { cause: reason }) }
      if (!response.ok) throw new Error(safeBackendMessage(payload) || `Optimization failed (HTTP ${response.status}).`)
      if (!payload || typeof payload !== 'object') throw new Error('The optimization service returned an invalid response.')
      const data = payload as Partial<XtbResult> & { status?: string }
      if (data.status !== 'success' || typeof data.filename !== 'string' || typeof data.energy !== 'number' || !Number.isFinite(data.energy) || typeof data.xyz !== 'string' || !data.xyz.trim()) {
        throw new Error('The optimization service returned incomplete results.')
      }
      if (!isStale()) setResult({ filename: data.filename, energy: data.energy, xyz: data.xyz })
    } catch (reason) {
      if (!isStale()) setError(reason instanceof TypeError ? 'Could not reach the optimization service. Check that the backend is running and try again.' : reason instanceof Error ? reason.message : 'Optimization failed. Please try again.')
    } finally {
      if (!isStale()) setStartedAt(null)
    }
  }

  const snapshot: XtbSnapshot = {
    other: otherFile && otherText !== null ? { name: otherFile.name, text: otherText } : null,
    charge, uhf, gfn, running: startedAt !== null, error, result,
  }

  return { snapshot, file, isUploadedFile: otherFile === null && file !== null, chooseFile, charge, setCharge, uhf, setUhf, gfn, setGfn, startedAt, error, result, optimize, reset }
}

export type XtbState = ReturnType<typeof useXtbOptimization>
