import type { ActionEntry, CommandEntry } from '../domain/LogEntry'

export function commandEntry(
  commandText: string,
  overrides: Partial<CommandEntry> = {},
): CommandEntry {
  return {
    source: '',
    kind: 'command',
    lineNumber: 1,
    rawLine: '',
    timestamp: new Date(0),
    gm: { name: '', guidFull: null, guidLow: null, account: 0 },
    commandText,
    origin: { kind: 'web', requestId: 0, ticketPlayer: null },
    ...overrides,
  }
}

export function actionEntry(actionText: string): ActionEntry {
  return {
    source: '',
    kind: 'action',
    lineNumber: 1,
    rawLine: '',
    timestamp: new Date(0),
    gm: { name: '', guidFull: null, guidLow: null, account: 0 },
    actionText,
  }
}
