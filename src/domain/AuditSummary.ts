import type { Classification, ClassifiedEntry } from './GmProfile'

export interface AuditSummary {
  total: number
  byClassification: Record<Classification, number>
}

export function summarizeAudit(entries: ClassifiedEntry[]): AuditSummary {
  const byClassification: Record<Classification, number> = {
    noise: 0,
    normal: 0,
    highlight: 0,
    alert: 0,
  }
  for (const { classification } of entries) {
    byClassification[classification] += 1
  }
  return { total: entries.length, byClassification }
}
