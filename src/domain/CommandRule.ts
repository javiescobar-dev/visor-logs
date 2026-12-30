import { KNOWN_COMMANDS } from './knownCommands'

// Un enlace completo (aunque tenga espacios) o, si no, una palabra normal
const WORDS = /\|c[0-9a-f]{8}\|H[^|]+\|h\[.+?\]\|h\|r|\S+/gi

// Normaliza un texto a palabras: minúsculas, sin '.' inicial. '' → []
export function toWords(text: string): string[] {
  return splitWords(text.toLowerCase())
}

// Compara palabras ya normalizadas
export function matchesWords(ruleWords: string[], textWords: string[]): boolean {
  if (ruleWords.length === 0) return false
  return ruleWords.every((ruleWord, index) => {
    const textWord = textWords[index]
    if (textWord === undefined) return false
    // in case of ends with *, check if it match with previous text
    if (ruleWord.endsWith('*')) return textWord.startsWith(ruleWord.slice(0, -1))
    // check in case of numeric word, should match exactly
    if (/^\d+$/.test(textWord)) return textWord === ruleWord
    // otherwise, check if start with that words
    return ruleWord.startsWith(textWord)
  })
}

export function matchesCommand(rule: string, text: string): boolean {
  return matchesWords(toWords(rule), toWords(text))
}

// Compara lo que se escribe en el buscador con un comando del log; cualquiera puede ir abreviado
export function matchesSearch(queryWords: string[], textWords: string[]): boolean {
  if (queryWords.length === 0) return false
  return queryWords.every((queryWord, index) => {
    const textWord = textWords[index]
    // el log tiene menos palabras
    if (textWord === undefined) return false

    // first check in case of numeric word, should match exactly
    if (/^\d+$/.test(textWord)) return textWord === queryWord

    // otherwise, check if search start with that words
    if (textWord.startsWith(queryWord)) return true

    // log entry abbreviates the search term, if the search term is a command
    return (
      queryWord.startsWith(textWord) &&
      isCommandStart(queryWords.slice(0, index + 1)) &&
      !isFullName(textWords.slice(0, index + 1))
    )
  })
}

// comprobar si un comando real empieza por la palabra abreviada ['quest', 'ad'] -> sí; ['bananero'] -> no
function isCommandStart(words: string[]): boolean {
  return KNOWN_COMMANDS.some((known) =>
    words.every((word, index) => known[index]?.startsWith(word)),
  )
}

// comprobar si es el nombre completo de un comando sin recortar ['ban'] -> sí; ['add'] -> no (es additem)
function isFullName(words: string[]): boolean {
  const last = words.length - 1
  return KNOWN_COMMANDS.some(
    (known) =>
      known[last] === words[last] && words.every((word, index) => known[index]?.startsWith(word)),
  )
}

// Separa en palabras, sin el '.' inicial
export function splitWords(text: string): string[] {
  return text.trim().replace(/^\.+/, '').match(WORDS) ?? []
}
