import { describe, it, expect } from 'vitest'
import { ApplyProfileRulesUseCase } from './ApplyProfileRulesUseCase'
import type { ActionEntry, CommandEntry } from '../domain/LogEntry'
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

function actionEntry(actionText: string): ActionEntry {
  return {
    kind: 'action',
    lineNumber: 1,
    rawLine: '',
    timestamp: new Date(0),
    gm: { name: '', guidFull: null, guidLow: null, account: 0 },
    actionText,
  }
}

const EMPTY_PROFILE: GmProfile = {
  id: 'test',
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

  it('classifies as highlight when it is an action', () => {
    const profile: GmProfile = { ...EMPTY_PROFILE, commonCommands: ['ticket list'] }
    const entry = actionEntry('deposit item: Fire Seed')
    const result = useCase.execute([entry], profile)
    expect(result).toEqual([{ entry, classification: 'highlight' }])
  })

  it('classifies as highlight when no command found in list', () => {
    const profile: GmProfile = { ...EMPTY_PROFILE, commonCommands: ['ticket list'] }
    const entry = commandEntry('ticket online')
    const result = useCase.execute([entry], profile)
    expect(result).toEqual([{ entry, classification: 'highlight' }])
  })

  it('classifies a noise command as noise', () => {
    const profile: GmProfile = { ...EMPTY_PROFILE, noiseCommands: ['go creature'] }
    const entry = commandEntry('go creature')
    const result = useCase.execute([entry], profile)
    expect(result).toEqual([{ entry, classification: 'noise' }])
  })

  it('classifies a sensitive command as alert', () => {
    const profile: GmProfile = { ...EMPTY_PROFILE, sensitiveCommands: ['ban account'] }
    const entry = commandEntry('ban account')
    const result = useCase.execute([entry], profile)
    expect(result).toEqual([{ entry, classification: 'alert' }])
  })

  it('classifies a normal and sensitive command as alert', () => {
    const profile: GmProfile = {
      ...EMPTY_PROFILE,
      commonCommands: ['ban account'],
      sensitiveCommands: ['ban account'],
    }
    const entry = commandEntry('ban account')
    const result = useCase.execute([entry], profile)
    expect(result).toEqual([{ entry, classification: 'alert' }])
  })

  it('classifies a normal and noise command as noise', () => {
    const profile: GmProfile = {
      ...EMPTY_PROFILE,
      commonCommands: ['go creature'],
      noiseCommands: ['go creature'],
    }
    const entry = commandEntry('go creature')
    const result = useCase.execute([entry], profile)
    expect(result).toEqual([{ entry, classification: 'noise' }])
  })

  it('lets a more specific common rule beat a general sensitive rule', () => {
    const profile: GmProfile = {
      ...EMPTY_PROFILE,
      commonCommands: ['additem 45047'],
      sensitiveCommands: ['additem'],
    }
    const entry = commandEntry('add 45047')
    const result = useCase.execute([entry], profile)
    expect(result).toEqual([{ entry, classification: 'normal' }])
  })

  it('uses the length of the matching rule, not of other rules in the list', () => {
    const profile: GmProfile = {
      ...EMPTY_PROFILE,
      commonCommands: ['additem 45047', 'appear'], // la que encaja no es la última
      sensitiveCommands: ['additem'],
    }
    const entry = commandEntry('add 45047')
    const result = useCase.execute([entry], profile)
    expect(result).toEqual([{ entry, classification: 'normal' }])
  })

  it('in case of match, should return the most matching words rule', () => {
    const profile: GmProfile = {
      ...EMPTY_PROFILE,
      commonCommands: ['additem 45047', 'additem'],
      sensitiveCommands: ['additem'],
    }
    let entry = commandEntry('add 45047')
    let result = useCase.execute([entry], profile)
    expect(result).toEqual([{ entry, classification: 'normal' }])

    entry = commandEntry('additem 99999')
    result = useCase.execute([entry], profile)
    expect(result).toEqual([{ entry, classification: 'alert' }])
  })

  it('does not reuse classifications from a previous profile', () => {
    const strict: GmProfile = { ...EMPTY_PROFILE, sensitiveCommands: ['additem'] }
    const relaxed: GmProfile = { ...EMPTY_PROFILE, commonCommands: ['additem'] }
    const entry = commandEntry('add 45047')

    expect(useCase.execute([entry], strict)).toEqual([{ entry, classification: 'alert' }])
    expect(useCase.execute([entry], relaxed)).toEqual([{ entry, classification: 'normal' }])
  })
})
