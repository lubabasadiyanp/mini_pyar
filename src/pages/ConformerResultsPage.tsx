// Frame taken from the Astryx `table-page` template.
import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { DropdownMenu } from '@astryxdesign/core/DropdownMenu'
import { Grid } from '@astryxdesign/core/Grid'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { HStack, StackItem, VStack } from '@astryxdesign/core/Layout'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { Selector } from '@astryxdesign/core/Selector'
import { Table, pixel, proportional } from '@astryxdesign/core/Table'
import type { TableColumn } from '@astryxdesign/core/Table'
import { Heading, Text } from '@astryxdesign/core/Text'
import { MoleculeViewer3D } from '../components/MolecularViewer3D'
import PageFrame from '../components/PageFrame'
import { ENERGY_UNITS, conformersToCsv, saveFile } from '../data/conformerExport'
import type { EnergyUnit } from '../data/conformerExport'
import type { Conformer, MoleculeInput } from '../types/molecular'
import { parseXyz } from '../utils/parseXyz'
import EnergyChart from '../components/EnergyChart'
import { useIsNarrow } from '../data/useIsNarrow'
import { clickedRowIndex } from '../utils/rowIndex'

interface Props {
  molecule: MoleculeInput
  conformers: Conformer[]
  selectedId: string
  onSelect: (id: string) => void
  tab: '3d' | 'analytics'
  onTabChange: (tab: '3d' | 'analytics') => void
  onNewAnalysis: () => void
}

type Row = {
  id: string
  rank: number
  energy: number
  relative: string
  status: string
}

export default function ConformerResultsPage({
  molecule, conformers, selectedId, onSelect, onNewAnalysis,
}: Props) {
  const isNarrow = useIsNarrow()
  const isWide = useMediaQuery('(min-width: 1100px)')
  const [scope, setScope] = useState('all')
  const [unit, setUnit] = useState<EnergyUnit>('kcal/mol')

  const sorted = [...conformers].sort((a, b) => a.energy - b.energy)
  const visible = scope === 'top3' ? sorted.slice(0, 3) : sorted
  const selected = visible.find((item) => item.id === selectedId) ?? visible[0]
  const lowest = visible[0]
  const highest = visible[visible.length - 1]
  const { perHartree, digits } = ENERGY_UNITS[unit]
  const relative = (energy: number) => ((energy - lowest.energy) * perHartree).toFixed(digits)
  const atomCount = selected.xyz ? parseXyz(selected.xyz).length : molecule.atomCount
  const baseName = molecule.filename.replace(/\.xyz$/i, '')

  const rows: Row[] = visible.map((item) => ({
    id: item.id,
    rank: item.rank + 1,
    energy: item.energy,
    relative: relative(item.energy),
    status: item.backendStatus ?? 'unknown',
  }))

  const pickRow = (target: EventTarget) => {
    const row = rows[clickedRowIndex(target)]
    if (!row) return
    onSelect(row.id)
  }

  const columns: TableColumn<Row>[] = [
    { key: 'rank', header: 'Rank', width: proportional(0.45) },
    {
      key: 'id',
      header: 'Conformer',
      renderCell: (row) => (
        <HStack gap={2} vAlign="center">
          <Button
            label={row.id}
            size="sm"
            variant={row.id === selected.id ? 'secondary' : 'ghost'}
            aria-pressed={row.id === selected.id}
            style={{ marginInlineStart: 'calc(-1 * var(--spacing-3))' }}
          />
        </HStack>
      ),
    },
    { key: 'energy', header: 'xTB energy (Eh)', align: 'end', renderCell: (row) => <Text hasTabularNumbers>{row.energy.toFixed(6)}</Text> },
    { key: 'relative', header: `Relative (${unit})`, align: 'end', renderCell: (row) => <Text hasTabularNumbers>{row.relative}</Text> },
    { key: 'status', header: 'Status' },
  ]

  // On narrow screens relative energy comes right after the name, so it is visible without scrolling.
  const narrowColumns = [0, 1, 3, 2, 4].map((index, position) => ({ ...columns[index], width: pixel([56, 132, 150, 148, 96][position]) }))

  return (
    <PageFrame>
            <VStack gap={2}>
              <HStack gap={3} vAlign="center" wrap="wrap">
                <StackItem size="fill">
                  <VStack gap={1}>
                    <Heading level={1}>Conformer analysis</Heading>
                    <Text color="secondary">PyAR + xTB results</Text>
                  </VStack>
                </StackItem>
                <HStack gap={3} wrap="wrap">
                  <Button label="New conformer analysis" onClick={onNewAnalysis} />
                  <Button label="Export all as CSV" onClick={() => saveFile(`${baseName}_conformers.csv`, conformersToCsv(conformers, unit), 'text/csv')} />
                  <DropdownMenu
                    button={{ label: 'Download', variant: 'primary' }}
                    alignment="end"
                    items={[
                      { label: 'Download selected XYZ', isDisabled: !selected.xyz, onClick: () => { if (selected.xyz) saveFile(`${baseName}_${selected.id}.xyz`, selected.xyz, 'chemical/x-xyz') } },
                      { label: `Download all ${conformers.length} structures (one XYZ file)`, isDisabled: !conformers.some((item) => item.xyz), onClick: () => saveFile(`${baseName}_conformers_all.xyz`, [...sorted].filter((item) => item.xyz).map((item) => item.xyz!.trim()).join('\n'), 'chemical/x-xyz') },
                    ]}
                  />
                </HStack>
              </HStack>
            </VStack>

            <MetadataList columns={isNarrow ? 2 : 4} orientation="vertical" label={{ position: 'top' }}>
              <MetadataListItem label="Input file">{molecule.filename}</MetadataListItem>
              <MetadataListItem label="Input atoms">{molecule.atomCount}</MetadataListItem>
              <MetadataListItem label="Energy range">{`${relative(highest.energy)} ${unit}`}</MetadataListItem>
              <MetadataListItem label="Selected">{`${selected.id}, +${relative(selected.energy)} ${unit}`}</MetadataListItem>
            </MetadataList>

            <Grid columns={isWide ? 2 : 1} gap={5} align="start" style={{ gridTemplateColumns: isWide ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)' }}>
            <VStack gap={3}>
              <HStack gap={3} vAlign="center" hAlign={conformers.length > 3 ? 'between' : 'end'} wrap="wrap">
                {conformers.length > 3 && (
                  <SegmentedControl label="Conformers to show" value={scope} onChange={setScope}>
                    <SegmentedControlItem value="top3" label="Top 3" />
                    <SegmentedControlItem value="all" label={`All (${conformers.length})`} />
                  </SegmentedControl>
                )}
                <Selector
                  label="Relative energy unit"
                  isLabelHidden
                  options={Object.keys(ENERGY_UNITS)}
                  value={unit}
                  onChange={(value) => { if (value) setUnit(value as EnergyUnit) }}
                />
              </HStack>
              <VStack width="100%" onClick={(event) => pickRow(event.target)} style={{ maxHeight: isWide ? 'calc(var(--spacing-12) * 13)' : undefined, overflow: isWide ? 'auto' : undefined }}>
              {isNarrow ? (
                <VStack width="100%" style={{ overflowX: 'auto' }}>
                  <VStack style={{ minWidth: 'calc(var(--spacing-12) * 13)' }}>
                    <Table<Row> data={rows} columns={narrowColumns} idKey="id" hasHover />
                  </VStack>
                </VStack>
              ) : <Table<Row> data={rows} columns={columns} idKey="id" hasHover />}
              </VStack>
            </VStack>

            <VStack gap={1}>
              <Heading level={3}>{`${selected.id} structure, ${atomCount} atoms`}</Heading>
              <MoleculeViewer3D xyzData={selected.xyz ?? ''} />
            </VStack>
            </Grid>

            <VStack gap={2}>
              <Heading level={2}>{`Relative xTB energy (${unit})`}</Heading>
              <EnergyChart
                points={rows.map((row) => ({ id: row.id, label: String(row.rank), value: (row.energy - lowest.energy) * perHartree }))}
                digits={digits}
                selectedId={selected.id}
                onSelect={onSelect}
              />
            </VStack>
    </PageFrame>
  )
}
