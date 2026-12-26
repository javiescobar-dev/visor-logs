import { describe, it, expect } from 'vitest'
import { commandEntry } from '../testing/fixtures'
import { gmContext } from './gmContext'

function by(account: number, name: string, commandText: string) {
  return commandEntry(commandText, { gm: { name, guidFull: null, guidLow: null, account } })
}

describe('gmContext', () => {
  const first = by(1, 'Velkaris', 'appear')
  const second = by(1, 'Velkbank', 'npc add 1') // otro personaje de la misma cuenta
  const other = by(2, 'Mirael', 'ticket list')
  const third = by(1, 'Velkaris', 'npc delete')
  const fourth = by(1, 'Velkaris', 'gm off')
  const entries = [first, second, other, third, fourth]

  it('returns the surrounding entries of the same GM', () => {
    expect(gmContext(entries, third, 1)).toEqual([second, third, fourth])
  })

  it('returns fewer entries at the start of the log', () => {
    expect(gmContext(entries, first, 2)).toEqual([first, second, third])
  })
})
