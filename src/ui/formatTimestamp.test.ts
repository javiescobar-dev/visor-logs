import { describe, expect, it } from 'vitest'
import { formatTimestamp } from './formatTimestamp'

describe('formatTimestamp', () => {
  it('formats as in the log, without timezone shift', () => {
    const date = new Date('2025-03-03T19:49:26Z')
    expect(formatTimestamp(date)).toBe('2025-03-03 19:49:26')
  })
})
