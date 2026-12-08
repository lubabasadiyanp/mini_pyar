import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog'
import { FileInput } from '@astryxdesign/core/FileInput'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { Heading, Text } from '@astryxdesign/core/Text'
import { useFileText } from '../data/useFileText'
import type { MoleculeInput } from '../types/molecular'
import { formatFileSize, formula } from '../utils/describeStructure'
import { TrashIcon } from './icons'
import { MoleculeViewer3D } from './MolecularViewer3D'

interface Props {
  isOpen: boolean
  file: File | null
  molecule: MoleculeInput | null
  error?: string
  onFileSelect: (file?: File) => void
  onContinue: () => void
  onRemove: () => void
  onClose: () => void
}

export default function UploadDialog({ isOpen, file, molecule, error, onFileSelect, onContinue, onRemove, onClose }: Props) {
  const [isPreviewOpen, setPreviewOpen] = useState(false)
  const xyz = useFileText(file)
  const closeButton = (onClick: () => void) => <Button label="Close" icon={<Icon icon="close" />} onClick={onClick} />

  const uploadCard = (
    <Card padding={5} width="100%">
      <VStack gap={4}>
        <Heading level={2}>XYZ structure</Heading>
        {file ? (
          <HStack gap={3} hAlign="between" vAlign="center" wrap="wrap">
            <Text weight="semibold" wordBreak="break-all">{file.name}</Text>
            <Button label="Remove molecule" tooltip="Remove molecule" isIconOnly variant="destructive" icon={<Icon icon={TrashIcon} />} onClick={onRemove} />
          </HStack>
        ) : (
          <FileInput
            label="XYZ structure"
            isLabelHidden
            mode="dropzone"
            placeholder="Drop an XYZ file here or browse"
            accept=".xyz,chemical/x-xyz,text/plain"
            value={null}
            status={error ? { type: 'error', message: error } : undefined}
            onChange={(value) => {
              const next = Array.isArray(value) ? value[0] : value
              if (next) onFileSelect(next)
            }}
          />
        )}
        {molecule && file && (
          <MetadataList columns={3} orientation="vertical" label={{ position: 'top' }}>
            <MetadataListItem label="Formula">{formula(molecule)}</MetadataListItem>
            <MetadataListItem label="Atoms">{molecule.atomCount}</MetadataListItem>
            <MetadataListItem label="File size">{formatFileSize(file.size)}</MetadataListItem>
          </MetadataList>
        )}
        <HStack gap={2} wrap="wrap">
          <Button label="Continue" variant="primary" isDisabled={!file || Boolean(error)} onClick={onContinue} />
          {file && <Button label="Show preview" onClick={() => setPreviewOpen(true)} />}
        </HStack>
      </VStack>
    </Card>
  )

  return (
    <>
      <Dialog
        isOpen={isOpen}
        onOpenChange={(next) => { if (!next) onClose() }}
        width={560}
        maxHeight="92dvh"
      >
        {isOpen && (
          <Layout
            height="auto"
            header={<DialogHeader title="Start with a structure" subtitle="Upload an XYZ molecular structure to continue to the analysis workflows" endContent={closeButton(onClose)} />}
            content={
              <LayoutContent>
                {uploadCard}
              </LayoutContent>
            }
          />
        )}
      </Dialog>
      <Dialog isOpen={isOpen && isPreviewOpen && file !== null} onOpenChange={setPreviewOpen} width={640} maxHeight="92dvh">
        {isPreviewOpen && file && (
          <Layout
            height="auto"
            header={<DialogHeader title="Structure preview" subtitle={file.name} endContent={closeButton(() => setPreviewOpen(false))} />}
            content={<LayoutContent>{xyz && <MoleculeViewer3D xyzData={xyz} />}</LayoutContent>}
          />
        )}
      </Dialog>
    </>
  )
}
