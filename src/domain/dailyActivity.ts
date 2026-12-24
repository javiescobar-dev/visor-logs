import type { ClassifiedEntry } from './GmProfile'

export interface DailyActivity {
  day: string // 'YYYY-MM-DD'
  total: number
  alerts: number
}

export function countByDay(entries: ClassifiedEntry[]): DailyActivity[] {
  const days = new Map<string, DailyActivity>()
  for (const { entry, classification } of entries) {
    const day = entry.timestamp.toISOString().slice(0, 10)
    const activity = days.get(day) ?? { day, total: 0, alerts: 0 }
    if (classification === 'alert') activity.alerts += 1
    activity.total += 1
    days.set(day, activity)
  }
  return Array.from(days.values())
}
