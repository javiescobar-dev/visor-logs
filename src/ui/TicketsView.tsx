import type { TicketReply } from '../domain/ticketReplies'

interface TicketsViewProps {
  replies: TicketReply[]
}

export function TicketsView({ replies }: TicketsViewProps) {
  return <p className="text-sm text-slate-400">{replies.length} respuestas a tickets</p>
}
