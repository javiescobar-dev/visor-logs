import type { LogEntry } from '../domain/LogEntry'

export interface ParseError {
  lineNumber: number
  rawLine: string
  reason: string
}

export interface ParseResult {
  entries: LogEntry[]
  errors: ParseError[]
}

export class ParseLogFileUseCase {
  execute(logContent: string): ParseResult {
    if (!logContent) {
      return { entries: [], errors: [] }
    }

    const indexOfCommand = logContent.indexOf('Command: ')
    const commandText = logContent.slice(indexOfCommand + 'Command: '.length).split(' [Player: ')[0] ?? ''
    const timestampString = logContent.slice(0, logContent.indexOf(' ')).replace('_', 'T') + 'Z'
    const timestamp = new Date(timestampString)
    return {
      entries: [
        {
          lineNumber: 0,
          rawLine: logContent,
          timestamp,
          commandText,
          // TODO(TDD): valores provisionales neutros; cada test nuevo sustituye uno por el parseo real
          gm: { name: '', guidFull: '', guidLow: 0, account: 0 },
          position: {
            x: 0,
            y: 0,
            z: 0,
            map: { id: 0, name: '' },
            area: { id: 0, name: '' },
            zone: null,
          },
          target: { kind: 'none' },
        },
      ],
      errors: [],
    }
  }
}
