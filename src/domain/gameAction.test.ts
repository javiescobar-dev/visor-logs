import { describe, it, expect } from 'vitest'
import { parseGameAction } from './gameAction'

describe('parseGameAction', () => {
  it('reads a change of ownership', () => {
    const text =
      'changed ownership of player Thrandor (GUID Full: 0x00000000000a1b2c Type: Player Low: 662316) from account 512999 to account 600124'
    expect(parseGameAction(text)).toEqual({
      kind: 'ownership',
      player: 'Thrandor',
      fromAccount: 512999,
      toAccount: 600124,
    })
  })

  it('keeps the original text of an unknown action', () => {
    expect(parseGameAction('did something new')).toEqual({
      kind: 'unknown',
      text: 'did something new',
    })
  })

  it('reads an item deposited in a guild bank', () => {
    const text =
      'deposit item: Fire Seed (Entry: 34664 Count: 20) to guild bank named: Hermandad del Alba (Guild ID: 12)'
    expect(parseGameAction(text)).toEqual({
      kind: 'item',
      method: 'deposit',
      item: 'Fire Seed',
      itemEntry: 34664,
      count: 20,
      receiver: 'Hermandad del Alba',
      account: null,
    })
  })

  it('reads an item sent by mail', () => {
    const text =
      'mail item: Fire Seed (Entry: 34664 Count: 20) to: Thrandor (GUID Full: 0x00000000000a1b2c Type: Player Low: 662316) (Account: 512999)'
    expect(parseGameAction(text)).toMatchObject({
      method: 'mail',
      receiver: 'Thrandor',
      account: 512999,
    })
  })

  it('reads an item traded to a player', () => {
    const text = 'trade: Fire Seed (Entry: 34664 Count: 20) to player: Thrandor (Account: 512999)'
    expect(parseGameAction(text)).toMatchObject({
      method: 'trade',
      receiver: 'Thrandor',
      account: 512999,
    })
  })

  it('reads money sent by mail', () => {
    const text =
      'mail money: 50000 to: Thrandor (GUID Full: 0x00000000000a1b2c Type: Player Low: 662316) (Account: 512999)'
    expect(parseGameAction(text)).toEqual({
      kind: 'money',
      method: 'mail',
      copper: 50000,
      receiver: 'Thrandor',
      account: 512999,
    })
  })

  it('reads money given to a player as a trade', () => {
    const text = 'give money (Amount: 50000) to player: Thrandor (Account: 512999)'
    expect(parseGameAction(text)).toMatchObject({ method: 'trade', receiver: 'Thrandor' })
  })

  it('reads money deposited in a guild bank', () => {
    const text = 'deposit money (Amount: 50000) to guild bank (Guild ID 12)'
    expect(parseGameAction(text)).toMatchObject({
      method: 'deposit',
      receiver: null,
      account: null,
    })
  })
})
