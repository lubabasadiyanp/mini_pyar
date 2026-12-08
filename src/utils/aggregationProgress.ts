import type { AggregationJob } from '../types/molecular'

const MAX_REFINED = 8

// The service only reports finished pathways, so a single-pathway job reads 0% until it ends.
// For aggregate size 2, PyAR's log shows each finished optimization: one per orientation,
// then a refinement of the selected ones. Returns undefined when nothing reliable is known.
export function aggregationPercent(job: AggregationJob, aggregateSize: number, orientations: number): number | undefined {
  if (job.status === 'completed') return 100
  const reported = job.progress || undefined
  if (aggregateSize !== 2) return reported
  const logs = job.logs ?? []
  const refining = logs.findIndex((line) => line.startsWith('Refining selected geometries'))
  const finished = logs.slice(refining + 1).filter((line) => line.startsWith('Optimization completed!'))
  const done = refining >= 0
    ? orientations + finished.length
    : Math.max(0, ...finished.map((line) => Number(line.match(/result_(\d{3})_/)?.[1] ?? -1) + 1))
  const estimate = Math.round((done * 100) / (orientations + Math.min(orientations, MAX_REFINED)))
  return Math.min(99, Math.max(estimate, reported ?? 0))
}
