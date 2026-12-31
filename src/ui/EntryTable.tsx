import { useEffect, useRef, type KeyboardEvent } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import type { ClassifiedEntry, Classification } from '../domain/GmProfile'
import type { LogEntry } from '../domain/LogEntry'
import { CompactRow, WideRow } from './EntryRow'
import { nextIndex } from './nextIndex'
import { useMediaQuery } from './useMediaQuery'

const ROW_HEIGHT = 32
const COMPACT_ROW_HEIGHT = 60 // dos líneas por entrada, en móvil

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
  const isCompact = useMediaQuery('(width < 48rem)') // mismo límite que la clase md:
  const rowHeight = isCompact ? COMPACT_ROW_HEIGHT : ROW_HEIGHT
  // eslint-disable-next-line react-hooks/incompatible-library -- limitación conocida de TanStack Virtual; la virtualización ya es la optimización
  const virtualizer = useVirtualizer({
    count: entries.length,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => rowHeight,
    overscan: 10,
  })

  // El virtualizador recuerda las alturas: al cambiar de formato hay que pedirle que las recalcule
  useEffect(() => virtualizer.measure(), [virtualizer, rowHeight])

  // Mantiene a la vista la fila seleccionada, venga de donde venga la selección
  useEffect(() => {
    if (selectedEntry === null) return
    const index = entries.findIndex((row) => row.entry === selectedEntry)
    if (index !== -1) virtualizer.scrollToIndex(index)
  }, [virtualizer, entries, selectedEntry])

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const delta = KEY_DELTAS[event.key]
    if (delta === undefined) return // otra tecla: no es asunto nuestro
    event.preventDefault() // evita el scroll nativo de las flechas

    const current = entries.findIndex((row) => row.entry === selectedEntry)
    const index = nextIndex(current, delta, entries.length)
    const row = entries[index]
    if (row) onSelect(row.entry)
    virtualizer.scrollToIndex(index)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="hidden shrink-0 gap-4 border-b border-slate-800 px-5 pl-3 py-2 text-xs uppercase text-slate-500 md:flex">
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
                className={`absolute left-0 flex w-full cursor-pointer items-center gap-3 px-3 text-sm md:gap-4 ${ROW_STYLES[classification]} ${
                  entry === selectedEntry
                    ? 'ring-2 ring-inset ring-accent-300'
                    : 'hover:bg-slate-900'
                }`}
                style={{ height: rowHeight, transform: `translateY(${item.start}px)` }}
              >
                {isCompact ? <CompactRow row={row} /> : <WideRow row={row} />}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
