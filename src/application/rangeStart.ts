import type { LogEntry } from '../domain/LogEntry'

export function rangeStart(entries: LogEntry[], days: number): Date | null {
  if (entries.length === 0) return null
  const DAY_MS = 24 * 60 * 60 * 1000
  let max = 0
  for (const entry of entries) {
    const date = entry.timestamp.getTime()
    if (date > max) max = date
  }
  return new Date(max - days * DAY_MS)
}
