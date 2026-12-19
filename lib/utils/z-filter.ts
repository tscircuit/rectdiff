export function normalizeZValues(zValues: number[]): number[] {
  return [...new Set(zValues)].sort((a, b) => a - b)
}

export function parseZFilterInput(input: string): number[] | null {
  const trimmed = input.trim()
  if (trimmed === "") return null

  const parts = trimmed.split(",")
  const zValues: number[] = []
  for (const part of parts) {
    const token = part.trim()
    if (!/^\d+$/.test(token)) return null
    zValues.push(Number(token))
  }

  return normalizeZValues(zValues)
}

export function matchesExactZFilter(
  zValues: number[],
  selectedZValues: number[] | null,
): boolean {
  if (!selectedZValues) return true

  const normalized = normalizeZValues(zValues)
  if (normalized.length !== selectedZValues.length) return false

  return normalized.every((z, index) => z === selectedZValues[index])
}
