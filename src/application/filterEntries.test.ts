import { describe, expect, it } from 'vitest'
import type { ClassifiedEntry } from '../domain/GmProfile'
import { commandEntry } from '../testing/fixtures'
import { filterEntries } from './filterEntries'

describe('filterEntries', () => {
  const entries: ClassifiedEntry[] = [
    { entry: commandEntry('die'), classification: 'alert' },
    { entry: commandEntry('ticket list'), classification: 'noise' },
    { entry: commandEntry('ban account'), classification: 'alert' },
  ]

  it('returns every entry when no classification is selected', () => {
    expect(filterEntries(entries, { classification: null })).toEqual(entries)
  })

  it('returns only the entries with the selected classification', () => {
    const alertEntries: ClassifiedEntry[] = [
      { entry: commandEntry('die'), classification: 'alert' },
      { entry: commandEntry('ban account'), classification: 'alert' },
    ]
    expect(filterEntries(entries, { classification: 'alert' })).toEqual(alertEntries)
  })
})
