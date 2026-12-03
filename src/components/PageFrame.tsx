// Same frame as the conformer results page (Astryx `table-page` template).
import type { ReactNode } from 'react'
import { Layout, LayoutContent, VStack } from '@astryxdesign/core/Layout'

export default function PageFrame({ children }: { children: ReactNode }) {
  return <Layout height="auto" contentWidth={960} content={<LayoutContent padding={0}><VStack padding={4} gap={6}>{children}</VStack></LayoutContent>} />
}
