import { describe, expect, it } from 'vitest'
import { nextIndex } from './nextIndex'

describe('nextIndex', () => {
  it('moves inside limits', () => {
    expect(nextIndex(5, 1, 10)).toBe(6)
    expect(nextIndex(5, -1, 10)).toBe(4)
  })

  it('does not exceed limits', () => {
    expect(nextIndex(9, 1, 10)).toBe(9)
    expect(nextIndex(0, -1, 10)).toBe(0)
  })

  it('without selection starts on first line', () => {
    expect(nextIndex(-1, 1, 10)).toBe(0)
  })

  it('big jumps start on limit', () => {
    expect(nextIndex(5, -Infinity, 10)).toBe(0)
    expect(nextIndex(5, Infinity, 10)).toBe(9)
  })
})
