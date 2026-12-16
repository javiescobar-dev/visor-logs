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
    return { entries, errors }
  }
}
