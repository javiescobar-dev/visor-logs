import type { LogEntry } from './LogEntry'

export function gmContext(entries: LogEntry[], selected: LogEntry, radius: number): LogEntry[] {
  const sameAccount = entries.filter((entry) => entry.gm.account === selected.gm.account)
  const index = sameAccount.indexOf(selected)
  const start = Math.max(index - radius, 0)
  return sameAccount.slice(start, index + radius + 1)
}
