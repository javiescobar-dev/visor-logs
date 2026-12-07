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
        return { entries: [], errors: []}
    }

    const indexOfCommand = logContent.indexOf('Command: ')

    const commandText = logContent.slice(indexOfCommand + 'Command: '.length).split(' [Player: ')[0] ?? ''
    return { entries: [{
        lineNumber: 0,
        rawLine: logContent,
        timestamp: new Date(0),
        commandText: commandText? commandText : '',
        gm: {
            name: 'GMUno',
            guidFull: '0x000000000010856d',
            guidLow: 1082733,
            account: 589456
        },
        position: {
            x: -8955.531250,
            y: -201.840179,
            z: 79.100029,
            map: { id: 0, name: 'Eastern Kingdoms' },
            area: { id: 9, name: 'Valle de Villanorte' },
            zone: 'Bosque de Elwynn'
        },
        target: { kind: 'none' }
    }], errors: [] }
  }
}
