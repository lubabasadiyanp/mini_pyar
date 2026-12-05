import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { FileInput } from '@astryxdesign/core/FileInput'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { ArrowLeftIcon } from './icons'
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import { Text } from '@astryxdesign/core/Text'
import type { BackendHealth } from '../data/useBackendHealth'

export type Section = 'overview' | 'conformers' | 'aggregation' | 'optimization'

interface Props {
  section: Section
  onNavigate: (section: Section) => void
  filename?: string
  atomCount?: number
  conformerCount: number
  structureCount: number
  runs: string[]
  health: BackendHealth
  onFileSelect: (file: File) => void
  onRemove: () => void
  onUpload: () => void
  onHome: () => void
}

const HEALTH = {
  checking: { variant: 'neutral', text: 'Checking backend…' },
  online: { variant: 'success', text: 'Backend online' },
  offline: { variant: 'error', text: 'Backend offline' },
} as const

export default function AppSidebar(props: Props) {
  const health = HEALTH[props.health]
  // Pulled back by the button's own padding so its text sits on the sidebar column.
  const quiet = (label: string, onClick: () => void) => (
    <Button label={label} variant="ghost" size="sm" onClick={onClick} style={{ marginInlineStart: 'calc(-1 * var(--spacing-3))' }} />
  )
  const item = (section: Section, label: string, count = 0) => (
    <SideNavItem
      label={label}
      isSelected={props.section === section}
      onClick={() => props.onNavigate(section)}
      endContent={count > 0 ? <Badge label={String(count)} /> : undefined}
    />
  )
  return (
    <SideNav
      header={<SideNavHeading heading="PyAR Molecular" subheading="Analysis workspace" />}
      topContent={
        <VStack gap={2} paddingInline={2}>
          <VStack gap={0}>
            <Text weight="semibold" wordBreak="break-all">{props.filename ?? 'No file loaded'}</Text>
            {props.filename && <Text type="supporting" color="secondary">{`${props.atomCount} atoms, XYZ`}</Text>}
          </VStack>
          <FileInput
            label={props.filename ? 'Replace file' : 'Upload file'}
            isLabelHidden
            placeholder={props.filename ? 'Replace file' : 'Upload XYZ file'}
            accept=".xyz,chemical/x-xyz,text/plain"
            value={null}
            onChange={(value) => { const file = Array.isArray(value) ? value[0] : value; if (file) props.onFileSelect(file) }}
          />
          {props.filename && <HStack>{quiet('Remove file', props.onRemove)}</HStack>}
        </VStack>
      }
      footer={
        <VStack gap={2} paddingInline={2} role="status">
          {(props.runs.length ? props.runs : ['No calculation running']).map((run) => (
            <HStack key={run} gap={2} vAlign="center">
              <StatusDot variant={props.runs.length ? 'accent' : 'neutral'} label={run} />
              <Text type="supporting">{run}</Text>
            </HStack>
          ))}
          <HStack gap={2} vAlign="center">
            <StatusDot variant={health.variant} label={health.text} />
            <Text type="supporting">{health.text}</Text>
          </HStack>
          <HStack gap={2} vAlign="center">
            <Button label="Back to upload" tooltip="Back to upload" variant="ghost" isIconOnly icon={<Icon icon={ArrowLeftIcon} />} onClick={props.onUpload} style={{ marginInlineStart: 'calc(-1 * var(--spacing-2))' }} />
            <Button label="Home" variant="ghost" size="sm" onClick={props.onHome} />
          </HStack>
        </VStack>
      }
    >
      <SideNavSection title="Workflows">
        {item('overview', 'Overview')}
        {item('conformers', 'Conformers', props.conformerCount)}
        {item('aggregation', 'Aggregation', props.structureCount)}
        {item('optimization', 'Geometry optimization')}
      </SideNavSection>
    </SideNav>
  )
}
