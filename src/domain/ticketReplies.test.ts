import { describe, it, expect } from 'vitest'
import { actionEntry, commandEntry } from '../testing/fixtures'
import { findTicketReplies } from './ticketReplies'

function by(account: number, minute: number, commandText: string) {
  return commandEntry(commandText, {
    gm: { name: '', guidFull: null, guidLow: null, account },
    timestamp: new Date(2026, 0, 1, 10, minute),
  })
}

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

  it('joins the lines of the same ticket', () => {
    const first = commandEntry('ticket response append 1234 Hola, ya está resu')
    const other = commandEntry('ticket list')
    const second = commandEntry('ticket response append 1234 elto.')

    expect(findTicketReplies([first, other, second])).toEqual([
      { ticketId: 1234, text: 'Hola, ya está resuelto.', entries: [first, second] },
    ])
  })

  it('keeps the space at the start of the next line', () => {
    const first = commandEntry('ticket response append 1234 Hola, ya está')
    const second = commandEntry('ticket response append 1234  resuelto.') // dos espacios

    expect(findTicketReplies([first, second])[0]?.text).toBe('Hola, ya está resuelto.')
  })

  it('keeps different tickets apart', () => {
    const first = commandEntry('ticket response append 1234 Hola')
    const second = commandEntry('ticket response append 5678 Buenas')

    expect(findTicketReplies([first, second])).toHaveLength(2)
  })

  it('keeps replies of different accounts apart', () => {
    const first = by(1, 0, 'ticket response append 1234 Hola')
    const second = by(2, 0, 'ticket response append 1234 Buenas')

    expect(findTicketReplies([first, second])).toHaveLength(2)
  })

  it('starts a new reply after ten minutes', () => {
    const first = by(1, 0, 'ticket response append 1234 Hola')
    const second = by(1, 10, 'ticket response append 1234 Buenas')

    expect(findTicketReplies([first, second])).toHaveLength(2)
  })

  it('counts the ten minutes from the last line, not from the first', () => {
    const entries = [
      by(1, 0, 'ticket response append 1234 uno'),
      by(1, 8, 'ticket response append 1234  dos'),
      by(1, 16, 'ticket response append 1234  tres'),
    ]

    expect(findTicketReplies(entries)).toHaveLength(1)
  })
})
