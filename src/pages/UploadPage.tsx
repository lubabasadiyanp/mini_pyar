import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { FileInput } from '@astryxdesign/core/FileInput'
import { Grid } from '@astryxdesign/core/Grid'
import { HStack, Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { Heading, Text } from '@astryxdesign/core/Text'
import { Icon } from '@astryxdesign/core/Icon'
import { ArrowLeftIcon } from '../components/icons'
import StructurePreviewCard from '../components/StructurePreviewCard'
import { sampleFile } from '../data/sampleStructure'
import type { MoleculeInput } from '../types/molecular'
import { formatFileSize, formula } from '../utils/describeStructure'

interface UploadPageProps {
  file: File | null
  molecule: MoleculeInput | null
  error?: string
  onFileSelect: (file?: File) => void
  onContinue: () => void
  onRemove: () => void
  onHome: () => void
}

// Pulled back by the button's own padding so its text sits on the page column.
const pullLeft = { marginInlineStart: 'calc(-1 * var(--spacing-3))' }
const titleStyle = { ...pullLeft, fontWeight: 'var(--font-weight-semibold)' }

export default function UploadPage({ file, molecule, error, onFileSelect, onContinue, onRemove, onHome }: UploadPageProps) {
  const uploadCard = (
    <Card padding={5} width="100%">
      <VStack gap={4}>
        <Heading level={2}>XYZ structure</Heading>
        <FileInput
          label="XYZ structure"
          isLabelHidden
          mode="dropzone"
          placeholder="Drop an XYZ file here or browse"
          accept=".xyz,chemical/x-xyz,text/plain"
          value={file}
          status={error ? { type: 'error', message: error } : undefined}
          onChange={(value) => {
            const next = Array.isArray(value) ? value[0] : value
            if (next) onFileSelect(next)
            else onRemove()
          }}
        />
        {molecule && file && (
          <MetadataList columns={3} orientation="vertical" label={{ position: 'top' }}>
            <MetadataListItem label="Formula">{formula(molecule)}</MetadataListItem>
            <MetadataListItem label="Atoms">{molecule.atomCount}</MetadataListItem>
            <MetadataListItem label="File size">{formatFileSize(file.size)}</MetadataListItem>
          </MetadataList>
        )}
        <HStack gap={2} wrap="wrap">
          <Button label="Continue" variant="primary" isDisabled={!file || Boolean(error)} onClick={onContinue} />
          <Button label="Load sample (ethanol)" onClick={() => onFileSelect(sampleFile())} />
        </HStack>
      </VStack>
    </Card>
  )

  return (
    <Layout
      height="auto"
      content={
        <LayoutContent padding={0}>
          <VStack padding={4} gap={6} width="100%" maxWidth={file ? 1120 : 560} style={{ marginInline: 'auto' }}>
            <HStack>
              <Button label="PyAR Molecular" tooltip="Home" variant="ghost" onClick={onHome} style={titleStyle} />
            </HStack>
            <VStack gap={1} hAlign="start">
              <Button label="Back to home" tooltip="Back to home" variant="ghost" isIconOnly icon={<Icon icon={ArrowLeftIcon} />} onClick={onHome} style={pullLeft} />
              <Heading level={1}>Start with a structure</Heading>
              <Text color="secondary">Upload an XYZ molecular structure to continue to the analysis workflows</Text>
            </VStack>
            {file ? (
              <Grid columns={{ minWidth: 320, max: 2 }} gap={4} align="stretch">
                {uploadCard}
                <StructurePreviewCard file={file} />
              </Grid>
            ) : uploadCard}
          </VStack>
        </LayoutContent>
      }
    />
  )
}
