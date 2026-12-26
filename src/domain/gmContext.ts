import type { LogEntry } from './LogEntry'

export function gmContext(entries: LogEntry[], selected: LogEntry, radius: number): LogEntry[] {
  const sameGm = entries.filter((entry) => entry.gm.name === selected.gm.name)
  const index = sameGm.indexOf(selected)
  const start = Math.max(index - radius, 0)
  return sameGm.slice(start, index + radius + 1)
}
