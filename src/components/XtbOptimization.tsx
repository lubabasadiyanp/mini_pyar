import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { CodeBlock } from '@astryxdesign/core/CodeBlock'
import { FileInput } from '@astryxdesign/core/FileInput'
import { Grid } from '@astryxdesign/core/Grid'
import { HStack, StackItem, VStack } from '@astryxdesign/core/Layout'
import { useMediaQuery } from '@astryxdesign/core/hooks'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { Selector } from '@astryxdesign/core/Selector'
import { Heading, Text } from '@astryxdesign/core/Text'
import { TextInput } from '@astryxdesign/core/TextInput'
import PageFrame from './PageFrame'
import RunProgress from './RunProgress'
import { MoleculeViewer3D } from './MolecularViewer3D'
import { saveFile } from '../data/conformerExport'
import type { XtbState } from '../data/useXtbOptimization'
import { useIsNarrow } from '../data/useIsNarrow'
import { useFileText } from '../data/useFileText'

const METHODS = [
  { value: '0', label: 'GFN0-xTB' },
  { value: '1', label: 'GFN1-xTB' },
  { value: '2', label: 'GFN2-xTB' },
  { value: '3', label: 'GFN-FF' },
]

export default function XtbOptimization({ xtb }: { xtb: XtbState }) {
  const { result, startedAt } = xtb
  const isRunning = startedAt !== null
  const isNarrow = useIsNarrow()
  const isWide = useMediaQuery('(min-width: 1100px)')
  const inputXyz = useFileText(xtb.file)

  return (
    <PageFrame>
      <VStack gap={1}>
        <Heading level={1}>Geometry optimization</Heading>
        <Text color="secondary">Optimize one XYZ structure with xTB</Text>
      </VStack>

      <VStack gap={4}>
        <Grid columns={isWide ? 4 : 1} gap={3} align="end">
        <FileInput
          label="XYZ structure"
          description={xtb.isUploadedFile ? 'Uploaded file preselected' : undefined}
          accept=".xyz,chemical/x-xyz,text/plain"
          value={xtb.file}
          isDisabled={isRunning}
          onChange={(value) => xtb.chooseFile(Array.isArray(value) ? value[0] ?? null : value)}
        />
        <Grid columns={isNarrow ? 1 : 3} gap={3} style={isWide ? { gridColumn: 'span 3' } : undefined}>
          <TextInput label="Charge" inputMode="numeric" value={xtb.charge} onChange={(value) => xtb.setCharge(value)} isDisabled={isRunning} />
          <TextInput label="UHF (unpaired electrons)" inputMode="numeric" value={xtb.uhf} onChange={(value) => xtb.setUhf(value)} isDisabled={isRunning} />
          <Selector label="Method" options={METHODS} value={xtb.gfn} onChange={(value) => { if (value) xtb.setGfn(value) }} isDisabled={isRunning} />
        </Grid>
        </Grid>
        <HStack>
          <Button label={isRunning ? 'Optimizing geometry…' : 'Optimize geometry'} variant="primary" isDisabled={isRunning || !xtb.file} onClick={() => { void xtb.optimize() }} />
        </HStack>
      </VStack>

      {startedAt !== null && <RunProgress title="Optimizing geometry" detail="xTB does not report a percentage. You can switch pages while it runs" startedAt={startedAt} />}
      {xtb.error && <Banner status="error" title="Optimization failed" description={xtb.error} />}

      {result && (
        <VStack gap={4}>
          <HStack gap={3} vAlign="center" wrap="wrap">
            <StackItem size="fill"><Heading level={2}>Optimization result</Heading></StackItem>
            <Button
              label="Download optimized XYZ"
              onClick={() => saveFile(`${result.filename.replace(/\.xyz$/i, '') || 'molecule'}_optimized.xyz`, result.xyz, 'chemical/x-xyz;charset=utf-8')}
            />
          </HStack>
          <MetadataList columns={2} orientation="vertical" label={{ position: 'top' }}>
            <MetadataListItem label="File">{result.filename}</MetadataListItem>
            <MetadataListItem label="Total energy">{`${result.energy.toFixed(6)} Eh`}</MetadataListItem>
          </MetadataList>
          <Grid columns={isWide ? 2 : 1} gap={4} align="start" style={{ gridTemplateColumns: isWide ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)' }}>
            <VStack gap={2}>
              <Heading level={3}>Input</Heading>
              {inputXyz && <MoleculeViewer3D xyzData={inputXyz} />}
            </VStack>
            <VStack gap={2}>
              <Heading level={3}>Optimized</Heading>
              <MoleculeViewer3D xyzData={result.xyz} />
            </VStack>
          </Grid>
          <CodeBlock title="Optimized XYZ coordinates" code={result.xyz} width="100%" maxHeight="calc(var(--spacing-12) * 6)" />
        </VStack>
      )}
    </PageFrame>
  )
}
