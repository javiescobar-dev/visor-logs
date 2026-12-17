import { useRef } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { ClassifiedEntry, Classification } from '../domain/GmProfile'
import type { LogEntry } from '../domain/LogEntry'
import { formatTimestamp } from './formatTimestamp'

const ROW_HEIGHT = 32

const ROW_STYLES: Record<Classification, string> = {
  noise: 'text-slate-600',
  normal: 'text-slate-300',
  highlight: 'text-amber-200',
  alert: 'text-rose-300 bg-rose-950/40',
}

interface EntryTableProps {
  entries: ClassifiedEntry[]
  selectedEntry: LogEntry | null
  onSelect: (entry: LogEntry) => void
}

export function EntryTable({ entries, selectedEntry, onSelect }: EntryTableProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line react-hooks/incompatible-library -- limitación conocida de TanStack Virtual; la virtualización ya es la optimización
  const virtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 10,
  })

  return (
    <div ref={scrollRef} className="h-full overflow-auto">
      <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((item) => {
          const row = entries[item.index]
          if (!row) return null
          const { entry, classification } = row
          return (
            <div
              key={`${entry.source}:${entry.lineNumber}`}
              onClick={() => onSelect(entry)}
              className={`absolute left-0 flex w-full cursor-pointer gap-4 ${ROW_STYLES[classification]} ${
                entry === selectedEntry
                  ? 'ring-1 ring-inset ring-violet-400/60'
                  : 'hover:bg-slate-900'
              }`}
              style={{ height: ROW_HEIGHT, transform: `translateY(${item.start}px)` }}
            >
              <div className="w-56 shrink-0">{formatTimestamp(entry.timestamp)}</div>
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
