import { useEffect, useState } from 'react'
import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { CodeBlock } from '@astryxdesign/core/CodeBlock'
import { Collapsible } from '@astryxdesign/core/Collapsible'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Grid } from '@astryxdesign/core/Grid'
import { HStack, StackItem, VStack } from '@astryxdesign/core/Layout'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { NumberInput } from '@astryxdesign/core/NumberInput'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import { Table, proportional } from '@astryxdesign/core/Table'
import type { TableColumn } from '@astryxdesign/core/Table'
import { Heading, Text } from '@astryxdesign/core/Text'
import PageFrame from '../components/PageFrame'
import RunProgress from '../components/RunProgress'
import StructurePreviewCard from '../components/StructurePreviewCard'
import { MoleculeViewer3D } from '../components/MolecularViewer3D'
import { loadAggregationXyz } from '../api'
import { saveFile } from '../data/conformerExport'
import { parseXyz } from '../utils/parseXyz'
import type { AggregationJob, AggregationNode } from '../types/molecular'

interface SetupProps {
  filename: string
  file: File | null
  aggregateSize: number
  orientations: number
  onAggregateSize: (value: number) => void
  onOrientations: (value: number) => void
  startedAt: number | null
  error: string
  onRun: () => void
  onViewResults?: () => void
}

const isPositiveInteger = (value: number) => Number.isSafeInteger(value) && value > 0

export function AggregationSetup(props: SetupProps) {
  const isStarting = props.startedAt !== null
  const isValid = isPositiveInteger(props.aggregateSize) && isPositiveInteger(props.orientations)
  return (
    <PageFrame>
      <HStack gap={3} vAlign="center" wrap="wrap">
        <StackItem size="fill">
          <VStack gap={1}>
            <Heading level={1}>Molecular aggregation</Heading>
            <Text color="secondary">{props.filename}</Text>
          </VStack>
        </StackItem>
        {props.onViewResults && <Button label="View current results" onClick={props.onViewResults} />}
      </HStack>
      <Grid columns={2} gap={3}>
        <NumberInput label="Aggregate size" min={1} isIntegerOnly value={props.aggregateSize} onChange={props.onAggregateSize} isDisabled={isStarting} />
        <NumberInput label="Orientations" min={1} isIntegerOnly value={props.orientations} onChange={props.onOrientations} isDisabled={isStarting} />
      </Grid>
      {!isValid && <Banner status="warning" title="Aggregate size and orientations must be positive whole numbers" />}
      <HStack>
        <Button label={isStarting ? 'Starting aggregation…' : 'Run aggregation'} variant="primary" isDisabled={isStarting || !isValid} onClick={props.onRun} />
      </HStack>
      {props.startedAt !== null && <RunProgress title="Starting aggregation" detail="Sending the structure to the aggregation service" startedAt={props.startedAt} />}
      {props.error && <Banner status="error" title="Aggregation could not be started" description={props.error} />}
      {props.file && <StructurePreviewCard file={props.file} />}
    </PageFrame>
  )
}

type Row = { id: string; label: string; depth: number; stage: string; energy: string; status: string }

// "Result 000" or "Final 002" from PyAR's long structure IDs; unknown shapes keep the full ID.
function shortName(id: string) {
  if (id === 'input') return 'Input'
  const results = [...id.matchAll(/result_(\d{3})/g)]
  const number = results[results.length - 1]?.[1]
  if (!number) return id
  return `${id.startsWith('final_') ? 'Final' : 'Result'} ${number}`
}

function shortStage(label?: string) {
  if (!label) return 'Not available'
  if (label.startsWith('Input')) return 'Input'
  if (label.startsWith('Final')) return 'Final'
  const size = label.match(/^Aggregate size (\d+)/)?.[1]
  const pathway = label.match(/pathway (.+)$/)?.[1]
  return size ? `Size ${size}${pathway ? `, ${pathway}` : ''}` : label
}

// Six decimals on screen; downloads and coordinates keep full precision.
const energyText = (value?: number) => (typeof value === 'number' ? value.toFixed(6) : 'Not available')

// Depth-first order so children sit under their parent. Cycles and orphans become roots.
function treeRows(nodes: AggregationNode[]): Row[] {
  const ids = new Set(nodes.map((node) => node.id))
  const seen = new Set<string>()
  const rows: Row[] = []
  const visit = (node: AggregationNode, depth: number) => {
    if (seen.has(node.id)) return
    seen.add(node.id)
    rows.push({
      id: node.id,
      label: shortName(node.id),
      depth,
      stage: shortStage(node.stage_label),
      energy: energyText(node.energy_hartree),
      status: node.status || 'unknown',
    })
    nodes.filter((child) => child.parent_id === node.id).forEach((child) => visit(child, depth + 1))
  }
  nodes.filter((node) => !node.parent_id || !ids.has(node.parent_id)).forEach((node) => visit(node, 0))
  nodes.forEach((node) => visit(node, 0))
  // Different pathways can reuse a number; keep every visible name distinct.
  const used = new Map<string, number>()
  return rows.map((row) => {
    const count = (used.get(row.label) ?? 0) + 1
    used.set(row.label, count)
    return count > 1 ? { ...row, label: `${row.label} (${count})` } : row
  })
}

const shown = (value: string | number | null | undefined) => (value === undefined || value === null || value === '' ? 'Not available' : String(value))

interface ResultsProps {
  job: AggregationJob
  inputFilename: string
  startedAt: number
  selectedId: string
  onSelect: (id: string) => void
  onNewJob: () => void
}

export function AggregationResults({ job, inputFilename, startedAt, selectedId, onSelect, onNewJob }: ResultsProps) {
  const [structure, setStructure] = useState<{ id: string; xyz?: string; error?: string } | null>(null)
  const selected = job.nodes.find((node) => node.id === selectedId)
  const id = selected?.id
  const xyz = selected?.xyz
  const url = selected?.xyz_url

  useEffect(() => {
    if (!id) return
    let active = true
    void loadAggregationXyz({ id, xyz, xyz_url: url })
      .then((text) => { parseXyz(text); if (active) setStructure({ id, xyz: text }) })
      .catch((reason: unknown) => { if (active) setStructure({ id, error: reason instanceof Error ? reason.message : 'Could not load this structure.' }) })
    return () => { active = false }
  }, [id, xyz, url])

  const current = structure && structure.id === id ? structure : null
  const isFinished = job.status === 'completed' || job.status === 'failed'

  const download = async () => {
    if (!selected) return
    try {
      const text = current?.xyz || await loadAggregationXyz(selected)
      saveFile(`${selected.id.replace(/[^a-zA-Z0-9._-]/g, '_')}.xyz`, text, 'chemical/x-xyz')
    } catch (reason) {
      setStructure({ id: selected.id, error: reason instanceof Error ? reason.message : 'Could not download this structure.' })
    }
  }

  const isNarrow = useMediaQuery('(max-width: 40rem)')
  const rows = treeRows(job.nodes)
  const hasUnfinished = rows.some((row) => row.status !== 'completed')
  const message = job.message?.replace(/\.$/, '')

  const columns: TableColumn<Row>[] = [
    {
      key: 'id',
      header: 'Structure',
      width: proportional(1),
      renderCell: (row) => (
        <HStack gap={2} vAlign="center" style={{ paddingInlineStart: `calc(var(--spacing-4) * ${row.depth})` }}>
          <Button
            label={row.label}
            tooltip={row.id}
            size="sm"
            variant={row.id === selectedId ? 'secondary' : 'ghost'}
            aria-pressed={row.id === selectedId}
            onClick={() => onSelect(row.id)}
            style={{ marginInlineStart: 'calc(-1 * var(--spacing-3))' }}
          />
          {row.id === selectedId && <StatusDot variant="accent" label="Selected structure" />}
        </HStack>
      ),
    },
    ...(isNarrow ? [] : [{ key: 'stage', header: 'Stage' } as TableColumn<Row>]),
    { key: 'energy', header: 'Energy (Eh)', align: 'end', renderCell: (row) => <Text hasTabularNumbers>{row.energy}</Text> },
    ...(!isNarrow && hasUnfinished ? [{ key: 'status', header: 'Status', renderCell: (row: Row) => <Text>{row.status === 'completed' ? '' : row.status}</Text> } as TableColumn<Row>] : []),
  ]
  const candidates = job.nodes.filter((node) => node.id !== 'input').length

  return (
    <PageFrame>
      <HStack gap={3} vAlign="center" wrap="wrap">
        <StackItem size="fill">
          <VStack gap={1}>
            <Heading level={1}>Molecular aggregation</Heading>
            <Text color="secondary" wordBreak="break-all">{`${inputFilename}, job ${job.job_id}`}</Text>
          </VStack>
        </StackItem>
        {isFinished && <Button label="New aggregation" variant="primary" onClick={onNewJob} />}
      </HStack>

      {job.status === 'completed' && (
        <HStack gap={2} vAlign="center">
          <StatusDot variant="success" label="Job completed" />
          <Text>{message ? `Completed. ${message}` : 'Completed'}</Text>
        </HStack>
      )}
      {job.status === 'failed' && <Banner status="error" title="Job failed" description={message} />}
      {!isFinished && <RunProgress title={`Aggregation ${job.status}`} detail={message ?? 'Waiting for the first update'} startedAt={startedAt} percent={job.progress ?? 0} />}

      <VStack gap={2}>
        <Heading level={2}>{`Stages, ${candidates} ${candidates === 1 ? 'candidate' : 'candidates'}`}</Heading>
        <VStack style={{ maxHeight: 'calc(var(--spacing-12) * 7)', overflow: 'auto' }}>
          {job.nodes.length
            ? <Table<Row> data={rows} columns={columns} idKey="id" hasHover density="compact" />
            : <EmptyState title="No workflow structures returned" description="The aggregation service has not provided any structures" isCompact />}
        </VStack>
        {job.logs?.length ? (
          <Collapsible trigger={`PyAR job log, ${Math.min(job.logs.length, 20)} recent lines`} defaultIsOpen={false}>
            <CodeBlock code={job.logs.slice(-20).join('\n')} width="100%" isWrapped />
          </Collapsible>
        ) : null}
      </VStack>

      {selected ? (
        <VStack gap={4}>
          <HStack gap={3} vAlign="center" wrap="wrap">
            <StackItem size="fill">
              <HStack gap={2} vAlign="center">
                <Heading level={2}>{shortName(selected.id)}</Heading>
                <StatusDot variant="accent" label="Selected structure" />
              </HStack>
            </StackItem>
            <Button label="Download selected XYZ" isDisabled={!selected.xyz && !selected.xyz_url} onClick={() => { void download() }} />
          </HStack>
          <MetadataList columns={3} orientation="vertical" label={{ position: 'top' }}>
            <MetadataListItem label="Structure ID">{selected.id}</MetadataListItem>
            <MetadataListItem label="Aggregation stage">{shown(selected.stage_label)}</MetadataListItem>
            <MetadataListItem label="Parent ID">{shown(selected.parent_id)}</MetadataListItem>
            <MetadataListItem label="Formula">{shown(selected.formula)}</MetadataListItem>
            <MetadataListItem label="Atom count">{shown(selected.atom_count)}</MetadataListItem>
            <MetadataListItem label="Energy">{typeof selected.energy_hartree === 'number' ? `${energyText(selected.energy_hartree)} Eh` : 'Not available'}</MetadataListItem>
            <MetadataListItem label="Status">{shown(selected.status)}</MetadataListItem>
          </MetadataList>
          {selected.output_file && <Text color="secondary" wordBreak="break-all">{`Output: ${selected.output_file}`}</Text>}
          {current?.error
            ? <Banner status="error" title="Structure unavailable" description={current.error} />
            : current?.xyz
              ? <MoleculeViewer3D xyzData={current.xyz} />
              : <Text color="secondary">Loading selected structure…</Text>}
        </VStack>
      ) : <EmptyState title="Select a structure" description="Properties and the 3D view appear here" isCompact />}
    </PageFrame>
  )
}
