import { describe, expect, it } from 'vitest'
import type { TicketReply } from '../domain/ticketReplies'
import { commandEntry } from '../testing/fixtures'
import { filterReplies, type ReplyFilter } from './filterReplies'

const NO_FILTER: ReplyFilter = { text: '', account: null, character: null, from: null, to: null }

function reply(ticketId: number, text: string, account = 1): TicketReply {
  const gm = { name: '', guidFull: null, guidLow: null, account }
  return { ticketId, text, entries: [commandEntry('', { gm })] }
}

describe('filterReplies', () => {
  const quest = reply(5101, '¡Hola! Completa antes la misión del faro.')
  const revive = reply(5105, 'He revivido a tu personaje.', 2)
  const replies = [quest, revive]

  it('returns every reply when there is no filter', () => {
    expect(filterReplies(replies, NO_FILTER)).toEqual(replies)
  })

  it('returns only the replies of the selected account', () => {
    expect(filterReplies(replies, { ...NO_FILTER, account: 2 })).toEqual([revive])
  })

  it('finds text ignoring case and accents', () => {
    expect(filterReplies(replies, { ...NO_FILTER, text: 'MISION' })).toEqual([quest])
  })

  it('finds a ticket by its number, with or without #', () => {
    expect(filterReplies(replies, { ...NO_FILTER, text: '5105' })).toEqual([revive])
    expect(filterReplies(replies, { ...NO_FILTER, text: '#5105' })).toEqual([revive])
  })

  it('needs the whole ticket number', () => {
    expect(filterReplies(replies, { ...NO_FILTER, text: '51' })).toEqual([])
  })
})
