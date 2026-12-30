import { describe, it, expect } from 'vitest'
import { removesItem } from './itemCommand'

describe('removesItem', () => {
  it('detects a negative amount, also in abbreviated commands', () => {
    expect(removesItem('additem 49426 -5')).toBe(true)
    expect(removesItem('.add 49426 -5')).toBe(true)
  })

  it('accepts game links, even if their name has spaces', () => {
    const link = '|cffa335ee|Hitem:47303:0|h[Elección de la muerte]|h|r'
    expect(removesItem(`additem ${link} -2`)).toBe(true)
  })

  it('rejects items given and other commands', () => {
    expect(removesItem('additem 49426 5')).toBe(false)
    expect(removesItem('additem 49426')).toBe(false)
    expect(removesItem('modify money -5')).toBe(false)
  })
})
