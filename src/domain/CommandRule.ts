// Normaliza un texto a palabras: minúsculas, sin '.' inicial. '' → []
export function toWords(text: string): string[] {
  const cleanText = text.toLowerCase().trim().replace(/^\.+/, '')
  return cleanText === '' ? [] : cleanText.split(/\s+/)
}

// Compara palabras ya normalizadas
export function matchesWords(ruleWords: string[], textWords: string[]): boolean {
  if (ruleWords.length === 0) return false
  return ruleWords.every((ruleWord, index) => {
    const textWord = textWords[index]
    // first check in case of numeric word, should match exactly
    if (textWord !== undefined && /^\d+$/.test(textWord)) return textWord === ruleWord
    // otherwise, check if start with that words
    return textWord !== undefined && ruleWord.startsWith(textWord)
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

    // otherwise, check if start with that words
    return queryWord.startsWith(textWord) || textWord.startsWith(queryWord)
  })
}
