import { Card } from '@astryxdesign/core/Card'
import { VStack } from '@astryxdesign/core/Layout'
import { Heading } from '@astryxdesign/core/Text'
import { useFileText } from '../data/useFileText'
import { MoleculeViewer3D } from './MolecularViewer3D'

export default function StructurePreviewCard({ file }: { file: File }) {
  const xyz = useFileText(file)
  return (
    <Card padding={5} width="100%">
      <VStack gap={4}>
        <Heading level={2}>Structure preview</Heading>
        {xyz && <MoleculeViewer3D xyzData={xyz} />}
      </VStack>
    </Card>
  )
}
