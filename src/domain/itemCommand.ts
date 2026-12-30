import { matchesCommand } from './CommandRule'
import { tokenizeCommand } from './commandTokens'

// additem con cantidad negativa: quita objetos en vez de darlos
export function removesItem(commandText: string): boolean {
  const [command, , amount] = tokenizeCommand(commandText) // el hueco se salta el objeto
  if (command === undefined || amount === undefined) return false
  if (!matchesCommand('additem', commandText)) return false
  if (amount.kind != 'number' || Number(amount.text) >= 0) return false
  return true
}
