import type { CommandEntry, LogEntry } from './LogEntry'

const TICKET_REPLY = /^\.?ticket\s+response\s+append\s+(\d+)\s(.+)$/i

export interface TicketReply {
  ticketId: number
  text: string
  entries: CommandEntry[] // las líneas del log que la forman
}

export function findTicketReplies(entries: LogEntry[]): TicketReply[] {
  const replies: TicketReply[] = []
  const open = new Map<number, TicketReply>()
  for (const entry of entries) {
    if (entry.kind !== 'command') continue
    const reply = toTicketReply(entry)
    if (reply !== null) {
      const existing = open.get(reply.ticketId) // al modificarlo, se modifica también en el array replies (mismo objeto)
      if (existing) {
        existing.text += reply.text
        existing.entries.push(...reply.entries)
      } else {
        open.set(reply.ticketId, reply)
        replies.push(reply)
      }
    }
  }
  return replies
}

function toTicketReply(entry: CommandEntry): TicketReply | null {
  const [, ticketId, text] = TICKET_REPLY.exec(entry.commandText) ?? []
  if (ticketId && text) return { ticketId: Number(ticketId), text, entries: [entry] }
  return null
}
