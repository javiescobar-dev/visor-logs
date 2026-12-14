import { describe, it, expect } from 'vitest'
import { summarizeAudit } from './AuditSummary'
import type { ClassifiedEntry } from './GmProfile'
import type { CommandEntry } from './LogEntry'

function commandEntry(commandText: string): CommandEntry {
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

describe('summarizeAudit', () => {
  it('returns zero for every classification when there are no entries', () => {
    expect(summarizeAudit([])).toEqual({
      total: 0,
      byClassification: { noise: 0, normal: 0, highlight: 0, alert: 0 },
    })
  })

  it('counts entries by classification', () => {
    const entries: ClassifiedEntry[] = [
      { entry: commandEntry('die'), classification: 'alert' },
      { entry: commandEntry('ban account'), classification: 'alert' },
      { entry: commandEntry('ticket list'), classification: 'noise' },
      { entry: commandEntry('morph 1'), classification: 'highlight' },
    ]
    expect(summarizeAudit(entries)).toEqual({
      total: 4,
      byClassification: { noise: 1, normal: 0, highlight: 1, alert: 2 },
    })
  })
})
