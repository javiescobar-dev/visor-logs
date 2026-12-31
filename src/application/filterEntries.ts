import { matchesSearch, toWords } from '../domain/CommandRule'
import { parseGameAction } from '../domain/gameAction'
import type { Classification, ClassifiedEntry } from '../domain/GmProfile'
import { actionLabel } from './actionLabel'

export interface EntryFilter {
  classifications: Classification[] // [] = sin filtrar por clasificación
  text: string // '' = sin filtro
  account: number | null // null = todas las cuentas
  character: string | null // null = todos los personajes
  from: Date | null // null = sin limite
  to: Date | null
}

interface TextQuery {
  text: string // tal cual, en minúsculas: encuentra trozos, números y nombres
  words: string[] // en palabras: encuentra comandos abreviados
}

export function filterEntries(entries: ClassifiedEntry[], filter: EntryFilter): ClassifiedEntry[] {
  const query: TextQuery = {
    text: filter.text.trim().toLowerCase(),
    words: toWords(plainText(filter.text)),
  }
  return entries.filter(
    (c) =>
      matchesClassification(c, filter) &&
      matchesDateRange(c, filter) &&
      matchesCharacter(c, filter) &&
      matchesAccount(c, filter) &&
      matchesText(c, query),
  )
}

function matchesClassification(c: ClassifiedEntry, filter: EntryFilter): boolean {
  return filter.classifications.length === 0 || filter.classifications.includes(c.classification)
}

function matchesText(c: ClassifiedEntry, query: TextQuery): boolean {
  if (query.text === '') return true
  if (c.entry.gm.name.toLowerCase().includes(query.text)) return true
  if (c.entry.kind !== 'command')
    return (
      c.entry.actionText.toLowerCase().includes(query.text) ||
      matchesAction(c.entry.actionText, query.words)
    )
  else
    return (
      c.entry.commandText.toLowerCase().includes(query.text) ||
      matchesSearch(query.words, toWords(c.entry.commandText))
    )
}

function matchesDateRange(c: ClassifiedEntry, filter: EntryFilter): boolean {
  const time = c.entry.timestamp.getTime()
  if (filter.from !== null && time < filter.from.getTime()) return false
  if (filter.to !== null && time > filter.to.getTime()) return false
  return true
}

function matchesCharacter(c: ClassifiedEntry, filter: EntryFilter): boolean {
  return filter.character === null || c.entry.gm.name === filter.character
}

function matchesAccount(c: ClassifiedEntry, filter: EntryFilter): boolean {
  return filter.account === null || c.entry.gm.account === filter.account
}

function matchesAction(actionText: string, words: string[]): boolean {
  if (words.length === 0) return false // every() de una lista vacía es true
  const text = plainText(`${actionLabel(parseGameAction(actionText))} ${actionText}`)
  return words.every((word) => text.includes(word))
}

function plainText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}
