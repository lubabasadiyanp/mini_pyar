import { useEffect, useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { FileInput } from '@astryxdesign/core/FileInput'
import { Grid } from '@astryxdesign/core/Grid'
import { HStack, Layout, LayoutContent, StackItem, VStack } from '@astryxdesign/core/Layout'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { Heading, Text } from '@astryxdesign/core/Text'
import { MoleculeViewer3D } from '../components/MolecularViewer3D'
import { sampleFile } from '../data/sampleStructure'
import type { MoleculeInput } from '../types/molecular'

interface UploadPageProps {
  file: File | null
  molecule: MoleculeInput | null
  error?: string
  onFileSelect: (file?: File) => void
  onContinue: () => void
  onRemove: () => void
  onHome: () => void
}

function formatFileSize(size: number): string {
  if (size < 1024) return `${size} bytes`
  return size < 1024 * 1024 ? `${(size / 1024).toFixed(1)} KB` : `${(size / (1024 * 1024)).toFixed(1)} MB`
}

// Element counts in Hill order: carbon, hydrogen, then the rest alphabetically.
function formula({ atoms }: MoleculeInput) {
  const counts = new Map<string, number>()
  atoms.forEach(({ element }) => counts.set(element, (counts.get(element) ?? 0) + 1))
  const rank = (element: string) => (counts.has('C') ? (element === 'C' ? 0 : element === 'H' ? 1 : 2) : 2)
  return [...counts.keys()]
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    .map((element) => `${element}${counts.get(element) === 1 ? '' : counts.get(element)}`)
    .join(' ')
}

export default function UploadPage({ file, molecule, error, onFileSelect, onContinue, onRemove, onHome }: UploadPageProps) {
  const [preview, setPreview] = useState<{ file: File; xyz: string } | null>(null)

  useEffect(() => {
    if (!file) return
    let active = true
    void file.text().then((xyz) => { if (active) setPreview({ file, xyz }) })
    return () => { active = false }
  }, [file])

  const xyz = file && preview?.file === file ? preview.xyz : null

  return (
    <Layout
      height="auto"
      contentWidth={960}
      content={
        <LayoutContent padding={0}>
          <VStack padding={4} gap={6}>
            <HStack gap={3} vAlign="center">
              <StackItem size="fill"><Text weight="semibold">PyAR Molecular</Text></StackItem>
              <Button label="Home" variant="ghost" onClick={onHome} />
            </HStack>
            <VStack gap={1}>
              <Heading level={1}>Start with a structure</Heading>
              <Text color="secondary">Upload an XYZ molecular structure to continue to the analysis workflows</Text>
            </VStack>
            <Grid columns={{ minWidth: 320, max: 2 }} gap={6} align="start">
              <VStack gap={4}>
                <FileInput
                  label="XYZ structure"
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
              <VStack gap={2}>
                <Heading level={2}>Structure preview</Heading>
                {xyz
                  ? <MoleculeViewer3D xyzData={xyz} />
                  : <EmptyState title="No structure loaded" description="The 3D view appears after you choose a file" isCompact />}
              </VStack>
            </Grid>
          </VStack>
        </LayoutContent>
      }
    />
  )
}
