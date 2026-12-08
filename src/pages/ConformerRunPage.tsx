import { Banner } from '@astryxdesign/core/Banner'
import { Button } from '@astryxdesign/core/Button'
import { CodeBlock } from '@astryxdesign/core/CodeBlock'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { NumberInput } from '@astryxdesign/core/NumberInput'
import { Heading, Text } from '@astryxdesign/core/Text'
import PageFrame from '../components/PageFrame'
import RunProgress from '../components/RunProgress'
import StructurePreviewCard from '../components/StructurePreviewCard'

interface Props {
  filename?: string
  file: File | null
  startedAt: number | null
  error: string
  conformerCount: number
  onConformerCountChange: (value: number) => void
  onRun: () => void
}

export default function ConformerRunPage({ file, filename, startedAt, error, conformerCount, onConformerCountChange, onRun }: Props) {
  const isRunning = startedAt !== null
  const [summary, ...log] = error.split('\n')
  return (
    <PageFrame>
      <VStack gap={1}>
        <Heading level={1}>Conformer analysis</Heading>
        <Text color="secondary">{filename ?? 'Upload an XYZ file from the sidebar'}</Text>
      </VStack>
      <HStack gap={3} vAlign="end" wrap="wrap">
        <NumberInput label="Number of conformers" min={1} max={50} isIntegerOnly value={conformerCount} onChange={onConformerCountChange} isDisabled={isRunning} />
        <Button label={isRunning ? 'Running conformer analysis…' : 'Run conformer analysis'} variant="primary" isDisabled={isRunning || !filename} onClick={onRun} />
      </HStack>
      {startedAt !== null && <RunProgress title="PyAR and xTB running" detail="PyAR does not report a percentage. You can switch pages while it runs" startedAt={startedAt} />}
      {error && (
        <VStack gap={2}>
          <Banner status="error" title="Conformer analysis failed" description={summary} />
          {log.length > 0 && <CodeBlock title="PyAR output" code={log.join('\n')} width="100%" maxHeight="calc(var(--spacing-12) * 6)" isWrapped />}
        </VStack>
      )}
      {file && <StructurePreviewCard file={file} />}
    </PageFrame>
  )
}
