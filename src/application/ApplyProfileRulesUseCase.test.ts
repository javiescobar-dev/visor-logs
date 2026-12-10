import { describe, it, expect } from 'vitest'
import { ApplyProfileRulesUseCase } from './ApplyProfileRulesUseCase'
import type { CommandEntry } from '../domain/LogEntry'
import type { GmProfile } from '../domain/GmProfile'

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

const EMPTY_PROFILE: GmProfile = {
  name: 'Test',
  noiseCommands: [],
  commonCommands: [],
  sensitiveCommands: [],
}

describe('ApplyProfileRulesUseCase', () => {
  const useCase = new ApplyProfileRulesUseCase()

  it('returns no results for no entries', () => {
    expect(useCase.execute([], EMPTY_PROFILE)).toEqual([])
  })

  it('classifies a common command as normal', () => {
    const profile: GmProfile = { ...EMPTY_PROFILE, commonCommands: ['ticket list'] }
    const entry = commandEntry('ticket list')
    const result = useCase.execute([entry], profile)
    expect(result).toEqual([{ entry, classification: 'normal' }])
  })
})
