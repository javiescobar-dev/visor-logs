export function matchesCommand(rule: string, text: string): boolean {
  const cleanRule = rule.toLowerCase().trim().replace(/^\.+/, '')
  const cleanText = text.toLowerCase().trim().replace(/^\.+/, '')
  if (!cleanText) return false

  const ruleWords = cleanRule.split(/\s+/)
  const textWords = cleanText.split(/\s+/)

  return ruleWords.every((ruleWord, index) => {
    const textWord = textWords[index]
    return textWord !== undefined && ruleWord.startsWith(textWord)
  })
}
