import type { LogEntry } from '../domain/LogEntry'
import type { ParseResult, ParseLogFileUseCase, ParseError } from './ParseLogFileUseCase'

export interface LogFileContent {
  name: string
  content: string
}

export class ParseLogFilesUseCase {
  private readonly parser: ParseLogFileUseCase

  constructor(parser: ParseLogFileUseCase) {
    this.parser = parser
  }

  execute(files: LogFileContent[]): ParseResult {
    const entries: LogEntry[] = []
    const errors: ParseError[] = []
    files.forEach((file) => {
      const result = this.parser.execute(file.content, file.name)
      entries.push(...result.entries)
      errors.push(...result.errors)
    })
    // ordenar por fecha, en caso de empate, tiene preferencia el fichero por nombre en orden alfabetico
    entries.sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime() || a.source.localeCompare(b.source),
    )
    errors.sort((a, b) => a.source.localeCompare(b.source))
    return { entries, errors }
  }
}
