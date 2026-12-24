export type TokenKind = 'command' | 'number' | 'duration' | 'text'

export interface CommandToken {
  kind: TokenKind
  text: string
}

const MAX_COMMAND_WORDS = 3
const COMMAND_WORD = /^[a-z]+$/
const NUMBER = /^-?\d+(\.\d+)?$/
const DURATION = /^(\d+[dhms])+$/

export function tokenizeCommand(commandText: string): CommandToken[] {
  const words = commandText.trim().split(/\s+/)
  const firstArg = words.findIndex((word, index) => index > 0 && !COMMAND_WORD.test(word))
  const end = Math.min(firstArg === -1 ? words.length : firstArg, MAX_COMMAND_WORDS)

  const command = words.slice(0, end).join(' ')
  const args = words
    .slice(end)
    .map((word): CommandToken => ({ kind: argumentKind(word), text: word }))
  return [{ kind: 'command', text: command }, ...args]
}

function argumentKind(word: string): TokenKind {
  if (NUMBER.test(word)) return 'number'
  if (DURATION.test(word)) return 'duration'
  return 'text'
}
