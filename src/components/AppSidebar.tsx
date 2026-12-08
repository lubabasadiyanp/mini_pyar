import { useAppShellMobile } from '@astryxdesign/core/AppShell'
import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { Card } from '@astryxdesign/core/Card'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { HomeIcon, TrashIcon, UploadIcon } from './icons'
import { SideNav, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav'
import { StatusDot } from '@astryxdesign/core/StatusDot'
import { Text } from '@astryxdesign/core/Text'

export type Section = 'overview' | 'conformers' | 'aggregation' | 'optimization'

interface Props {
  section: Section
  onNavigate: (section: Section) => void
  filename?: string
  atomCount?: number
  conformerCount: number
  structureCount: number
  runs: string[]
  onRemove: () => void
  onUpload: () => void
  onHome: () => void
}

export default function AppSidebar(props: Props) {
  const { closeMobileNav } = useAppShellMobile()
  const leaveFor = (action: () => void) => () => { closeMobileNav(); action() }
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
      header={
        <HStack className="sidebar-brand-heading" gap={2} vAlign="center" hAlign="between">
          <VStack gap={0}>
            <span className="sidebar-brand-wordmark"><span>PY</span>AR<span className="sidebar-brand-dot">·</span>MOLECULAR</span>
            <Text type="supporting" color="secondary">Analysis workspace</Text>
          </VStack>
          <Button label="Home" tooltip="Home" size="sm" variant="ghost" isIconOnly icon={<Icon icon={HomeIcon} />} onClick={leaveFor(props.onHome)} style={{ marginInlineEnd: 'var(--spacing-3)' }} />
        </HStack>
      }
      topContent={
        <VStack paddingInline={2}>
          {props.filename ? (
            <Card padding={3} width="100%">
              <HStack gap={2} hAlign="between" vAlign="start">
                <VStack gap={0}>
                  <Text weight="semibold" wordBreak="break-all">{props.filename}</Text>
                  <Text type="supporting" color="secondary">{`${props.atomCount} atoms, XYZ`}</Text>
                </VStack>
                <Button label="Remove molecule" tooltip="Remove molecule" size="sm" variant="ghost" isIconOnly icon={<Icon icon={TrashIcon} />} onClick={props.onRemove} />
              </HStack>
            </Card>
          ) : (
            <Button label="Upload XYZ file" variant="primary" icon={<Icon icon={UploadIcon} />} onClick={leaveFor(props.onUpload)} />
          )}
        </VStack>
      }
      footer={props.runs.length > 0 ? (
        <VStack gap={2} paddingInline={2} role="status">
          {props.runs.map((run) => (
            <HStack key={run} gap={2} vAlign="center">
              <StatusDot variant="accent" label={run} />
              <Text type="supporting">{run}</Text>
            </HStack>
          ))}
        </VStack>
      ) : undefined}
    >
      <SideNavSection title="Workflows" className="workflow-navigation-section">
        {item('overview', 'Overview')}
        {item('conformers', 'Conformers', props.conformerCount)}
        {item('aggregation', 'Aggregation', props.structureCount)}
        {item('optimization', 'Geometry optimization')}
      </SideNavSection>
    </SideNav>
  )
}
