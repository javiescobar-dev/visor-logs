import { describe, it, expect } from 'vitest'
import { tokenizeCommand } from './commandTokens'

describe('tokenizeCommand', () => {
  it('returns a single command token when there are no arguments', () => {
    expect(tokenizeCommand('ticket list')).toEqual([{ kind: 'command', text: 'ticket list' }])
  })

  it('separates numeric arguments from the command', () => {
    expect(tokenizeCommand('npc add 100014')).toEqual([
      { kind: 'command', text: 'npc add' },
      { kind: 'number', text: '100014' },
    ])
  })
})
