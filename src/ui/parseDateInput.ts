export function parseFromInput(value: string): Date | null {
  if (value === '') return null
  return new Date(value + ':00.000Z')
}

export function parseToInput(value: string): Date | null {
  if (value === '') return null
  return new Date(value + ':59.999Z')
}

export function toDateInputValue(date: Date): string {
  return date.toISOString().slice(0, 16)
}
