import type { Classification, ClassifiedEntry } from '../domain/GmProfile'

export interface EntryFilter {
  classification: Classification | null // null = sin filtrar por clasificación
  text: string // '' = sin filtro
}

export function filterEntries(entries: ClassifiedEntry[], filter: EntryFilter): ClassifiedEntry[] {
  return entries.filter((c) => matchesClassification(c, filter) && matchesText(c, filter))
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
