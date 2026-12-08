import type { Conformer } from '../types/molecular'

export const ENERGY_UNITS = {
  'kcal/mol': { perHartree: 627.509474, digits: 2 },
  'kJ/mol': { perHartree: 2625.49964, digits: 2 },
} as const

export type EnergyUnit = keyof typeof ENERGY_UNITS

export function saveFile(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function csvCell(value: string | number) {
  const text = String(value)
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function conformersToCsv(conformers: Conformer[], unit: EnergyUnit) {
  const { perHartree, digits } = ENERGY_UNITS[unit]
  const sorted = [...conformers].sort((a, b) => a.energy - b.energy)
  const header = ['rank', 'conformer', 'energy_hartree', `relative_energy_${unit.replace('/', '_per_')}`, 'status']
  const rows = sorted.map((item) => [
    item.rank + 1,
    item.id,
    item.energy.toFixed(8),
    ((item.energy - sorted[0].energy) * perHartree).toFixed(digits),
    item.backendStatus ?? 'unknown',
  ])
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}
