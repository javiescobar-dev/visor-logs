import type { LogEntry, Target } from '../domain/LogEntry'
import { CopyButton } from './CopyButton'
import { DetailSection } from './DetailSection'
import { formatTimestamp } from './formatTimestamp'

interface EntryDetailsProps {
  entry: LogEntry
}

export function EntryDetails({ entry }: EntryDetailsProps) {
  const position =
    entry.kind !== 'action' ? (entry.origin.kind === 'game' ? entry.origin.position : null) : null

  return (
    <div className="mt-4 flex flex-col gap-4 text-sm">
      <DetailSection title="Game Master">
        <p>
          {entry.gm.name} <span className="text-slate-500">(cuenta {entry.gm.account})</span>
        </p>
      </DetailSection>
      <div className="grid grid-cols-2 gap-4">
        <DetailSection title="Fecha">
          <p>{formatTimestamp(entry.timestamp)}</p>
        </DetailSection>

        <DetailSection title="Fichero">
          <p className="font-mono text-sm">{`${entry.source}:${entry.lineNumber}`}</p>
        </DetailSection>
      </div>
      {entry.kind === 'action' ? (
        <DetailSection title="Acción">
          <p>{entry.actionText}</p>
        </DetailSection>
      ) : (
        <>
          <DetailSection title="Comando">
            <p>{entry.commandText}</p>
          </DetailSection>
          {entry.origin.kind === 'game' ? (
            <>
              <DetailSection title="Ubicación">
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                  <dt className="text-slate-500">Mapa</dt>
                  <dd>{position?.map.name}</dd>
                  <dt className="text-slate-500">Área</dt>
                  <dd>{position?.area.name}</dd>
                  <dt className="text-slate-500">Zona</dt>
                  <dd>{position?.zone ?? '—'}</dd>
                  <dt className="text-slate-500">X / Y / Z</dt>
                  <dd className="font-mono">
                    {position?.x.toFixed(2)}, {position?.y.toFixed(2)}, {position?.z.toFixed(2)}
                  </dd>
                </dl>
              </DetailSection>
              <DetailSection title="Objetivo">
                <p>{describeTarget(entry.origin.target)}</p>
              </DetailSection>
            </>
          ) : (
            <DetailSection title="Panel Web">
              <p>
                RequestId: {entry.origin.requestId}, TicketPlayer:{' '}
                {entry.origin.ticketPlayer ?? '—'}
              </p>
            </DetailSection>
          )}
        </>
      )}

      <DetailSection
        title="Línea original"
        action={<CopyButton key={`${entry.source}:${entry.lineNumber}`} text={entry.rawLine} />}
      >
        <pre className="whitespace-pre-wrap break-all rounded bg-slate-950 p-3 font-mono text-xs text-slate-400">
          {entry.rawLine}
        </pre>
      </DetailSection>
    </div>
  )
}

function describeTarget(target: Target): string {
  switch (target.kind) {
    case 'none':
      return 'Sin objetivo'
    case 'player':
      return `${target.name} (jugador, GUID ${target.guidLow})`
    case 'creature':
      return `${target.name} (criatura, Entry: ${target.entry}, GUID ${target.guidLow})`
    case 'vehicle':
      return `${target.name} (vehículo, Entry: ${target.entry}, GUID ${target.guidLow})`
    case 'pet':
      return `${target.name} (mascota, PetNumber: ${target.petNumber}, GUID ${target.guidLow})`
  }
}
