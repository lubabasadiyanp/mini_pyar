import { useEffect, useRef, useState } from 'react'
import { AlertDialog } from '@astryxdesign/core/AlertDialog'
import { AppShell } from '@astryxdesign/core/AppShell'
import { Banner } from '@astryxdesign/core/Banner'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import PageFrame from './components/PageFrame'
import AppSidebar from './components/AppSidebar'
import type { Section } from './components/AppSidebar'
import XtbOptimization from './components/XtbOptimization'
import { AggregationResults, AggregationSetup } from './pages/AggregationPage'
import ConformerResultsPage from './pages/ConformerResultsPage'
import ConformerRunPage from './pages/ConformerRunPage'
import LandingPage from './pages/LandingPage'
import OverviewPage from './pages/OverviewPage'
import UploadDialog from './components/UploadDialog'
import { aggregationPercent } from './utils/aggregationProgress'
import { parseXyz } from './utils/parseXyz'
import { useBackendHealth } from './data/useBackendHealth'
import { useIsNarrow } from './data/useIsNarrow'
import { loadSession, saveSession } from './data/session'
import type { Session } from './data/session'
import { useXtbOptimization } from './data/useXtbOptimization'
import type { AggregationJob, Conformer, MoleculeInput } from './types/molecular'
import { API_BASE_URL, getAggregationJob, runAggregation } from './api'

type Screen = 'landing' | Section
type Loaded = { file: File; text: string; molecule: MoleculeInput }

function toLoaded(file: File, text: string): Loaded {
  const atoms = parseXyz(text)
  return { file, text, molecule: { filename: file.name, atomCount: atoms.length, atoms, geometrySource: 'uploaded-xyz' } }
}

// A damaged saved session is ignored and the app starts fresh.
function restore(): { session: Session; input: Loaded | null } | null {
  const session = loadSession()
  if (!session) return null
  try {
    return { session, input: session.input ? toLoaded(new File([session.input.text], session.input.name), session.input.text) : null }
  } catch {
    return null
  }
}

const lostRun = (name: string) => `The page was reloaded while ${name} was running, so its result was lost. Run it again.`

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export default function App() {
  const [restored] = useState(restore)
  const saved = restored?.session
  // Sessions save an open upload dialog as 'upload'.
  const [screen, setScreen] = useState<Screen>(!saved || saved.screen === 'upload' ? 'landing' : saved.screen)
  const [isUploadOpen, setUploadOpen] = useState(saved?.screen === 'upload')
  const [input, setInput] = useState<Loaded | null>(restored?.input ?? null)
  // A file change waiting for confirmation: a new file, or removal.
  const [pending, setPending] = useState<Loaded | 'remove' | null>(null)
  const [fileError, setFileError] = useState('')
  const [conformers, setConformers] = useState<Conformer[]>(saved?.conformers ?? [])
  const [requestedConformerCount, setRequestedConformerCount] = useState(5)
  const [showConformerSetup, setShowConformerSetup] = useState(false)
  const [selectedId, setSelectedId] = useState(saved?.selectedId ?? '')
  const [tab, setTab] = useState<'3d' | 'analytics'>(saved?.tab ?? '3d')
  const [conformerError, setConformerError] = useState(saved?.conformerRunning ? lostRun('the conformer analysis') : saved?.conformerError ?? '')
  const [conformerStartedAt, setConformerStartedAt] = useState<number | null>(null)
  const [aggregateSize, setAggregateSize] = useState(saved?.aggregateSize ?? 2)
  const [orientations, setOrientations] = useState(saved?.orientations ?? 4)
  const [aggregationJob, setAggregationJob] = useState<AggregationJob | null>(saved?.aggregationJob ?? null)
  const [aggregationSelectedId, setAggregationSelectedId] = useState(saved?.aggregationSelectedId ?? '')
  const [aggregationError, setAggregationError] = useState(saved?.aggregationStarting ? lostRun('aggregation startup') : saved?.aggregationError ?? '')
  const [aggregationStartedAt, setAggregationStartedAt] = useState<number | null>(null)
  const [jobStartedAt, setJobStartedAt] = useState(saved?.jobStartedAt ?? 0)
  const [showSetup, setShowSetup] = useState(saved?.showSetup ?? false)
  // Bumped whenever the input changes, so late responses for the old file are ignored.
  const inputVersion = useRef(0)
  const health = useBackendHealth()
  const isNarrow = useIsNarrow()
  const xtb = useXtbOptimization(input?.file ?? null, saved?.xtb)
  const [isSaveIncomplete, setSaveIncomplete] = useState(false)

  const molecule = input?.molecule ?? null
  const isAggregationActive = aggregationJob?.status === 'queued' || aggregationJob?.status === 'running'
  const jobId = aggregationJob?.job_id
  const jobStatus = aggregationJob?.status

  const xtbSnapshot = JSON.stringify(xtb.snapshot)
  useEffect(() => {
    const ok = saveSession({
      screen: isUploadOpen && screen === 'landing' ? 'upload' : screen, input: input ? { name: input.file.name, text: input.text } : null,
      conformers, selectedId, tab, conformerError, conformerRunning: conformerStartedAt !== null,
      aggregateSize, orientations, aggregationJob, aggregationSelectedId, aggregationError,
      aggregationStarting: aggregationStartedAt !== null, jobStartedAt, showSetup,
      xtb: JSON.parse(xtbSnapshot) as Session['xtb'],
    })
    // Reports the outcome of writing to browser storage.
    setSaveIncomplete(!ok)
  }, [screen, isUploadOpen, input, conformers, selectedId, tab, conformerError, conformerStartedAt, aggregateSize, orientations, aggregationJob, aggregationSelectedId, aggregationError, aggregationStartedAt, jobStartedAt, showSetup, xtbSnapshot])

  // Polls on every page so the sidebar status stays current.
  useEffect(() => {
    if (!jobId || jobStatus === 'completed' || jobStatus === 'failed') return
    let active = true
    let timer = 0
    const poll = async () => {
      try {
        const updated = await getAggregationJob(jobId)
        if (!active) return
        // Kept from moving backwards when older log lines scroll away.
        setAggregationJob((current) => {
          const previous = current?.job_id === updated.job_id ? current.progress : undefined
          const percent = aggregationPercent(updated, aggregateSize, orientations)
          return { ...updated, progress: percent === undefined ? previous : Math.max(percent, previous ?? 0) }
        })
        const candidate = updated.nodes.find((node) => node.id !== 'input')
        // The input is selected until a candidate arrives.
        const fallback = candidate ?? updated.nodes[0]
        setAggregationSelectedId((current) => {
          const exists = updated.nodes.some((node) => node.id === current)
          return exists && !(current === 'input' && candidate) ? current : fallback?.id ?? ''
        })
      } catch (reason) {
        if (active) {
          setAggregationJob((current) => current && current.job_id === jobId
            ? { ...current, status: 'failed', message: reason instanceof Error ? reason.message : 'Could not retrieve aggregation job status.' }
            : current)
        }
      }
      if (active) timer = window.setTimeout(() => { void poll() }, 1200)
    }
    timer = window.setTimeout(() => { void poll() }, 500)
    return () => { active = false; window.clearTimeout(timer) }
  }, [jobId, jobStatus, aggregateSize, orientations])

  const hasWork = conformers.length > 0 || aggregationJob !== null || xtb.result !== null
    || conformerStartedAt !== null || aggregationStartedAt !== null || xtb.startedAt !== null

  const applyInput = (next: Loaded | null) => {
    inputVersion.current += 1
    setInput(next)
    setPending(null)
    setFileError('')
    setConformers([])
    setShowConformerSetup(false)
    setShowConformerSetup(false)
    setSelectedId('')
    setConformerError('')
    setConformerStartedAt(null)
    setAggregationJob(null)
    setAggregationSelectedId('')
    setAggregationError('')
    setAggregationStartedAt(null)
    setShowSetup(false)
    xtb.reset()
  }

  const loadFile = async (file?: File) => {
    if (!file) return
    if (!file.name.toLowerCase().endsWith('.xyz')) { setFileError('Please choose a molecular file in XYZ format.'); return }
    try {
      const next = toLoaded(file, await file.text())
      setFileError('')
      if (hasWork) setPending(next)
      else applyInput(next)
    } catch (reason) {
      setFileError(reason instanceof Error ? reason.message : 'Could not read this XYZ file.')
    }
  }

  const removeFile = () => { if (hasWork) setPending('remove'); else applyInput(null) }

  const runConformerAnalysis = async () => {
    if (!input || conformerStartedAt !== null) return
    const version = inputVersion.current
    const isStale = () => version !== inputVersion.current
    setConformerError('')
    setConformerStartedAt(Date.now())
    try {
      const form = new FormData()
      form.append('file', input.file)
      form.append('num_conformers', String(requestedConformerCount))
      const response = await fetch(`${API_BASE_URL}/api/run-conformer-analysis`, { method: 'POST', body: form })
      let payload: unknown
      try {
        payload = await response.json()
      } catch (reason) {
        throw new Error('The conformer service returned an unreadable response.', { cause: reason })
      }
      if (!isRecord(payload)) throw new Error('PyAR returned an invalid conformer result.')
      if (!response.ok) {
        const detail = payload.detail
        const reason = typeof detail === 'string'
          ? detail
          : isRecord(detail)
            ? [detail.message, detail.stderr, detail.stdout].filter((value): value is string => typeof value === 'string').join('\n')
            : ''
        throw new Error(reason || 'PyAR conformer analysis failed.')
      }
      if (!Array.isArray(payload.conformers)) throw new Error('PyAR returned an invalid conformer result.')
      const actual: Conformer[] = payload.conformers.map((item: { id: string; rank: number; energy: number | null; backend_status: string; xyz: string }) => ({
        id: item.id, rank: item.rank, energy: item.energy ?? Number.NaN, label: `xTB ${item.backend_status}`, backendStatus: item.backend_status, xyz: item.xyz,
      }))
      if (actual.some((item) => !Number.isFinite(item.energy))) throw new Error('PyAR returned conformers without valid xTB energies.')
      if (actual.length === 0) throw new Error('PyAR completed, but no successful conformers were available to analyze.')
      if (isStale()) return
      setConformers(actual)
      setSelectedId(actual[0].id)
      setShowConformerSetup(false)
      setShowConformerSetup(false)
    } catch (reason) {
      if (!isStale()) setConformerError(reason instanceof TypeError ? 'Could not reach the conformer service. Check that the backend is running and try again.' : reason instanceof Error ? reason.message : 'Conformer analysis failed.')
    } finally {
      if (!isStale()) setConformerStartedAt(null)
    }
  }

  const submitAggregation = async () => {
    if (!input || aggregationStartedAt !== null) return
    const version = inputVersion.current
    const isStale = () => version !== inputVersion.current
    const startedAt = Date.now()
    setAggregationError('')
    setAggregationStartedAt(startedAt)
    try {
      const result = await runAggregation(input.file, aggregateSize, orientations)
      if (isStale()) return
      setJobStartedAt(startedAt)
      setAggregationJob(result)
      setAggregationSelectedId(result.nodes.find((node) => node.id !== 'input')?.id ?? result.nodes[0]?.id ?? '')
      setShowSetup(false)
    } catch (reason) {
      if (!isStale()) setAggregationError(reason instanceof Error ? reason.message : 'Aggregation could not be started.')
    } finally {
      if (!isStale()) setAggregationStartedAt(null)
    }
  }

  const confirmDialog = (
    <AlertDialog
      isOpen={pending !== null}
      onOpenChange={(isOpen) => { if (!isOpen) setPending(null) }}
      title={pending === 'remove' ? 'Remove file and clear results?' : 'Replace file and clear results?'}
      description="Conformer, aggregation and optimization results for the current file will be cleared. Calculations already running on the backend are not cancelled, and their results will not be shown. Download anything you want to keep first."
      actionLabel={pending === 'remove' ? 'Remove and clear' : 'Replace and clear'}
      onAction={() => { if (pending) applyInput(pending === 'remove' ? null : pending) }}
    />
  )

  const closeUpload = () => { setUploadOpen(false); setFileError('') }

  // Opens over whichever page is showing.
  const uploadDialog = (
    <UploadDialog
      isOpen={isUploadOpen}
      file={input?.file ?? null}
      molecule={molecule}
      error={fileError}
      onFileSelect={(file) => { void loadFile(file) }}
      onContinue={() => { closeUpload(); setScreen('overview') }}
      onRemove={removeFile}
      onClose={closeUpload}
    />
  )

  if (screen === 'landing') return <>
    <LandingPage onLaunch={() => setUploadOpen(true)} />
    {uploadDialog}
    {confirmDialog}
  </>

  const runs = [
    ...(conformerStartedAt !== null ? ['Conformers running'] : []),
    ...(aggregationStartedAt !== null ? ['Aggregation starting'] : []),
    ...(isAggregationActive ? [`Aggregation ${aggregationJob?.status}${aggregationJob?.progress === undefined ? '' : `, ${aggregationJob.progress}%`}`] : []),
    ...(xtb.startedAt !== null ? ['Optimization running'] : []),
  ]

  const openConformers = (target: '3d' | 'analytics') => { setTab(target); setScreen('conformers') }

  const page = () => {
    if (screen === 'optimization') return <XtbOptimization xtb={xtb} />
    if (screen === 'conformers') {
      return molecule && conformers.length > 0 && !showConformerSetup
        ? <ConformerResultsPage molecule={molecule} conformers={conformers} selectedId={selectedId} onSelect={setSelectedId} tab={tab} onTabChange={setTab} onNewAnalysis={() => { setConformerError(''); setShowConformerSetup(true) }} />
        : <ConformerRunPage file={input?.file ?? null} filename={molecule?.filename} startedAt={conformerStartedAt} error={conformerError} conformerCount={requestedConformerCount} onConformerCountChange={setRequestedConformerCount} onRun={() => { void runConformerAnalysis() }} />
    }
    if (screen === 'aggregation') {
      if (!molecule) return <PageFrame><EmptyState title="No file for aggregation" description="Upload an XYZ file from the sidebar" headingLevel={1} /></PageFrame>
      return aggregationJob && !showSetup
        ? <AggregationResults job={aggregationJob} inputFilename={molecule.filename} startedAt={jobStartedAt} selectedId={aggregationSelectedId} onSelect={setAggregationSelectedId} onNewJob={() => { setAggregationError(''); setShowSetup(true) }} />
        : <AggregationSetup
          file={input?.file ?? null} filename={molecule.filename} aggregateSize={aggregateSize} orientations={orientations}
          onAggregateSize={setAggregateSize} onOrientations={setOrientations}
          startedAt={aggregationStartedAt} error={aggregationError} onRun={() => { void submitAggregation() }}
          onViewResults={aggregationJob ? () => setShowSetup(false) : undefined}
        />
    }
    return <OverviewPage
      molecule={molecule} file={input?.file ?? null} conformerCount={conformers.length} hasAggregation={aggregationJob !== null}
      onConformers={() => openConformers('3d')} onAnalytics={() => openConformers('analytics')}
      onAggregation={() => setScreen('aggregation')} onOptimization={() => setScreen('optimization')}
    />
  }

  return (
    <AppShell
      height={isNarrow ? 'fill' : 'auto'}
      sideNav={
        <AppSidebar
          section={screen} onNavigate={setScreen}
          filename={molecule?.filename} atomCount={molecule?.atomCount}
          conformerCount={conformers.length} structureCount={aggregationJob?.nodes.filter((node) => node.id !== 'input').length ?? 0}
          runs={runs} onRemove={removeFile}
          onUpload={() => setUploadOpen(true)} onHome={() => setScreen('landing')}
        />
      }
    >
      {isSaveIncomplete && <Banner status="warning" container="section" title="Results are too large to keep through a refresh" description="Download anything you want to keep" />}
      {health === 'offline' && <Banner status="error" container="section" title="Backend offline" description={`No response from ${API_BASE_URL}. Calculations cannot run until it is reachable`} />}
      {page()}
      {uploadDialog}
      {confirmDialog}
    </AppShell>
  )
}
