// Line icons drawn on one 24-unit grid with one stroke weight.
import type { SVGProps } from 'react'

const line = (d: string) => (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d={d} />
  </svg>
)

export const ArrowLeftIcon = line('M20 12H4m0 0 6.5-6.5M4 12l6.5 6.5')
export const PlusIcon = line('M12 5v14M5 12h14')
export const MinusIcon = line('M5 12h14')
