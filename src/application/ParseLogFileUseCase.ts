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

type LineResult =
  | { ok: true; entry: LogEntry }
  | { ok: false; error: ParseError }

export class ParseLogFileUseCase {

  private fail(line: string, lineNumber: number, reason: string): LineResult {
    return { ok: false, error: { lineNumber, rawLine: line, reason } }
  }

  execute(logContent: string): ParseResult {
    const entries: LogEntry[] = []
    const errors: ParseError[] = []
    const lines = logContent.split(/\r?\n/)

    lines.forEach((line, index) => {
      if (line.trim() === '')
        return

      const result = this.parseLine(line, index + 1)
      if (result.ok) {
        entries.push(result.entry)
      } else {
        errors.push(result.error)
      }
    })

    return { entries, errors }
  }

  private parseLine(line: string, lineNumber: number): LineResult {
    const indexOfCommand = line.indexOf('Command: ')
    if (indexOfCommand === -1) {
      return this.fail(line, lineNumber, 'Missing command')
    }
    const commandText = line.slice(indexOfCommand + 'Command: '.length).split(' [Player: ')[0] ?? ''
    const timestampString = line.slice(0, line.indexOf(' ')).replace('_', 'T') + 'Z'
    const timestamp = new Date(timestampString)
    if (Number.isNaN(timestamp.getTime())) {
      return this.fail(line, lineNumber, 'Invalid date')
    }

    const entry: LogEntry = {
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
    return { ok: true, entry }
  }
}
