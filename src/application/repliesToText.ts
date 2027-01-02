import type { TicketReply } from '../domain/ticketReplies'

export function repliesToText(replies: TicketReply[]): string {
  return replies.map((r) => r.text.trim()).join('\n\n')
}
