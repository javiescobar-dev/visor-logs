import { describe, it, expect } from 'vitest'
import type { ClassifiedEntry } from './GmProfile'
import { commandEntry } from '../testing/fixtures'
import { countByGm } from './gmActivity'

function entryBy(name: string): ClassifiedEntry {
  return {
    entry: commandEntry('die', { gm: { name, guidFull: null, guidLow: null, account: 0 } }),
    classification: 'normal',
  }
}

describe('countByGm', () => {
  it('counts entries per GM', () => {
    const entries = [entryBy('Velkaris'), entryBy('Velkaris'), entryBy('Mirael')]
    expect(countByGm(entries)).toEqual([
      { name: 'Velkaris', total: 2 },
      { name: 'Mirael', total: 1 },
    ])
  })

  it('sorts by activity, then by name', () => {
    const entries = [
      entryBy('Thrandor'),
      entryBy('Mirael'),
      entryBy('Velkaris'),
      entryBy('Velkaris'),
    ]
    expect(countByGm(entries).map((gm) => gm.name)).toEqual(['Velkaris', 'Mirael', 'Thrandor'])
  })
})
