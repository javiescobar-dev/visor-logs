import type { AuditSummary } from '../domain/AuditSummary'
import type { Classification } from '../domain/GmProfile'

interface SummaryBarProps {
  summary: AuditSummary
  errorCount: number
  activeFilter: Classification | null
  onToggleFilter: (classification: Classification) => void
  onShowErrors: () => void
}

export function SummaryBar({
  summary,
  errorCount,
  activeFilter,
  onToggleFilter,
  onShowErrors,
}: SummaryBarProps) {
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-slate-400">{summary.total.toLocaleString('es-ES')} entradas</span>
      <button
        onClick={() => onToggleFilter('alert')}
        className={`rounded px-2 py-0.5 text-rose-300 ${activeFilter === 'alert' ? 'bg-rose-950' : 'hover:bg-slate-800'}`}
      >
        {summary.byClassification.alert.toLocaleString('es-ES')} alertas
      </button>
      <button
        onClick={() => onToggleFilter('highlight')}
        className={`rounded px-2 py-0.5 text-amber-300 ${activeFilter === 'highlight' ? 'bg-amber-950' : 'hover:bg-slate-800'}`}
      >
        {summary.byClassification.highlight.toLocaleString('es-ES')} inusuales
      </button>
      <button
        onClick={() => onShowErrors()}
        className={`rounded px-2 py-0.5 text-amber-300 ${'hover:bg-slate-800'}`}
      >
        {errorCount} errores
      </button>
    </div>
  )
}
