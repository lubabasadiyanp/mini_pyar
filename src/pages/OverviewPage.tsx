import { EmptyState } from '@astryxdesign/core/EmptyState'
import { List, ListItem } from '@astryxdesign/core/List'
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList'
import { Heading } from '@astryxdesign/core/Text'
import PageFrame from '../components/PageFrame'
import type { MoleculeInput } from '../types/molecular'

interface Props {
  molecule: MoleculeInput | null
  fileSize?: number
  conformerCount: number
  hasAggregation: boolean
  onConformers: () => void
  onAnalytics: () => void
  onAggregation: () => void
  onOptimization: () => void
}

function formatSize(size?: number) {
  if (size === undefined) return 'Unavailable'
  return size < 1024 * 1024 ? `${(size / 1024).toFixed(1)} KB` : `${(size / (1024 * 1024)).toFixed(1)} MB`
}

export default function OverviewPage(props: Props) {
  const { molecule } = props
  if (!molecule) return <PageFrame><EmptyState title="No file loaded" description="Upload an XYZ file from the sidebar" headingLevel={1} /></PageFrame>
  return (
    <PageFrame>
      <Heading level={1}>{molecule.filename}</Heading>
      <MetadataList columns={3} orientation="vertical" label={{ position: 'top' }}>
        <MetadataListItem label="Atoms">{molecule.atomCount}</MetadataListItem>
        <MetadataListItem label="Format">XYZ</MetadataListItem>
        <MetadataListItem label="File size">{formatSize(props.fileSize)}</MetadataListItem>
      </MetadataList>
      <List hasDividers header="Workflows">
        <ListItem label="Conformers" description={props.conformerCount ? `${props.conformerCount} results available` : 'Run PyAR and xTB conformer analysis'} onClick={props.onConformers} />
        <ListItem label="Conformer analytics" description="Relative energy chart for conformer results" onClick={props.onAnalytics} />
        <ListItem label="Aggregation" description={props.hasAggregation ? 'Open the current aggregation job' : 'Configure and run a PyAR aggregation job'} onClick={props.onAggregation} />
        <ListItem label="Geometry optimization" description="Optimize a structure with xTB" onClick={props.onOptimization} />
      </List>
    </PageFrame>
  )
}
