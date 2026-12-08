import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { EmptyState } from '@astryxdesign/core/EmptyState'
import { Grid } from '@astryxdesign/core/Grid'
import { HStack, Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'
import { List, ListItem } from '@astryxdesign/core/List'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { Heading, Text } from '@astryxdesign/core/Text'
import PageFrame from '../components/PageFrame'
import StructurePreviewCard from '../components/StructurePreviewCard'
import type { MoleculeInput } from '../types/molecular'
import { formatFileSize, formula } from '../utils/describeStructure'

interface Props {
  molecule: MoleculeInput | null
  file: File | null
  conformerCount: number
  hasAggregation: boolean
  onConformers: () => void
  onAnalytics: () => void
  onAggregation: () => void
  onOptimization: () => void
}

export default function OverviewPage(props: Props) {
  const { molecule, file } = props
  if (!molecule || !file) return <PageFrame><EmptyState title="No file loaded" description="Upload an XYZ file from the sidebar" headingLevel={1} /></PageFrame>
  return (
    <Layout
      height="auto"
      content={
        <LayoutContent padding={0}>
          <VStack padding={4} gap={6} width="100%" maxWidth={1120}>
            <VStack gap={1}>
              <Heading level={1}>{formula(molecule)}</Heading>
              <Text color="secondary">Loaded structure and available workflows</Text>
            </VStack>
            <Grid columns={{ minWidth: 320, max: 2 }} gap={4} align="start">
              <VStack gap={4}>
                <Card padding={5} width="100%">
                  <MetadataList columns={3} orientation="vertical" label={{ position: 'top' }}>
                    <MetadataListItem label="File">{molecule.filename}</MetadataListItem>
                    <MetadataListItem label="Atoms">{molecule.atomCount}</MetadataListItem>
                    <MetadataListItem label="File size">{formatFileSize(file.size)}</MetadataListItem>
                  </MetadataList>
                </Card>
                <List hasDividers header={<Heading level={2}>Choose a workflow</Heading>}>
                  <ListItem label="Conformers" description={props.conformerCount ? `${props.conformerCount} results available` : 'Run PyAR and xTB conformer analysis'} onClick={props.onConformers} />
                  <ListItem label="Aggregation" description={props.hasAggregation ? 'Open the current aggregation job' : 'Configure and run a PyAR aggregation job'} onClick={props.onAggregation} />
                  <ListItem label="Geometry optimization" description="Optimize a structure with xTB" onClick={props.onOptimization} />
                </List>
                {props.conformerCount > 0 && <HStack><Button label="View relative energy chart" onClick={props.onAnalytics} /></HStack>}
              </VStack>
              <StructurePreviewCard file={file} />
            </Grid>
          </VStack>
        </LayoutContent>
      }
    />
  )
}
