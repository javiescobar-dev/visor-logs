import type { ParseResult, ParseLogFileUseCase } from './ParseLogFileUseCase'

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
    const results = files.map((file) => this.parser.execute(file.content, file.name))
    const entries = results.flatMap((r) => r.entries)
    const errors = results.flatMap((r) => r.errors)
    // ordenar por fecha, en caso de empate, tiene preferencia el fichero por nombre en orden alfabetico
    entries.sort(
      (a, b) => a.timestamp.getTime() - b.timestamp.getTime() || a.source.localeCompare(b.source),
    )
    errors.sort((a, b) => a.source.localeCompare(b.source))
    return { entries, errors }
  }
}
