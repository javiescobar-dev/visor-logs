import type { Classification, ClassifiedEntry } from '../domain/GmProfile'

export interface EntryFilter {
  classification: Classification | null // null = sin filtrar por clasificación
}

export function filterEntries(entries: ClassifiedEntry[], filter: EntryFilter): ClassifiedEntry[] {
  const { classification } = filter
  if (classification === null) return entries
  return entries.filter((c) => c.classification === classification)
}
