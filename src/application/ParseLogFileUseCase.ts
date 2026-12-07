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

    const entries: LogEntry[] = []
    const lines = logContent.split('\n')

    lines.forEach((line, index) => {
      entries.push(this.parseLine(line, index + 1))
    })

    return { entries, errors: [] }
  }

  private parseLine(line: string, lineNumber: number): LogEntry {
    const indexOfCommand = line.indexOf('Command: ')
    const commandText = line.slice(indexOfCommand + 'Command: '.length).split(' [Player: ')[0] ?? ''
    const timestampString = line.slice(0, line.indexOf(' ')).replace('_', 'T') + 'Z'
    const timestamp = new Date(timestampString)
    const entry: LogEntry =
      {
        lineNumber,
        rawLine: line,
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
      }
      return entry
  }
}
