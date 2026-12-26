import type { ClassifiedEntry } from '../domain/GmProfile'
import type { LogEntry } from '../domain/LogEntry'
import { CLASSIFICATION_BADGES } from './classificationStyles'
import { CommandText } from './CommandText'
import { formatTimestamp } from './formatTimestamp'
import { GmAvatar } from './GmAvatar'

// Contenido de una fila en pantallas anchas: una columna por dato
export function WideRow({ row: { entry, classification } }: { row: ClassifiedEntry }) {
  const dimmed = classification === 'noise' ? 'opacity-50' : ''
  return (
    <>
      <div className="w-44 shrink-0 font-mono text-xs text-slate-400">
        {formatTimestamp(entry.timestamp)}
      </div>
      <div className="flex w-40 shrink-0 items-center gap-2">
        <GmAvatar
          name={entry.gm.name}
          account={entry.gm.account}
          className={`size-5 text-xs ${dimmed}`}
        />
        <span className="min-w-0 truncate">{entry.gm.name}</span>
      </div>
      <div className={`min-w-0 flex-1 truncate ${dimmed}`}>
        <EntryText entry={entry} />
      </div>
      <div className="w-20 shrink-0">
        <Badge classification={classification} />
      </div>
    </>
  )
}

// Contenido de una fila en móvil: dos líneas, con el comando a todo el ancho
export function CompactRow({ row: { entry, classification } }: { row: ClassifiedEntry }) {
  const dimmed = classification === 'noise' ? 'opacity-50' : ''
  return (
    <>
      <GmAvatar
        name={entry.gm.name}
        account={entry.gm.account}
        className={`size-8 text-sm ${dimmed}`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="min-w-0 truncate">{entry.gm.name}</span>
          <span className="shrink-0 font-mono text-xs text-slate-400">
            {formatTimestamp(entry.timestamp).slice(0, 16)}
          </span>
          <span className="ml-auto shrink-0">
            <Badge classification={classification} />
          </span>
        </div>
        <div className={`mt-1 truncate ${dimmed}`}>
          <EntryText entry={entry} />
        </div>
      </div>
    </>
  )
}

function EntryText({ entry }: { entry: LogEntry }) {
  return entry.kind === 'command' ? (
    <CommandText commandText={`.${entry.commandText}`} />
  ) : (
    entry.actionText
  )
}

function Badge({ classification }: Pick<ClassifiedEntry, 'classification'>) {
  const { label, className } = CLASSIFICATION_BADGES[classification]
  return <span className={`rounded px-2 py-0.5 text-xs ${className}`}>{label}</span>
}
