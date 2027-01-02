import type { TicketReply } from '../domain/ticketReplies'
import { matchesScope, type EntryScope } from './entryScope'
import { plainText } from './plainText'

export interface ReplyFilter extends EntryScope {
  text: string // '' = sin filtro; busca en la respuesta y por número de ticket
}

export function filterReplies(replies: TicketReply[], filter: ReplyFilter): TicketReply[] {
  const text = plainText(filter.text).trim()
  return replies.filter(
    (reply) =>
      reply.entries.some((entry) => matchesScope(entry, filter)) && matchesText(reply, text),
  )
}

function matchesText(reply: TicketReply, text: string): boolean {
  if (text === '') return true
  if (plainText(reply.text).includes(text)) return true
  return text.replace(/^#/, '') === String(reply.ticketId)
}
