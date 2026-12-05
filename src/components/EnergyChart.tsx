// Astryx core has no chart component, so this is plain SVG coloured with theme tokens.
import { useState } from 'react'
import { VStack } from '@astryxdesign/core/Layout'
import { Text } from '@astryxdesign/core/Text'
import { useIsNarrow } from '../data/useIsNarrow'

interface Props {
  points: { id: string; label: string; value: number }[]
  digits: number
  selectedId: string
  onSelect: (id: string) => void
}

// Plot area in viewBox units.
const LEFT = 64
const TOP = 40
const BASE = 232

// Smallest 1, 2, 2.5 or 5 step that covers the data in about four intervals.
function niceAxis(max: number) {
  const raw = (max || 1) / 4
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const factor = [1, 2, 2.5, 5, 10].find((candidate) => candidate * magnitude >= raw)!
  const step = magnitude * factor
  const count = Math.ceil((max || 1) / step)
  const decimals = Math.max(0, -Math.floor(Math.log10(step)) + (factor === 2.5 ? 1 : 0))
  return { top: step * count, ticks: Array.from({ length: count + 1 }, (_, index) => index * step), decimals }
}

export default function EnergyChart({ points, digits, selectedId, onSelect }: Props) {
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const isNarrow = useIsNarrow()
  if (points.length < 2) return <Text color="secondary">Only one conformer is shown, so there is no energy difference to plot</Text>
  // Narrow screens draw at close to 1:1 and scroll sideways when there are many conformers.
  const width = isNarrow ? Math.max(360, LEFT + 64 * points.length + 16) : 1120
  const RIGHT = width - 16
  const { top, ticks, decimals } = niceAxis(Math.max(...points.map((point) => point.value)))
  const slot = (RIGHT - LEFT) / points.length
  const yAt = (value: number) => BASE - (value / top) * (BASE - TOP)
  const text = { fill: 'var(--color-text-secondary)', fontSize: 'var(--text-body-size)', fontVariantNumeric: 'tabular-nums' }
  const strong = { ...text, fill: 'var(--color-text-primary)' }

  return (
    <VStack width="100%" style={isNarrow ? { overflowX: 'auto' } : undefined}>
    <svg viewBox={`0 0 ${width} 320`} width="100%" role="group" aria-label="Relative energy by conformer rank" style={isNarrow ? { minWidth: width, flexShrink: 0 } : undefined}>
      {ticks.map((tick) => (
        <g key={tick}>
          <line x1={LEFT} x2={RIGHT} y1={yAt(tick)} y2={yAt(tick)} style={{ stroke: 'var(--color-border)' }} />
          <text x={LEFT - 8} y={yAt(tick) + 4} textAnchor="end" style={text}>{tick.toFixed(decimals)}</text>
        </g>
      ))}
      {points.map((point, index) => {
        const x = LEFT + slot * (index + 0.5)
        const y = yAt(point.value)
        const isSelected = point.id === selectedId
        const mark = isSelected ? 'var(--color-accent)' : 'var(--color-text-secondary)'
        return (
          <g
            key={point.id}
            role="button"
            tabIndex={0}
            aria-label={`Select ${point.id}, relative energy ${point.value.toFixed(digits)}`}
            aria-pressed={isSelected}
            onClick={() => onSelect(point.id)}
            onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(point.id) } }}
            onFocus={(event) => { if (event.currentTarget.matches(':focus-visible')) setFocusedId(point.id) }}
            onBlur={() => setFocusedId(null)}
            style={{ cursor: 'pointer', outline: 'none' }}
          >
            {/* Full-height hit target that doubles as the keyboard focus outline. */}
            <rect
              x={x - Math.min(slot, 120) / 2}
              y={8}
              width={Math.min(slot, 120)}
              height={272}
              pointerEvents="all"
              style={{ fill: 'none', stroke: focusedId === point.id ? 'var(--color-accent)' : 'none', strokeWidth: 'calc(var(--border-width) * 2)' }}
            />
            <line x1={x} x2={x} y1={BASE} y2={y} style={{ stroke: mark, strokeWidth: isSelected ? 'calc(var(--border-width) * 4)' : 'calc(var(--border-width) * 2)' }} />
            <circle cx={x} cy={y} r={isSelected ? 8 : 5} style={{ fill: mark }} />
            <text x={x} y={y - 16} textAnchor="middle" style={isSelected ? strong : text}>{point.value.toFixed(digits)}</text>
            <text x={x} y={BASE + 28} textAnchor="middle" style={isSelected ? strong : text}>{point.label}</text>
          </g>
        )
      })}
      <text x={(LEFT + RIGHT) / 2} y={308} textAnchor="middle" style={text}>Conformer rank</text>
    </svg>
    </VStack>
  )
}
