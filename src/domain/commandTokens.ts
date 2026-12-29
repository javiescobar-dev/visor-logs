import { MULTIWORD_COMMANDS } from './knownCommands'

export type TokenKind = 'command' | 'number' | 'duration' | 'text'

export type CommandToken =
  { kind: TokenKind; text: string } | { kind: 'link'; text: string; color: string }

// 'ban account' -> ['ban', 'account']. Leemos de la lista de comandos separados por espacios
const KNOWN_COMMANDS = MULTIWORD_COMMANDS.map((command) => command.split(' '))
const NUMBER = /^-?\d+(\.\d+)?$/
const DURATION = /^(\d+[dhms])+$/
// Un enlace completo (aunque tenga espacios) o, si no, una palabra normal
const WORDS = /\|c[0-9a-f]{8}\|H[^|]+\|h\[.+?\]\|h\|r|\S+/gi
// El mismo enlace, capturando entre paréntesis el color y el nombre
const GAME_LINK = /^\|c[0-9a-f]{2}([0-9a-f]{6})\|H[^|]+\|h\[(.+?)\]\|h\|r$/i

export function tokenizeCommand(commandText: string): CommandToken[] {
  const words: string[] = commandText.replace(/^\.+/, '').match(WORDS) ?? []
  const end = countCommandWords(words)

  const command = words.slice(0, end).join(' ')
  const args = words.slice(end).map(toArgument)
  return [{ kind: 'command', text: `.${command}` }, ...args]
}

// Cuantas palabras del principio son comando, aunque esten abreviadas o en mayusculas
function countCommandWords(words: string[]): number {
  const typed = words.map((word) => word.toLowerCase()) // la lista de comandos va siempre en minusculas
  let longest = 1 // la primera palabra siempre es comando
  // iteramos la lista de comandos y comparamos cuantas palabras del comando coinciden (con abreviaturas incluidas)
  for (const known of KNOWN_COMMANDS) {
    let count = 0
    while (count < known.length && matchesStart(known[count], typed[count])) count++
    if (count > longest) longest = count
  }
  return longest
}

function matchesStart(known: string | undefined, typed: string | undefined) {
  if (known === undefined || typed === undefined) return false
  return known.startsWith(typed)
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
