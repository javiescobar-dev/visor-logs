import { describe, it, expect } from 'vitest'
import { actionEntry, commandEntry } from '../testing/fixtures'
import { findTicketReplies } from './ticketReplies'

describe('findTicketReplies', () => {
  it('reads the ticket number and the text of a reply', () => {
    const reply = commandEntry('ticket response append 1234 Hola, ya está resuelto.')

    expect(findTicketReplies([reply])).toEqual([
      { ticketId: 1234, text: 'Hola, ya está resuelto.', entries: [reply] },
    ])
  })

  it('accepts the leading dot, capital letters and extra spaces', () => {
    const reply = commandEntry('.Ticket response append  1234 Hola')

    expect(findTicketReplies([reply])).toEqual([{ ticketId: 1234, text: 'Hola', entries: [reply] }])
  })

  it('ignores everything that is not a reply', () => {
    const entries = [
      commandEntry('ticket viewid 1234'),
      commandEntry('ticket response append Hola'), // se olvidó el número
      actionEntry('changed ownership'),
    ]

    expect(findTicketReplies(entries)).toEqual([])
  })
})
