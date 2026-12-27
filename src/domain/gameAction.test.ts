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
})
