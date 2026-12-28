import { describe, it, expect } from 'vitest'
import { parseGameAction } from '../domain/gameAction'
import { actionLabel } from './actionLabel'

describe('actionLabel', () => {
  const label = (text: string) => actionLabel(parseGameAction(text))

  it('names each kind of action in Spanish', () => {
    expect(label('deposit money (Amount: 50000) to guild bank (Guild ID 12)')).toBe(
      'depósito · dinero',
    )
    expect(
      label('trade: Fire Seed (Entry: 34664 Count: 20) to player: Thrandor (Account: 512999)'),
    ).toBe('intercambio · objeto')
    expect(
      label('changed ownership of player Thrandor (GUID Full: 0x1) from account 1 to account 2'),
    ).toBe('cambio de cuenta')
  })

  it('has no name for an unknown action', () => {
    expect(label('did something new')).toBe('')
  })
})
