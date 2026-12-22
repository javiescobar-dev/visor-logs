import type { Classification, ClassifiedEntry } from '../domain/GmProfile'

export interface EntryFilter {
  classification: Classification | null // null = sin filtrar por clasificación
  text: string // '' = sin filtro
  gm: string | null // null = todos los GMs
  from: Date | null // null = sin limite
  to: Date | null
}

export function filterEntries(entries: ClassifiedEntry[], filter: EntryFilter): ClassifiedEntry[] {
  return entries.filter(
    (c) =>
      matchesClassification(c, filter) &&
      matchesText(c, filter) &&
      matchesDateRange(c, filter) &&
      matchesGm(c, filter),
  )
}

function matchesClassification(c: ClassifiedEntry, filter: EntryFilter): boolean {
  return filter.classification === null || c.classification === filter.classification
}

function matchesText(c: ClassifiedEntry, filter: EntryFilter): boolean {
  if (filter.text === '') return true
  const query = filter.text.toLowerCase()
  const text = c.entry.kind === 'command' ? c.entry.commandText : c.entry.actionText
  return text.toLowerCase().includes(query) || c.entry.gm.name.toLowerCase().includes(query)
}

function matchesDateRange(c: ClassifiedEntry, filter: EntryFilter): boolean {
  const time = c.entry.timestamp.getTime()
  if (filter.from !== null && time < filter.from.getTime()) return false
  if (filter.to !== null && time > filter.to.getTime()) return false
  return true
}

function matchesGm(c: ClassifiedEntry, filter: EntryFilter): boolean {
  return filter.gm === null || c.entry.gm.name === filter.gm
}
