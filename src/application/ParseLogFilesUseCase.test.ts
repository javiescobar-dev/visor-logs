import { describe, it, expect } from 'vitest'
import { ParseLogFilesUseCase } from './ParseLogFilesUseCase'
import { ParseLogFileUseCase } from './ParseLogFileUseCase'

describe('ParseLogFilesUseCase', () => {
  const useCase = new ParseLogFilesUseCase(new ParseLogFileUseCase())

  function actionLine(time: string, text: string): string {
    return `2025-01-01_${time} INFO  [commands.gm] GM Velkaris (Account: 1) ${text}`
  }

  it('returns empty result when there are no files', () => {
    expect(useCase.execute([])).toEqual({ entries: [], errors: [] })
  })

  it('merges entries and errors from all files', () => {
    const result = useCase.execute([
      { name: 'gm_a.log', content: actionLine('10:00:00', 'trade: A') },
      { name: 'gm_b.log', content: actionLine('11:00:00', 'trade: B') + '\nlinea basura' },
    ])

    expect(result.entries.map((e) => e.source)).toEqual(['gm_a.log', 'gm_b.log'])
    expect(result.errors.map((e) => e.source)).toEqual(['gm_b.log'])
  })

  it('sorts entries chronologically across files', () => {
    const result = useCase.execute([
      { name: 'gm_a.log', content: actionLine('10:00:00', 'trade: A') },
      { name: 'gm_b.log', content: actionLine('09:00:00', 'trade: B') },
    ])

    expect(result.entries.map((e) => e.source)).toEqual(['gm_b.log', 'gm_a.log'])
  })

  it('breaks timestamp ties by file name', () => {
    const result = useCase.execute([
      { name: 'gm_b.log', content: actionLine('10:00:00', 'trade: B') },
      { name: 'gm_a.log', content: actionLine('10:00:00', 'trade: A') },
    ])

    expect(result.entries.map((e) => e.source)).toEqual(['gm_a.log', 'gm_b.log'])
  })

  it('sorts errors by file name', () => {
    const result = useCase.execute([
      { name: 'gm_b.log', content: actionLine('10:00:00', 'trade: B') + '\nlinea basura B' },
      { name: 'gm_a.log', content: actionLine('10:00:00', 'trade: A') + '\nlinea basura A' },
    ])

    expect(result.errors.map((e) => e.source)).toEqual(['gm_a.log', 'gm_b.log'])
  })

  it('handles files with a large number of lines', () => {
    const content = Array.from({ length: 300_000 }, () => actionLine('10:00:00', 'trade: A')).join(
      '\n',
    )
    const result = useCase.execute([{ name: 'gm_big.log', content }])
    expect(result.entries).toHaveLength(300_000)
  })
})
