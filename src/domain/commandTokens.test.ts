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

  it('returns one token per argument', () => {
    expect(tokenizeCommand('additem 49426 -5')).toEqual([
      { kind: 'command', text: 'additem' },
      { kind: 'number', text: '49426' },
      { kind: 'number', text: '-5' },
    ])
  })

  it('classifies each argument as number, duration or text', () => {
    expect(tokenizeCommand('ban account Kaelor 1d12h 7')).toEqual([
      { kind: 'command', text: 'ban account' },
      { kind: 'text', text: 'Kaelor' },
      { kind: 'duration', text: '1d12h' },
      { kind: 'number', text: '7' },
    ])
  })

  it('always treats the first word as the command', () => {
    expect(tokenizeCommand('Additem 49426')).toEqual([
      { kind: 'command', text: 'Additem' },
      { kind: 'number', text: '49426' },
    ])
  })

  it('limits the command to three words', () => {
    expect(tokenizeCommand('npc say hola amigos mios')).toEqual([
      { kind: 'command', text: 'npc say hola' },
      { kind: 'text', text: 'amigos' },
      { kind: 'text', text: 'mios' },
    ])
  })
})
