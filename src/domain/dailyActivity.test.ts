import { describe, it, expect } from 'vitest'
import type { Classification, ClassifiedEntry } from './GmProfile'
import { commandEntry } from '../testing/fixtures'
import { countByDay, groupDays, type DailyActivity } from './dailyActivity'

function entryAt(iso: string, classification: Classification = 'normal'): ClassifiedEntry {
  return { entry: commandEntry('die', { timestamp: new Date(iso) }), classification }
}

describe('countByDay', () => {
  it('counts entries and alerts per day', () => {
    const entries = [
      entryAt('2025-01-01T10:00:00Z'),
      entryAt('2025-01-01T23:30:00Z', 'alert'),
      entryAt('2025-01-02T09:00:00Z'),
    ]

    expect(countByDay(entries)).toEqual([
      { day: '2025-01-01', total: 2, alerts: 1 },
      { day: '2025-01-02', total: 1, alerts: 0 },
    ])
  })
  it('fills the days without activity with zeros', () => {
    const entries = [entryAt('2025-01-01T10:00:00Z'), entryAt('2025-01-04T10:00:00Z')]

    expect(countByDay(entries)).toEqual([
      { day: '2025-01-01', total: 1, alerts: 0 },
      { day: '2025-01-02', total: 0, alerts: 0 },
      { day: '2025-01-03', total: 0, alerts: 0 },
      { day: '2025-01-04', total: 1, alerts: 0 },
    ])
  })

  it('returns an empty list when there are no entries', () => {
    expect(countByDay([])).toEqual([])
  })
})

describe('groupDays', () => {
  const days: DailyActivity[] = [
    { day: '2025-01-01', total: 10, alerts: 1 },
    { day: '2025-01-02', total: 20, alerts: 0 },
    { day: '2025-01-03', total: 30, alerts: 2 },
    { day: '2025-01-04', total: 40, alerts: 0 },
    { day: '2025-01-05', total: 50, alerts: 3 },
  ]

  it('keeps one period per day when they fit', () => {
    expect(groupDays(days.slice(0, 2), 5)).toEqual([
      { from: '2025-01-01', to: '2025-01-01', total: 10, alerts: 1 },
      { from: '2025-01-02', to: '2025-01-02', total: 20, alerts: 0 },
    ])
  })

  it('merges consecutive days when there are too many', () => {
    expect(groupDays(days, 3)).toEqual([
      { from: '2025-01-01', to: '2025-01-02', total: 30, alerts: 1 },
      { from: '2025-01-03', to: '2025-01-04', total: 70, alerts: 2 },
      { from: '2025-01-05', to: '2025-01-05', total: 50, alerts: 3 },
    ])
  })
})
