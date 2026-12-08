import { useEffect, useRef, useState } from 'react'
import * as $3Dmol from '3dmol'
import { Button } from '@astryxdesign/core/Button'
import { Icon } from '@astryxdesign/core/Icon'
import { HStack, VStack } from '@astryxdesign/core/Layout'
import { MinusIcon, PlusIcon } from './icons'
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl'

type ViewStyle = 'ballAndStick' | 'stick' | 'sphere'

const STYLES = {
  ballAndStick: { stick: { radius: 0.14 }, sphere: { scale: 0.28 } },
  sphere: { sphere: { scale: 0.85 } },
  stick: { stick: { radius: 0.22 } },
}

export function MoleculeViewer3D({ xyzData, style = 'ballAndStick', height = 'calc(var(--spacing-12) * 9)' }: { xyzData: string; style?: ViewStyle; height?: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewerRef = useRef<ReturnType<typeof $3Dmol.createViewer> | null>(null)
  const [currentStyle, setCurrentStyle] = useState<ViewStyle>(style)

  useEffect(() => {
    const container = containerRef.current
    if (!container || !xyzData) return
    const viewer = $3Dmol.createViewer(container, { backgroundColor: 'white' })
    viewer.addModel(xyzData, 'xyz')
    viewer.zoomTo()
    viewerRef.current = viewer
    // The canvas does not follow its container on its own (sidebar, narrow windows).
    const observer = new ResizeObserver(() => { viewer.resize(); viewer.render() })
    observer.observe(container)
    return () => {
      observer.disconnect()
      viewerRef.current = null
      container.replaceChildren()
    }
  }, [xyzData])

  useEffect(() => {
    viewerRef.current?.setStyle({}, STYLES[currentStyle])
    viewerRef.current?.render()
  }, [currentStyle, xyzData])

  const zoom = (factor: number) => { viewerRef.current?.zoom(factor) }

  return (
    <VStack gap={2} width="100%">
      <HStack gap={2} hAlign="between" wrap="wrap">
        <SegmentedControl label="Molecule style" value={currentStyle} onChange={(value) => setCurrentStyle(value as ViewStyle)}>
          <SegmentedControlItem value="ballAndStick" label="Ball and stick" />
          <SegmentedControlItem value="sphere" label="Space filling" />
          <SegmentedControlItem value="stick" label="Stick" />
        </SegmentedControl>
        <HStack gap={2}>
          <Button label="Zoom in" tooltip="Zoom in" isIconOnly icon={<Icon icon={PlusIcon} />} onClick={() => zoom(1.2)} />
          <Button label="Zoom out" tooltip="Zoom out" isIconOnly icon={<Icon icon={MinusIcon} />} onClick={() => zoom(0.83)} />
          <Button label="Reset" onClick={() => { viewerRef.current?.zoomTo() }} />
        </HStack>
      </HStack>
      <VStack
        ref={containerRef}
        width="100%"
        height={height}
        style={{ position: 'relative', border: 'var(--border-width) solid var(--color-border-emphasized)', borderRadius: 'var(--radius-container)', overflow: 'hidden' }}
      />
    </VStack>
  )
}
