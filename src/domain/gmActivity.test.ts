import { describe, it, expect } from 'vitest'
import type { Classification, ClassifiedEntry } from './GmProfile'
import { commandEntry } from '../testing/fixtures'
import { countByAccount, countByGm } from './gmActivity'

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

function entryFrom(
  account: number,
  name: string,
  classification: Classification = 'normal',
): ClassifiedEntry {
  return {
    entry: commandEntry('die', { gm: { name, guidFull: null, guidLow: null, account } }),
    classification,
  }
}

describe('countByAccount', () => {
  it('counts entries and alerts per account, most active first', () => {
    const entries = [
      entryFrom(2, 'Mirael'),
      entryFrom(1, 'Velkaris', 'alert'),
      entryFrom(1, 'Velkbank'),
    ]

    expect(countByAccount(entries)).toMatchObject([
      { account: 1, total: 2, alerts: 1 },
      { account: 2, total: 1, alerts: 0 },
    ])
  })

  it('sorts by total even when another account has more alerts', () => {
    const entries = [
      entryFrom(2, 'Mirael', 'alert'),
      entryFrom(1, 'Velkaris'),
      entryFrom(1, 'Velkaris'),
    ]

    expect(countByAccount(entries).map((a) => a.account)).toEqual([1, 2])
  })

  it('lists the characters of each account, most used first', () => {
    const entries = [
      entryFrom(1, 'Velkbank'),
      entryFrom(1, 'Velkaris', 'alert'),
      entryFrom(1, 'Velkaris'),
    ]

    expect(countByAccount(entries)[0]?.characters).toEqual([
      { name: 'Velkaris', total: 2, alerts: 1 },
      { name: 'Velkbank', total: 1, alerts: 0 },
    ])
  })
})
