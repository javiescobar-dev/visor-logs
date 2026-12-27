import type { LogEntry } from '../domain/LogEntry'
import { ActionText } from './ActionText'
import { CommandText } from './CommandText'

// Qué hizo el GM: un comando que escribió o una acción que registró el servidor
export function EntryText({ entry, detailed }: { entry: LogEntry; detailed?: boolean }) {
  return entry.kind === 'command' ? (
    <CommandText commandText={entry.commandText} />
  ) : (
    <ActionText actionText={entry.actionText} detailed={detailed} />
  )
}
