// Line icons drawn on one 24-unit grid with one stroke weight.
import type { SVGProps } from 'react'

const line = (d: string) => (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d={d} />
  </svg>
)

export const PlusIcon = line('M12 5v14M5 12h14')
export const MinusIcon = line('M5 12h14')
export const TrashIcon = line('M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5')
export const UploadIcon = line('M12 16V4m0 0L7 9m5-5 5 5M4 20h16')
export const HomeIcon = line('M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-6h4v6')
export const ArrowUpRightIcon = line('M7 17 17 7M9 7h8v8')
export const ClarityIcon = line('M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z')
