import { X } from 'lucide-react'
import type { TicketReply } from '../domain/ticketReplies'
import { CopyButton } from './CopyButton'
import { formatTimestamp } from './formatTimestamp'
import { GmAvatar } from './GmAvatar'

interface TicketDetailsProps {
  reply: TicketReply
  onClose: () => void
}

// En pantallas anchas (wide, en index.css) va al lado de la lista; en el resto se abre por encima
export function TicketDetails({ reply, onClose }: TicketDetailsProps) {
  const first = reply.entries[0]
  const lineCount = reply.entries.length

  return (
    <aside className="fixed inset-y-0 right-0 z-10 flex w-full shrink-0 flex-col border-l border-slate-800 bg-slate-900 shadow-2xl sm:w-96 wide:static wide:rounded wide:border wide:shadow-none">
      <div className="flex shrink-0 items-center border-b border-slate-800 p-4">
        <h2 className="text-sm font-semibold text-slate-100">Ticket #{reply.ticketId}</h2>
        <button
          onClick={onClose}
          aria-label="Cerrar ticket"
          className="-my-2 -mr-2 ml-auto flex size-9 items-center justify-center rounded text-slate-400 hover:bg-slate-800 hover:text-slate-200"
        >
          <X size={18} />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-auto p-4 text-sm">
        {first && (
          <div className="flex items-center gap-3">
            <GmAvatar name={first.gm.name} account={first.gm.account} className="size-8 text-sm" />
            <div className="min-w-0">
              <p className="truncate text-slate-200">{first.gm.name}</p>
              <p className="font-mono text-xs text-slate-400">{formatTimestamp(first.timestamp)}</p>
            </div>
          </div>
        )}
        <section>
          <div className="mb-2 flex items-center gap-2">
            <h3 className="text-xs text-slate-400">
              Respuesta{lineCount > 1 && ` · unida de ${lineCount} líneas`}
            </h3>
            <span className="ml-auto">
              <CopyButton key={reply.ticketId} text={reply.text.trim()} />
            </span>
          </div>
          <p className="whitespace-pre-wrap wrap-anywhere rounded bg-slate-950 p-3 leading-relaxed text-slate-200">
            {reply.text.trim()}
          </p>
        </section>
      </div>
    </aside>
  )
}
