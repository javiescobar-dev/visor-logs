import { describe, it, expect } from 'vitest'
import { tokenizeCommand } from './commandTokens'

describe('tokenizeCommand', () => {
  it('returns a single command token when there are no arguments', () => {
    expect(tokenizeCommand('ticket list')).toEqual([{ kind: 'command', text: '.ticket list' }])
  })

  it('separates numeric arguments from the command', () => {
    expect(tokenizeCommand('npc add 100014')).toEqual([
      { kind: 'command', text: '.npc add' },
      { kind: 'number', text: '100014' },
    ])
  })

  it('returns one token per argument', () => {
    expect(tokenizeCommand('additem 49426 -5')).toEqual([
      { kind: 'command', text: '.additem' },
      { kind: 'number', text: '49426' },
      { kind: 'number', text: '-5' },
    ])
  })

  it('classifies each argument as number, duration or text', () => {
    expect(tokenizeCommand('ban account Kaelor 1d12h 7')).toEqual([
      { kind: 'command', text: '.ban account' },
      { kind: 'text', text: 'Kaelor' },
      { kind: 'duration', text: '1d12h' },
      { kind: 'number', text: '7' },
    ])
  })

  it('always treats the first word as the command', () => {
    expect(tokenizeCommand('Additem 49426')).toEqual([
      { kind: 'command', text: '.Additem' },
      { kind: 'number', text: '49426' },
    ])
  })

  it('leaves the message out the command', () => {
    expect(tokenizeCommand('npc say hola amigos mios')).toEqual([
      { kind: 'command', text: '.npc say' },
      { kind: 'text', text: 'hola' },
      { kind: 'text', text: 'amigos' },
      { kind: 'text', text: 'mios' },
    ])
  })

  it('reads a game link as a single token with its name and color', () => {
    const link = '|cffa335ee|Hitem:47303:0:0:0:0:0:0:0:80|h[Elección de la muerte]|h|r'
    expect(tokenizeCommand(`additem ${link} 2`)).toEqual([
      { kind: 'command', text: '.additem' },
      { kind: 'link', text: 'Elección de la muerte', color: '#a335ee' },
      { kind: 'number', text: '2' },
    ])
  })

  it('accepts link names that contain brackets', () => {
    const link = '|cffffff00|Hquest:24579:80|h[[Semanal] Sartharion debe morir]|h|r'
    expect(tokenizeCommand(`quest add ${link}`)).toEqual([
      { kind: 'command', text: '.quest add' },
      { kind: 'link', text: '[Semanal] Sartharion debe morir', color: '#ffff00' },
    ])
  })

  it('separates two consecutive links', () => {
    const first = '|cffffff00|Hquest:1:80|h[Primera misión]|h|r'
    const second = '|cffffff00|Hquest:2:80|h[Segunda misión]|h|r'
    expect(tokenizeCommand(`quest add ${first}${second}`)).toEqual([
      { kind: 'command', text: '.quest add' },
      { kind: 'link', text: 'Primera misión', color: '#ffff00' },
      { kind: 'link', text: 'Segunda misión', color: '#ffff00' },
    ])
  })

  it('leaves incomplete links as plain text', () => {
    expect(tokenizeCommand('additem |cffa335ee|Hitem:47303')).toEqual([
      { kind: 'command', text: '.additem' },
      { kind: 'text', text: '|cffa335ee|Hitem:47303' },
    ])
  })

  it('writes the command with a single leading dot', () => {
    const expected = [
      { kind: 'command', text: '.quest complete' },
      { kind: 'number', text: '24579' },
    ]
    expect(tokenizeCommand('quest complete 24579')).toEqual(expected) // logs nuevos
    expect(tokenizeCommand('.quest complete 24579')).toEqual(expected) // logs antiguos
  })

  it('does not mistake a lowercase name for part of the command', () => {
    expect(tokenizeCommand('unban account kaelor')).toEqual([
      { kind: 'command', text: '.unban account' },
      { kind: 'text', text: 'kaelor' },
    ])
  })

  it('recognizes abbreviated commands', () => {
    expect(tokenizeCommand('unban char kaelor')).toEqual([
      { kind: 'command', text: '.unban char' },
      { kind: 'text', text: 'kaelor' },
    ])
  })

  it('recognizes commands written in uppercase', () => {
    expect(tokenizeCommand('UNBAN ACCOUNT KAELOR4')).toEqual([
      { kind: 'command', text: '.UNBAN ACCOUNT' },
      { kind: 'text', text: 'KAELOR4' },
    ])
  })
})
