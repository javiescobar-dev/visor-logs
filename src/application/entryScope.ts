import type { LogEntry } from '../domain/LogEntry'

// De quién y de cuándo: lo que comparten los filtros de líneas y de tickets
export interface EntryScope {
  account: number | null // null = todas las cuentas
  character: string | null // null = todos los personajes
  from: Date | null // null = sin límite
  to: Date | null
}

export function matchesScope(entry: LogEntry, scope: EntryScope): boolean {
  return (
    matchesDateRange(entry, scope) && matchesCharacter(entry, scope) && matchesAccount(entry, scope)
  )
}

function matchesDateRange(entry: LogEntry, scope: EntryScope): boolean {
  const time = entry.timestamp.getTime()
  if (scope.from !== null && time < scope.from.getTime()) return false
  if (scope.to !== null && time > scope.to.getTime()) return false
  return true
}

function matchesCharacter(entry: LogEntry, scope: EntryScope): boolean {
  return scope.character === null || entry.gm.name === scope.character
}

function matchesAccount(entry: LogEntry, scope: EntryScope): boolean {
  return scope.account === null || entry.gm.account === scope.account
}
