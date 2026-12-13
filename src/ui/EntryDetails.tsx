import type { LogEntry } from '../domain/LogEntry'

interface EntryDetailsProps {
  entry: LogEntry | null
}

export function EntryDetails({ entry }: EntryDetailsProps) {
  // Guard: si no hay fila seleccionada, un aviso y salimos
  if (!entry) {
    return <p className="mt-4 text-sm text-slate-500">Selecciona una fila para ver sus detalles.</p>
  }

  return (
    <div className="mt-4 flex flex-col gap-4 text-sm">
      <section>
        <h3 className="text-xs uppercase text-slate-500">Game Master</h3>
        <p>
          {entry.gm.name} <span className="text-slate-500">(cuenta {entry.gm.account})</span>
        </p>
      </section>

      <section>
        <h3 className="text-xs uppercase text-slate-500">Fecha</h3>
        <p>{entry.timestamp.toISOString()}</p>
      </section>

      <section>
        <h3 className="text-xs uppercase text-slate-500">Línea original</h3>
        <pre className="whitespace-pre-wrap break-all rounded bg-slate-950 p-3 font-mono text-xs text-slate-400">
          {entry.rawLine}
        </pre>
      </section>
    </div>
  )
}
