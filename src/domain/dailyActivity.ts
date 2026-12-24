import type { ClassifiedEntry } from './GmProfile'

export interface DailyActivity {
  day: string // 'YYYY-MM-DD'
  total: number
  alerts: number
}

export function countByDay(entries: ClassifiedEntry[]): DailyActivity[] {
  const DAY_MS = 24 * 60 * 60 * 1000
  const days = new Map<string, DailyActivity>()
  for (const { entry, classification } of entries) {
    const day = entry.timestamp.toISOString().slice(0, 10)
    const activity = days.get(day) ?? { day, total: 0, alerts: 0 }
    if (classification === 'alert') activity.alerts += 1
    activity.total += 1
    days.set(day, activity)
  }

  const sortedDays = Array.from(days.keys()).sort()
  const first = sortedDays[0]
  const last = sortedDays[sortedDays.length - 1]
  if (first === undefined || last === undefined) return []

  const activity: DailyActivity[] = []
  for (let time = Date.parse(first); time <= Date.parse(last); time += DAY_MS) {
    const day = new Date(time).toISOString().slice(0, 10)
    activity.push(days.get(day) ?? { day, total: 0, alerts: 0 })
  }
  return activity
}

export interface ActivityPeriod {
  from: string // primer día del tramo, 'YYYY-MM-DD'
  to: string // último día del tramo, incluido
  total: number
  alerts: number
}

export function groupDays(activity: DailyActivity[], maxPeriods: number): ActivityPeriod[] {
  const size = Math.ceil(activity.length / maxPeriods)
  const periods: ActivityPeriod[] = []

  for (const [index, { day, total, alerts }] of activity.entries()) {
    const current = periods[periods.length - 1] // el tramo que se está llenando
    if (current === undefined || index % size === 0) {
      periods.push({ from: day, to: day, total, alerts })
    } else {
      current.to = day
      current.total += total
      current.alerts += alerts
    }
  }
  return periods
}
