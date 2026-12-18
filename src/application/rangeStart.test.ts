import { describe, expect, it } from 'vitest'
import { rangeStart } from './rangeStart'
import { commandEntry } from '../testing/fixtures'

describe('rangeStart', () => {
  const at = (iso: string) => commandEntry('die', { timestamp: new Date(iso) })

  it('returns null with empty entries', () => {
    expect(rangeStart([], 0)).toBe(null)
    expect(rangeStart([], 30)).toBe(null)
  })

  it('returns correct date with single entry', () => {
    const entries = [at('2025-03-03T19:49:26Z')]
    expect(rangeStart(entries, 30)).toEqual(new Date('2025-02-01T19:49:26Z'))
  })

  it('uses the most recent entry even if it is not the last one', () => {
    const entries = [
      at('2025-01-02T19:49:26Z'),
      at('2025-03-03T19:49:26Z'),
      at('2025-03-02T19:49:26Z'),
    ]
    expect(rangeStart(entries, 30)).toEqual(new Date('2025-02-01T19:49:26Z'))
  })
})
