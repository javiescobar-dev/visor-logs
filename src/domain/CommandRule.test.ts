import { describe, it, expect } from 'vitest'
import { matchesCommand, matchesSearch, toWords } from './CommandRule'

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

describe('matchesSearch', () => {
  const matches = (query: string, text: string) => matchesSearch(toWords(query), toWords(text))

  it('finds a command however it is abbreviated on either side', () => {
    for (const query of ['quest add', 'q add', 'que add', 'q ad']) {
      expect(matches(query, 'quest add 24579')).toBe(true)
      expect(matches(query, '.q add 24579')).toBe(true)
    }
  })

  it('rejects a different command', () => {
    expect(matches('quest add', 'quest remove 24579')).toBe(false)
  })

  it('rejects a text with fewer words than the search', () => {
    expect(matches('quest add', 'quest')).toBe(false)
  })

  it('compares numbers exactly', () => {
    expect(matches('additem 49426', 'add 4')).toBe(false)
    expect(matches('additem 49426', 'add 49426')).toBe(true)
  })

  it('finds nothing with an empty search', () => {
    expect(matches('', 'quest add')).toBe(false)
  })

  it('only treats a log word as an abbreviation of a real command', () => {
    expect(matches('bananero', 'ban account kaelor')).toBe(false)
    expect(matches('appear', 'app kaelor')).toBe(true)
  })

  it('does not treat a complete command as an abbreviation of a longer one', () => {
    expect(matches('baninfo account', 'ban account kaelor')).toBe(false)
    expect(matches('additem', 'add 49426')).toBe(true)
  })

  it('reads a game link as a single word', () => {
    const link = '|cffa335ee|hitem:47303:0|h[elección de la muerte]|h|r'
    expect(toWords(`additem ${link} -2`)).toEqual(['additem', link, '-2'])
  })

  it('accepts * as a wildcard at the end of a rule word', () => {
    expect(matchesCommand('additem * -*', 'add 49426 -5')).toBe(true)
    expect(matchesCommand('additem * -*', 'additem 49426 5')).toBe(false)
    expect(matchesCommand('additem * -*', 'additem 49426')).toBe(false)
  })
})
