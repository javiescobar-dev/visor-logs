import type { CommandEntry, LogEntry } from './LogEntry'

const TICKET_REPLY = /^\.?ticket\s+response\s+append\s+(\d+)\s(.+)$/i
const MAX_GAP_MS = 10 * 60 * 1000 // 10 minutos en milisegundos

export interface TicketReply {
  ticketId: number
  text: string
  entries: CommandEntry[] // las líneas del log que la forman
}

export function findTicketReplies(entries: LogEntry[]): TicketReply[] {
  const replies: TicketReply[] = []
  const open = new Map<string, TicketReply>()
  for (const entry of entries) {
    if (entry.kind !== 'command') continue
    const reply = toTicketReply(entry)
    if (reply !== null) {
      const key = `${entry.gm.account}-${reply.ticketId}` // "589456-1234"
      const existing = open.get(key) // al modificarlo, se modifica también en el array replies (mismo objeto)
      if (existing && continues(existing, entry)) {
        existing.text += reply.text
        existing.entries.push(...reply.entries)
      } else {
        open.set(key, reply)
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

function continues(previous: TicketReply, entry: CommandEntry): boolean {
  const last = previous.entries.at(-1) // la última línea, como back() en un vector
  if (last === undefined) return false
  // comprobar si la diferencia entre la última y la actual es menor a 10 minutos
  return Math.abs(Number(last.timestamp) - Number(entry.timestamp)) < MAX_GAP_MS
}
