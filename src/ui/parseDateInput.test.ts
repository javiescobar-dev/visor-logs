import { describe, expect, it } from 'vitest'
import { parseFromInput, parseToInput, toDateInputValue } from './parseDateInput'

describe('parseDateInput', () => {
  it('returns null for an empty from input', () => {
    expect(parseFromInput('')).toBe(null)
  })

  it('from starts at the beginning of the minute in UTC', () => {
    expect(parseFromInput('2025-03-03T10:05')).toStrictEqual(new Date('2025-03-03T10:05:00.000Z'))
  })

  it('returns null for an empty to imput', () => {
    expect(parseToInput('')).toBe(null)
  })

  it('to ends at the last millisecond of the minute in UTC', () => {
    expect(parseToInput('2025-03-03T10:05')).toStrictEqual(new Date('2025-03-03T10:05:59.999Z'))
  })

  it('formats correctly input date value', () => {
    expect(toDateInputValue(new Date('2025-02-01T19:49:26Z'))).toEqual('2025-02-01T19:49')
  })
})
