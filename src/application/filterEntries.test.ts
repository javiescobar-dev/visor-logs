import { describe, expect, it } from 'vitest'
import type { ClassifiedEntry } from '../domain/GmProfile'
import { actionEntry, commandEntry } from '../testing/fixtures'
import { filterEntries } from './filterEntries'

describe('filterEntries', () => {
  const VELKARIS = { name: 'Velkaris', guidFull: null, guidLow: null, account: 1 }
  const entries: ClassifiedEntry[] = [
    { entry: commandEntry('die'), classification: 'alert' },
    { entry: commandEntry('ticket list'), classification: 'noise' },
    { entry: commandEntry('ban account'), classification: 'alert' },
    { entry: actionEntry('mail money: 50000 to: Thrandor'), classification: 'highlight' },
    { entry: commandEntry('die', { gm: VELKARIS }), classification: 'alert' },
    { entry: commandEntry('ticket list', { gm: VELKARIS }), classification: 'noise' },
  ]

  it('returns every entry when no criteria are set', () => {
    expect(filterEntries(entries, { classification: null, text: '' })).toEqual(entries)
  })

  it('returns only the entries with the selected classification', () => {
    expect(filterEntries(entries, { classification: 'alert', text: '' })).toEqual([
      entries[0],
      entries[2],
      entries[4],
    ])
  })

  it('finds entries by command text ignoring case', () => {
    expect(filterEntries(entries, { classification: null, text: 'BAN' })).toEqual([entries[2]])
  })

  it('finds action type entries correctly', () => {
    const actionEntries: ClassifiedEntry[] = [
      { entry: actionEntry('mail money: 50000 to: Thrandor'), classification: 'highlight' },
    ]
    expect(filterEntries(entries, { classification: null, text: 'Thrandor' })).toEqual(
      actionEntries,
    )
  })

  it('finds entries with gm name correctly', () => {
    expect(filterEntries(entries, { classification: null, text: 'velkaris' })).toEqual([
      entries[4],
      entries[5],
    ])
  })

  it('combines text and classification criteria', () => {
    expect(filterEntries(entries, { classification: 'alert', text: 'velkaris' })).toEqual([
      entries[4],
    ])
  })
})
