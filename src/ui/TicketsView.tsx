import { repliesToText } from '../application/repliesToText'
import type { TicketReply } from '../domain/ticketReplies'
import { CopyButton } from './CopyButton'
import { TicketList } from './TicketList'

interface TicketsViewProps {
  replies: TicketReply[]
}

export function TicketsView({ replies }: TicketsViewProps) {
  if (replies.length === 0) {
    return (
      <p className="mt-8 text-center text-sm text-slate-500">
        Ninguna respuesta a tickets coincide con los filtros actuales.
      </p>
    )
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex shrink-0 items-center gap-3">
        <p className="text-sm text-slate-400">
          {replies.length.toLocaleString('es')} {replies.length === 1 ? 'respuesta' : 'respuestas'}
        </p>
        <CopyButton text={repliesToText(replies)} label="Copiar respuestas" />
      </div>
      <TicketList replies={replies} />
    </div>
  )
}
