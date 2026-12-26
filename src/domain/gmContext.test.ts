import { describe, it, expect } from 'vitest'
import { commandEntry } from '../testing/fixtures'
import { gmContext } from './gmContext'

function by(name: string, commandText: string, lineNumber: number) {
  return commandEntry(commandText, {
    gm: { name, guidFull: null, guidLow: null, account: 0 },
    lineNumber,
  })
}

describe('gmContext', () => {
  let lineNumber = 1
  const first = by('Velkaris', 'appear', lineNumber++)
  const second = by('Velkaris', 'npc add 1', lineNumber++)
  const other = by('Mirael', 'ticket list', 1)
  const third = by('Velkaris', 'npc delete', lineNumber++)
  const fourth = by('Velkaris', 'gm off', lineNumber)
  const entries = [first, second, other, third, fourth]

  it('returns the surrounding entries of the same GM', () => {
    expect(gmContext(entries, third, 1)).toEqual([second, third, fourth])
  })

  it('returns fewer entries at the start of the log', () => {
    expect(gmContext(entries, first, 2)).toEqual([first, second, third])
  })
})
