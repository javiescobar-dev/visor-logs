import type { LogEntry } from '../domain/LogEntry'

interface EntryTableProps {
  entries: LogEntry[]
}

export function EntryTable({ entries }: EntryTableProps) {
  return (
    <table>
      <tbody>
        {entries.slice(0, 100).map((entry) => (
          <tr key={entry.lineNumber}>
            <td>{entry.timestamp.toISOString()}</td>
            <td>{entry.gm.name}</td>
            <td>{entry.kind === 'command' ? entry.commandText : entry.actionText}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
