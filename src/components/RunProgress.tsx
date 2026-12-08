import { useEffect, useState } from 'react'
import { Banner } from '@astryxdesign/core/Banner'
import { VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { VisuallyHidden } from '@astryxdesign/core/VisuallyHidden'
import { ProgressBar } from '@astryxdesign/core/ProgressBar'

interface Props {
  title: string
  detail: string
  startedAt: number
  /** Only pass when the service reports real progress. */
  percent?: number
}

// Static progress: elapsed time updates as text, nothing animates.
export default function RunProgress({ title, detail, startedAt, percent }: Props) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const seconds = Math.max(0, Math.floor((now - startedAt) / 1000))
  const elapsed = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

  // Only the title is announced; the ticking time stays outside the live region.
  return (
    <VStack gap={2}>
      <VisuallyHidden><VStack role="status"><Text>{title}</Text></VStack></VisuallyHidden>
      {percent === undefined
        ? <Banner status="info" title={`${title}, ${elapsed} elapsed`} description={detail} />
        : <>
          <ProgressBar label={title} value={percent} hasValueLabel />
          <Text color="secondary">{`${elapsed} elapsed. ${detail}`}</Text>
        </>}
    </VStack>
  )
}
