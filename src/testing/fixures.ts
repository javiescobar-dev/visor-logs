import type { ActionEntry, CommandEntry } from '../domain/LogEntry'

export function commandEntry(commandText: string): CommandEntry {
  return {
    kind: 'command',
    lineNumber: 1,
    rawLine: '',
    timestamp: new Date(0),
    gm: { name: '', guidFull: null, guidLow: null, account: 0 },
    commandText,
    origin: { kind: 'web', requestId: 0, ticketPlayer: null },
  }
}

export function actionEntry(actionText: string): ActionEntry {
  return {
    kind: 'action',
    lineNumber: 1,
    rawLine: '',
    timestamp: new Date(0),
    gm: { name: '', guidFull: null, guidLow: null, account: 0 },
    actionText,
  }
}
