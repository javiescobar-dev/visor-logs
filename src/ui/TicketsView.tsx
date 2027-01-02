import { useMemo, useState } from 'react'
import { repliesToText } from '../application/repliesToText'
import type { TicketReply } from '../domain/ticketReplies'
import { CopyButton } from './CopyButton'
import { TicketList } from './TicketList'
import { TicketDetails } from './TicketDetails'

interface TicketsViewProps {
  replies: TicketReply[]
}

export function TicketsView({ replies }: TicketsViewProps) {
  const [selected, setSelected] = useState<TicketReply | null>(null)
  const visibleSelected = useMemo(
    () => (selected !== null && replies.includes(selected) ? selected : null),
    [replies, selected],
  )
  if (replies.length === 0) {
    return (
      <p className="mt-8 text-center text-sm text-slate-500">
        Ninguna respuesta a tickets coincide con los filtros actuales.
      </p>
    )
  }

  return (
    <div className="flex h-full gap-4">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex shrink-0 items-center gap-3">
          <p className="text-sm text-slate-400">
            {replies.length.toLocaleString('es')}{' '}
            {replies.length === 1 ? 'respuesta' : 'respuestas'}
          </p>
          <CopyButton text={repliesToText(replies)} label="Copiar respuestas" />
        </div>
        <TicketList replies={replies} selected={visibleSelected} onSelect={setSelected} />
      </div>
      {visibleSelected && (
        <TicketDetails reply={visibleSelected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}
