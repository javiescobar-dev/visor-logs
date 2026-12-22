import { describe, it, expect } from 'vitest'
import type { Position } from './LogEntry'
import { goToPositionCommand } from './goCommand'

describe('goCommand', () => {
  it('builds a .go xyz command with coordinates and map', () => {
    const position: Position = {
      x: -4724,
      y: -4338.534668,
      z: 338.884521,
      map: { id: 0, name: 'Eastern Kingdoms' },
      area: { id: 38, name: 'Loch Modan' },
      zone: null,
    }
    expect(goToPositionCommand(position)).toBe('.go xyz -4724 -4338.534668 338.884521 0')
  })
})
