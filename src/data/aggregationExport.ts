import { loadAggregationXyz } from '../api'
import type { AggregationNode } from '../types/molecular'
import { csvCell } from './conformerExport'

export function structuresToCsv(nodes: AggregationNode[]) {
  const header = ['structure_id', 'stage', 'parent_id', 'formula', 'atom_count', 'energy_hartree', 'status', 'output_file']
  const rows = nodes.map((node) => [
    node.id, node.stage_label ?? '', node.parent_id ?? '', node.formula ?? '', node.atom_count ?? '',
    node.energy_hartree?.toFixed(8) ?? '', node.status ?? 'unknown', node.output_file ?? '',
  ])
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}

// One multi-structure XYZ file, the form molecular viewers read as a series. Fails if any structure is missing.
export async function combinedXyz(nodes: AggregationNode[]) {
  const frames = await Promise.all(nodes.map((node) => loadAggregationXyz(node)))
  return frames.map((frame) => `${frame.trimEnd()}\n`).join('')
}
