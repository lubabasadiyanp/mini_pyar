import type { MoleculeInput } from '../types/molecular'

export function formatFileSize(size: number): string {
  if (size < 1024) return `${size} bytes`
  return size < 1024 * 1024 ? `${(size / 1024).toFixed(1)} KB` : `${(size / (1024 * 1024)).toFixed(1)} MB`
}

// Written the chemist's way: no spaces, counts as subscripts.
export const formatFormula = (value: string) => value.replace(/\s+/g, '').replace(/\d/g, (digit) => String.fromCharCode(0x2080 + Number(digit)))

// Element counts in Hill order: carbon, hydrogen, then the rest alphabetically.
export function formula({ atoms }: MoleculeInput) {
  const counts = new Map<string, number>()
  atoms.forEach(({ element }) => counts.set(element, (counts.get(element) ?? 0) + 1))
  const rank = (element: string) => (counts.has('C') ? (element === 'C' ? 0 : element === 'H' ? 1 : 2) : 2)
  return formatFormula([...counts.keys()]
    .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
    .map((element) => `${element}${counts.get(element) === 1 ? '' : counts.get(element)}`)
    .join(''))
}
