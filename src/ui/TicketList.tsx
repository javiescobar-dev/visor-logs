import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { TicketReply } from '../domain/ticketReplies'
import { formatTimestamp } from './formatTimestamp'
import { GmAvatar } from './GmAvatar'

const ROW_HEIGHT = 60 // dos líneas: quién y cuándo, y el principio de la respuesta

interface TicketListProps {
  replies: TicketReply[]
}

export function TicketList({ replies }: TicketListProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line react-hooks/incompatible-library -- limitación conocida de TanStack Virtual; la virtualización ya es la optimización
  const virtualizer = useVirtualizer({
    count: replies.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  })

  return (
    <div
      ref={scrollRef}
      tabIndex={0}
      className="min-h-0 flex-1 overflow-auto rounded border border-slate-800 focus-visible:outline-none"
    >
      <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((item) => {
          const reply = replies[item.index]
          const first = reply?.entries[0] // la primera línea dice quién respondió y cuándo
          if (!reply || !first) return null
          return (
            <div
              key={`${first.source}:${first.lineNumber}`}
              className="absolute left-0 flex w-full items-center gap-3 border-b border-slate-800 px-3 text-sm"
              style={{ height: ROW_HEIGHT, transform: `translateY(${item.start}px)` }}
            >
              <GmAvatar
                name={first.gm.name}
                account={first.gm.account}
                className="size-8 text-sm"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="font-medium text-slate-100">#{reply.ticketId}</span>
                  <span className="min-w-0 truncate text-slate-400">{first.gm.name}</span>
                  <span className="ml-auto shrink-0 font-mono text-xs text-slate-400">
                    {formatTimestamp(first.timestamp).slice(0, 16)}
                  </span>
                </div>
                <p className="mt-1 truncate text-slate-300">{reply.text}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
