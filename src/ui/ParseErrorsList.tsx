import type { ParseError } from '../application/ParseLogFileUseCase'
import { CopyButton } from './CopyButton'
import { DetailSection } from './DetailSection'

interface ParseErrorsListProps {
  errors: ParseError[]
}

export function ParseErrorsList({ errors }: ParseErrorsListProps) {
  if (errors.length === 0)
    return <p className="mt-4 text-sm text-slate-500">No hay errores de parseo</p>
  return (
    <div className="mt-4 flex flex-col gap-4">
      {errors.map((e) => (
        <DetailSection
          key={`${e.source}:${e.lineNumber}`}
          title={`${e.source} · línea ${e.lineNumber}`}
          action={<CopyButton text={e.rawLine} />}
        >
          <p className="mb-1 text-rose-300">{e.reason}</p>
          <pre className="whitespace-pre-wrap break-all rounded bg-slate-950 p-3 font-mono text-xs text-slate-400">
            {e.rawLine}
          </pre>
        </DetailSection>
      ))}
    </div>
  )
}
