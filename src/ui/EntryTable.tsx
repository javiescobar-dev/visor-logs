import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { LogEntry } from '../domain/LogEntry'

const ROW_HEIGHT = 32

interface EntryTableProps {
  entries: LogEntry[]
}

export function EntryTable({ entries }: EntryTableProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line react-hooks/incompatible-library -- limitación conocida de TanStack Virtual; la virtualización ya es la optimización
  const virtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  })

  return (
    <div ref={scrollRef} className="h-[600px] overflow-auto">
      <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((item) => {
          const entry = entries[item.index]
          if (!entry) return null
          return (
            <div
              key={entry.lineNumber}
              className="absolute left-0 flex w-full gap-4"
              style={{ height: ROW_HEIGHT, transform: `translateY(${item.start}px)` }}
            >
              <div className="w-56 shrink-0">{entry.timestamp.toISOString()}</div>
              <div className="w-32 shrink-0">{entry.gm.name}</div>
              <div className="truncate">
                {entry.kind === 'command' ? entry.commandText : entry.actionText}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
