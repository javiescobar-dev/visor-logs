import type { ClassifiedEntry } from './GmProfile'

export interface GmActivity {
  name: string
  total: number
}

export function countByGm(entries: ClassifiedEntry[]): GmActivity[] {
  const counts = new Map<string, number>()

  for (const { entry } of entries) {
    const name = entry.gm.name
    counts.set(name, (counts.get(name) ?? 0) + 1)
  }

  return Array.from(counts, ([name, total]) => ({ name, total })).sort(
    (a, b) => b.total - a.total || a.name.localeCompare(b.name),
  )
}
