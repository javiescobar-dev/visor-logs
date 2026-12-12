import { describe, it, expect } from 'vitest'
import { matchesCommand } from './CommandRule'

describe('matchesCommand', () => {
  it('matches an exact command', () => {
    expect(matchesCommand('ticket list', 'ticket list')).toBe(true)
  })

  it('matches an abbreviation command', () => {
    expect(matchesCommand('server info', 'ser info')).toBe(true)
  })

  it('matches an abbreviation command and arguments', () => {
    expect(matchesCommand('modify speed', 'mod speed 3')).toBe(true)
  })

  it('matches with initial dot in command text', () => {
    expect(matchesCommand('go creature', '.go cre 12345')).toBe(true)
  })

  it('matches with uppercase in command text', () => {
    expect(matchesCommand('go creature', 'GO CRE')).toBe(true)
  })

  it('does not match without all necessary words', () => {
    expect(matchesCommand('go creature', 'go')).toBe(false)
  })

  it('does not match with different command text', () => {
    expect(matchesCommand('go', 'gobject add')).toBe(false)
  })

  it('does not match with empty command text', () => {
    expect(matchesCommand('ticket list', '')).toBe(false)
  })

  it('does not match an empty text with a one-word rule', () => {
    expect(matchesCommand('die', '')).toBe(false)
  })

  it('does not match with an empty rule', () => {
    expect(matchesCommand('', 'die')).toBe(false)
  })

  it('numeric words should match exactly', () => {
    expect(matchesCommand('additem 54213', 'additem 54')).toBe(false)
  })
})
