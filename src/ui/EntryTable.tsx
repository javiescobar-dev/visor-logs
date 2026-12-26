import { useRef, type KeyboardEvent } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { ClassifiedEntry, Classification } from '../domain/GmProfile'
import type { LogEntry } from '../domain/LogEntry'
import { GmAvatar } from './GmAvatar'
import { formatTimestamp } from './formatTimestamp'
import { nextIndex } from './nextIndex'
import { CLASSIFICATION_BADGES } from './classificationStyles'
import { CommandText } from './CommandText'

const ROW_HEIGHT = 32

const KEY_DELTAS: Record<string, number> = {
  ArrowDown: 1,
  ArrowUp: -1,
  Home: -Infinity,
  End: Infinity,
}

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

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const delta = KEY_DELTAS[event.key]
    if (delta === undefined) return // otra tecla: no es asunto nuestro
    event.preventDefault() // evita el scroll nativo de las flechas

    const current = entries.findIndex((row) => row.entry === selectedEntry)
    const index = nextIndex(current, delta, entries.length)
    const row = entries[index]
    if (!row) return

    onSelect(row.entry)
    virtualizer.scrollToIndex(index)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 gap-4 border-b border-slate-800 px-5 pl-3 py-2 text-xs uppercase text-slate-500">
        <div className="w-44 shrink-0">Fecha</div>
        <div className="w-40 shrink-0">GM</div>
        <div className="min-w-0 flex-1">Comando / Acción</div>
        <div className="w-20 shrink-0">Resultado</div>
      </div>

      <div
        ref={scrollRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="min-h-0 flex-1 overflow-auto focus-visible:outline-none"
      >
        <div className="relative" style={{ height: virtualizer.getTotalSize() }}>
          {virtualizer.getVirtualItems().map((item) => {
            const row = entries[item.index]
            if (!row) return null
            const { entry, classification } = row
            return (
              <div
                key={`${entry.source}:${entry.lineNumber}`}
                onClick={() => onSelect(entry)}
                className={`absolute left-0 flex w-full cursor-pointer items-center gap-4 px-3 text-sm ${ROW_STYLES[classification]} ${
                  entry === selectedEntry
                    ? 'ring-2 ring-inset ring-accent-300'
                    : 'hover:bg-slate-900'
                }`}
                style={{ height: ROW_HEIGHT, transform: `translateY(${item.start}px)` }}
              >
                <div className="w-44 shrink-0 font-mono text-xs text-slate-400">
                  {formatTimestamp(entry.timestamp)}
                </div>
                <div className="flex w-40 shrink-0 items-center gap-2">
                  <GmAvatar
                    name={entry.gm.name}
                    account={entry.gm.account}
                    className={`size-5 text-xs ${classification === 'noise' ? 'opacity-50' : ''}`}
                  />
                  <span className="min-w-0 truncate">{entry.gm.name}</span>
                </div>
                <div
                  className={`min-w-0 flex-1 truncate ${classification === 'noise' ? 'opacity-50' : ''}`}
                >
                  {entry.kind === 'command' ? (
                    <CommandText commandText={`.${entry.commandText}`} />
                  ) : (
                    entry.actionText
                  )}
                </div>
                <div className="w-20 shrink-0">
                  <span
                    className={`rounded px-2 py-0.5 text-xs ${CLASSIFICATION_BADGES[classification].className}`}
                  >
                    {CLASSIFICATION_BADGES[classification].label}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
