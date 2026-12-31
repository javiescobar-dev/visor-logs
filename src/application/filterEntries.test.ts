import { describe, expect, it } from 'vitest'
import type { ClassifiedEntry } from '../domain/GmProfile'
import { actionEntry, commandEntry } from '../testing/fixtures'
import { filterEntries, type EntryFilter } from './filterEntries'

describe('filterEntries', () => {
  const NO_FILTER: EntryFilter = {
    classifications: [],
    text: '',
    account: null,
    character: null,
    from: null,
    to: null,
  }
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
    expect(filterEntries(entries, NO_FILTER)).toEqual(entries)
  })

  it('returns only the entries with the selected classification', () => {
    expect(filterEntries(entries, { ...NO_FILTER, classifications: ['alert'] })).toEqual([
      entries[0],
      entries[2],
      entries[4],
    ])
  })

  it('finds entries by command text ignoring case', () => {
    expect(filterEntries(entries, { ...NO_FILTER, text: 'BAN' })).toEqual([entries[2]])
  })

  it('finds action type entries correctly', () => {
    const actionEntries: ClassifiedEntry[] = [
      { entry: actionEntry('mail money: 50000 to: Thrandor'), classification: 'highlight' },
    ]
    expect(filterEntries(entries, { ...NO_FILTER, text: 'Thrandor' })).toEqual(actionEntries)
  })

  it('finds entries with gm name correctly', () => {
    expect(filterEntries(entries, { ...NO_FILTER, text: 'velkaris' })).toEqual([
      entries[4],
      entries[5],
    ])
  })

  it('returns only the entries of the selected GM', () => {
    expect(filterEntries(entries, { ...NO_FILTER, character: 'Velkaris' })).toEqual([
      entries[4],
      entries[5],
    ])
  })

  it('matches the full GM name, not a fragment', () => {
    expect(filterEntries(entries, { ...NO_FILTER, character: 'Vel' })).toEqual([])
  })

  it('combines text and classification criteria', () => {
    expect(
      filterEntries(entries, { ...NO_FILTER, classifications: ['alert'], text: 'velkaris' }),
    ).toEqual([entries[4]])
  })

  describe('account', () => {
    const as = (name: string, account: number): ClassifiedEntry => ({
      entry: commandEntry('die', { gm: { name, guidFull: null, guidLow: null, account } }),
      classification: 'normal',
    })
    const main = as('Velkaris', 1)
    const alt = as('Velkbank', 1)
    const namesake = as('Velkaris', 2) // mismo nombre, otra cuenta

    it('returns every character of the selected account', () => {
      expect(filterEntries([main, alt, namesake], { ...NO_FILTER, account: 1 })).toEqual([
        main,
        alt,
      ])
    })

    it('combines account and character', () => {
      expect(
        filterEntries([main, alt, namesake], { ...NO_FILTER, account: 1, character: 'Velkaris' }),
      ).toEqual([main])
    })
  })

  describe('date range', () => {
    const at = (time: string) => new Date(`2025-01-01T${time}Z`)
    const timed: ClassifiedEntry[] = [
      { entry: commandEntry('die', { timestamp: at('09:00:00') }), classification: 'alert' },
      { entry: commandEntry('die', { timestamp: at('10:00:00') }), classification: 'alert' },
      { entry: commandEntry('die', { timestamp: at('11:00:00') }), classification: 'alert' },
    ]

    it('excludes entries before from, including the boundary', () => {
      expect(filterEntries(timed, { ...NO_FILTER, from: at('10:00:00') })).toEqual([
        timed[1],
        timed[2],
      ])
    })

    it('excludes entries after to, including the boundary', () => {
      expect(filterEntries(timed, { ...NO_FILTER, to: at('10:00:00') })).toEqual([
        timed[0],
        timed[1],
      ])
    })

    it('combines from and to', () => {
      expect(
        filterEntries(timed, { ...NO_FILTER, from: at('10:00:00'), to: at('10:00:00') }),
      ).toEqual([timed[1]])
    })
  })

  it('finds a command whatever abbreviation the log or the search uses', () => {
    const quests: ClassifiedEntry[] = [
      { entry: commandEntry('quest add 24579'), classification: 'normal' },
      { entry: commandEntry('.q add 24579'), classification: 'normal' },
      { entry: commandEntry('quest remove 24579'), classification: 'normal' },
    ]
    const expected = [quests[0], quests[1]]
    expect(filterEntries(quests, { ...NO_FILTER, text: 'quest add' })).toEqual(expected)
    expect(filterEntries(quests, { ...NO_FILTER, text: 'que ad' })).toEqual(expected)
  })

  it('accepts the leading dot shown on screen', () => {
    expect(filterEntries(entries, { ...NO_FILTER, text: '.ban account' })).toEqual([entries[2]])
  })

  it('finds actions by their Spanish name, with or without accents', () => {
    const mail: ClassifiedEntry = {
      entry: actionEntry('mail money: 50000 to: Thrandor (Account: 512999)'),
      classification: 'highlight',
    }
    const deposit: ClassifiedEntry = {
      entry: actionEntry('deposit money (Amount: 50000) to guild bank (Guild ID 12)'),
      classification: 'highlight',
    }
    const search = (text: string) => filterEntries([mail, deposit], { ...NO_FILTER, text })

    expect(search('depósito')).toEqual([deposit])
    expect(search('deposito')).toEqual([deposit])
    expect(search('dinero')).toEqual([mail, deposit])
    expect(search('correo thrandor')).toEqual([mail])
    expect(search('mail money')).toEqual([mail]) // el texto original sigue valiendo
  })

  it('does not match every action when the search has no words', () => {
    const mail: ClassifiedEntry = {
      entry: actionEntry('mail money: 50000 to: Thrandor (Account: 512999)'),
      classification: 'highlight',
    }
    expect(filterEntries([mail], { ...NO_FILTER, text: '.' })).toEqual([])
  })

  it('returns the entries with any of the selected classifications', () => {
    const result = filterEntries(entries, {
      ...NO_FILTER,
      classifications: ['alert', 'highlight'],
    })
    expect(result.map((c) => c.classification)).toEqual(['alert', 'alert', 'highlight', 'alert'])
  })
})
