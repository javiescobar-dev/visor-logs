export type TokenKind = 'command' | 'number' | 'duration' | 'text'

export type CommandToken =
  { kind: TokenKind; text: string } | { kind: 'link'; text: string; color: string }

const MAX_COMMAND_WORDS = 3
const COMMAND_WORD = /^[a-z]+$/
const NUMBER = /^-?\d+(\.\d+)?$/
const DURATION = /^(\d+[dhms])+$/
// Un enlace completo (aunque tenga espacios) o, si no, una palabra normal
const WORDS = /\|c[0-9a-f]{8}\|H[^|]+\|h\[.+?\]\|h\|r|\S+/gi
// El mismo enlace, capturando entre paréntesis el color y el nombre
const GAME_LINK = /^\|c[0-9a-f]{2}([0-9a-f]{6})\|H[^|]+\|h\[(.+?)\]\|h\|r$/i

export function tokenizeCommand(commandText: string): CommandToken[] {
  const words: string[] = commandText.replace(/^\.+/, '').match(WORDS) ?? []
  const firstArg = words.findIndex((word, index) => index > 0 && !COMMAND_WORD.test(word))
  const end = Math.min(firstArg === -1 ? words.length : firstArg, MAX_COMMAND_WORDS)

  const command = words.slice(0, end).join(' ')
  const args = words.slice(end).map(toArgument)
  return [{ kind: 'command', text: `.${command}` }, ...args]
}

function argumentKind(word: string): TokenKind {
  if (NUMBER.test(word)) return 'number'
  if (DURATION.test(word)) return 'duration'
  return 'text'
}

function toArgument(word: string): CommandToken {
  const [, color, name] = GAME_LINK.exec(word) ?? []
  if (color && name) return { kind: 'link', text: name, color: '#' + color }
  return { kind: argumentKind(word), text: word }
}
