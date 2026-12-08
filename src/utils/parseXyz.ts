import type { Atom } from '../types/molecular'

export function parseXyz(text: string): Atom[] {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 3) throw new Error('The file does not contain a complete XYZ structure.')

  const atomCount = Number.parseInt(lines[0].trim(), 10)
  if (!Number.isInteger(atomCount) || atomCount < 1) {
    throw new Error('The first line must contain the atom count.')
  }

  const coordinateLines = lines.slice(2, 2 + atomCount)
  if (coordinateLines.length !== atomCount) throw new Error('The file has fewer coordinates than its atom count.')

  const atoms = coordinateLines.map((line) => {
    const [element, x, y, z] = line.trim().split(/\s+/)
    const coordinates = [Number(x), Number(y), Number(z)]
    if (!element || coordinates.some((value) => !Number.isFinite(value))) {
      throw new Error('One or more XYZ coordinate rows are invalid.')
    }
    return { element: element[0].toUpperCase() + element.slice(1).toLowerCase(), x: coordinates[0], y: coordinates[1], z: coordinates[2] }
  })

  return atoms
}
