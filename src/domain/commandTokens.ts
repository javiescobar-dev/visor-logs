export type TokenKind = 'command' | 'number' | 'duration' | 'text'

export interface CommandToken {
  kind: TokenKind
  text: string
}

const COMMAND_WORD = /^[a-z]+$/

export function tokenizeCommand(commandText: string): CommandToken[] {
  const words = commandText.trim().split(/\s+/)
  const firstArg = words.findIndex((word) => !COMMAND_WORD.test(word))
  const end = firstArg === -1 ? words.length : firstArg

  const command = words.slice(0, end).join(' ')
  const args = words.slice(end).join(' ')
  if (args.length === 0) return [{ kind: 'command', text: command }]
  return [
    { kind: 'command', text: command },
    { kind: 'number', text: args },
  ]
}
