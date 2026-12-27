import { describe, it, expect } from 'vitest'
import { splitMoney } from './money'

describe('splitMoney', () => {
  it('splits copper into gold, silver and copper', () => {
    expect(splitMoney(50000)).toEqual({ gold: 5, silver: 0, copper: 0 })
    expect(splitMoney(1234567)).toEqual({ gold: 123, silver: 45, copper: 67 })
    expect(splitMoney(99)).toEqual({ gold: 0, silver: 0, copper: 99 })
  })
})
