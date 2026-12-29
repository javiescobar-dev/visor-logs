import type { ParseError, ParseErrorReason } from '../application/ParseLogFileUseCase'
import { CopyButton } from './CopyButton'

const REASON_LABELS: Record<ParseErrorReason, string> = {
  'Invalid date': 'La fecha no es válida',
  'Missing command': 'No contiene ningún comando',
  'Invalid GM information': 'La información GM no es válida',
  'Invalid position information': 'La información de la posición no es válida',
  'Invalid target information': 'La información del objetivo no es válida',
  'Unknown target type': 'Tipo de objetivo desconocido',
}

interface ParseErrorsListProps {
  errors: ParseError[]
}

export function ParseErrorsList({ errors }: ParseErrorsListProps) {
  if (errors.length === 0) {
    return <p className="text-sm text-slate-400">Todas las líneas se han leído correctamente.</p>
  }

  return (
    <div className="flex flex-col gap-3.5 text-sm">
      <p className="text-xs text-slate-400">
        {errors.length === 1
          ? 'Esta línea no se ha podido leer y no aparece en la tabla.'
          : `Estas ${errors.length.toLocaleString('es-ES')} líneas no se han podido leer y no aparecen en la tabla.`}
      </p>
      <ul className="flex flex-col gap-3.5">
        {errors.map((error) => (
          <ErrorCard key={`${error.source}:${error.lineNumber}`} error={error} />
        ))}
      </ul>
    </div>
  )
}

// Mismo aspecto que el bloque "Línea original" del panel de detalles
function ErrorCard({ error }: { error: ParseError }) {
  return (
    <li className="overflow-hidden rounded border border-slate-800">
      <div className="flex items-center gap-3 border-b border-slate-800 bg-slate-950/60 py-1.5 pl-3 pr-2">
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-slate-300">
          {error.source}
        </span>
        <span className="shrink-0 text-xs text-slate-400">
          línea {error.lineNumber.toLocaleString('es-ES')}
        </span>
        <CopyButton text={error.rawLine} />
      </div>
      <div className="bg-slate-950 p-3">
        <p className="mb-1.5 text-xs text-sky-300">{REASON_LABELS[error.reason]}</p>
        <pre className="whitespace-pre-wrap break-all font-mono text-xs leading-relaxed text-slate-400">
          {error.rawLine}
        </pre>
      </div>
    </li>
  )
}
