import { describe, it, expect } from 'vitest';
import { ParseLogFileUseCase } from './ParseLogFileUseCase'

describe('ParseLogFileUseCase', () => {
  const ERKLING_LINE = '2025-03-03_19:49:26 INFO  [commands.gm] Command: ticket list [Player: Erkling (GUID Full: 0x000000000010856d Type: Player Low: 1082733) (Account: 589456) X: -8955.531250 Y: -201.840179 Z: 79.100029 Map: 0 (Eastern Kingdoms) Area: 9 (Valle de Villanorte) Zone: Bosque de Elwynn Selected:  (GUID Full: 0x0000000000000000 Type: None Low: 0)]'
  const useCase = new ParseLogFileUseCase()

  it('should return empty results for empty input', () => {
    const result = useCase.execute('')
    expect(result.entries).toEqual([])
    expect(result.errors).toEqual([])
  })

  it('should extract the command text from a valid line', () => {
    const result = useCase.execute(ERKLING_LINE)
    expect(result.entries[0]?.commandText).toBe('ticket list')
  })

  it('should extract the date in UTC from a valid line', () => {
    const result = useCase.execute(ERKLING_LINE)
    expect(result.entries[0]?.timestamp.toISOString()).toBe('2025-03-03T19:49:26.000Z')
  })
})
