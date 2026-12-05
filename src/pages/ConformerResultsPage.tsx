// Frame taken from the Astryx `table-page` template.
import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Layout, LayoutContent, HStack, StackItem, VStack } from '@astryxdesign/core/Layout'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'
import { Selector } from '@astryxdesign/core/Selector'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import { Tab, TabList } from '@astryxdesign/core/TabList'
import { Table, pixel } from '@astryxdesign/core/Table'
import type { TableColumn } from '@astryxdesign/core/Table'
import { Heading, Text } from '@astryxdesign/core/Text'
import { MoleculeViewer3D } from '../components/MolecularViewer3D'
import { ENERGY_UNITS, conformersToCsv, saveFile } from '../data/conformerExport'
import type { EnergyUnit } from '../data/conformerExport'
import type { Conformer, MoleculeInput } from '../types/molecular'
import { parseXyz } from '../utils/parseXyz'
import EnergyChart from '../components/EnergyChart'
import { useIsNarrow } from '../data/useIsNarrow'

interface Props {
  molecule: MoleculeInput
  conformers: Conformer[]
  selectedId: string
  onSelect: (id: string) => void
  tab: '3d' | 'analytics'
  onTabChange: (tab: '3d' | 'analytics') => void
}

type Row = {
  id: string
  rank: number
  energy: number
  relative: string
  status: string
}

export default function ConformerResultsPage({
  molecule, conformers, selectedId, onSelect, tab, onTabChange,
}: Props) {
  const isNarrow = useIsNarrow()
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

  const columns: TableColumn<Row>[] = [
    { key: 'rank', header: 'Rank' },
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
            onClick={() => onSelect(row.id)}
            style={{ marginInlineStart: 'calc(-1 * var(--spacing-3))' }}
          />
          {row.id === selected.id && <StatusDot variant="accent" label="Selected conformer" />}
        </HStack>
      ),
    },
    { key: 'energy', header: 'xTB energy (Eh)', align: 'end', renderCell: (row) => <Text hasTabularNumbers>{row.energy.toFixed(6)}</Text> },
    { key: 'relative', header: `Relative (${unit})`, align: 'end', renderCell: (row) => <Text hasTabularNumbers>{row.relative}</Text> },
    { key: 'status', header: 'Status' },
  ]

  return (
    <Layout
      height="auto"
      contentWidth={960}
      content={
        <LayoutContent padding={0}>
          <VStack padding={4} gap={6}>
            <VStack gap={2}>
              <HStack gap={3} vAlign="center" wrap="wrap">
                <StackItem size="fill">
                  <VStack gap={1}>
                    <Heading level={1}>Conformer analysis</Heading>
                    <Text color="secondary">PyAR + xTB results</Text>
                  </VStack>
                </StackItem>
                <Button label="Export all as CSV" onClick={() => saveFile(`${baseName}_conformers.csv`, conformersToCsv(conformers, unit), 'text/csv')} />
                <Button
                  label="Download selected XYZ"
                  variant="primary"
                  isDisabled={!selected.xyz}
                  onClick={() => { if (selected.xyz) saveFile(`${baseName}_${selected.id}.xyz`, selected.xyz, 'chemical/x-xyz') }}
                />
              </HStack>
            </VStack>

            <MetadataList columns={isNarrow ? 2 : 4} orientation="vertical" label={{ position: 'top' }}>
              <MetadataListItem label="Input file">{molecule.filename}</MetadataListItem>
              <MetadataListItem label="Input atoms">{molecule.atomCount}</MetadataListItem>
              <MetadataListItem label="Energy range">{`${relative(highest.energy)} ${unit}`}</MetadataListItem>
              <MetadataListItem label="Selected">{`${selected.id}, +${relative(selected.energy)} ${unit}`}</MetadataListItem>
            </MetadataList>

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
              {isNarrow ? (
                <VStack width="100%" style={{ overflowX: 'auto' }}>
                  <VStack style={{ minWidth: 'calc(var(--spacing-12) * 13)' }}>
                    <Table<Row> data={rows} columns={columns.map((column, index) => ({ ...column, width: pixel([64, 148, 148, 168, 96][index]) }))} idKey="id" hasHover />
                  </VStack>
                </VStack>
              ) : <Table<Row> data={rows} columns={columns} idKey="id" hasHover />}
            </VStack>

            <TabList value={tab} onChange={(value) => onTabChange(value as Props['tab'])} hasDivider>
              <Tab value="3d" label="3D view" />
              <Tab value="analytics" label="Analytics" />
            </TabList>

            {tab === '3d' ? (
              <VStack gap={2}>
                <HStack gap={2} vAlign="center">
                  <Heading level={2}>{`${selected.id} structure, ${atomCount} atoms`}</Heading>
                  <StatusDot variant="accent" label="Selected conformer" />
                </HStack>
                <MoleculeViewer3D xyzData={selected.xyz ?? ''} />
              </VStack>
            ) : (
              <VStack gap={2}>
                <Heading level={2}>{`Relative xTB energy (${unit})`}</Heading>
                <EnergyChart
                  points={rows.map((row) => ({ id: row.id, label: String(row.rank), value: (row.energy - lowest.energy) * perHartree }))}
                  digits={digits}
                  selectedId={selected.id}
                  onSelect={onSelect}
                />
              </VStack>
            )}
          </VStack>
        </LayoutContent>
      }
    />
  )
}
