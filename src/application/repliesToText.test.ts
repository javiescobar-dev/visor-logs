import { describe, expect, it } from 'vitest'
import type { TicketReply } from '../domain/ticketReplies'
import { repliesToText } from './repliesToText'

function reply(ticketId: number, text: string): TicketReply {
  return { ticketId, text, entries: [] }
}

describe('repliesToText', () => {
  it('returns only the texts, separated by a blank line', () => {
    const replies = [reply(1, '¡Hola! Ya está.'), reply(2, 'Saludos.')]

    expect(repliesToText(replies)).toBe('¡Hola! Ya está.\n\nSaludos.')
  })

  it('removes the spaces around each reply', () => {
    expect(repliesToText([reply(1, ' Hola ')])).toBe('Hola')
  })
})
