import { FileWarning } from 'lucide-react'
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
        onClick={onShowErrors}
        disabled={errorCount === 0}
        title={
          errorCount === 0 ? 'No hay líneas con errores' : 'Ver líneas que no se pudieron leer'
        }
        className="flex items-center gap-1 rounded px-2 py-0.5 text-sky-300 hover:bg-slate-800 disabled:cursor-default disabled:text-slate-600 disabled:hover:bg-transparent"
      >
        <FileWarning size={14} />
        {errorCount.toLocaleString('es-ES')} errores
      </button>
    </div>
  )
}
