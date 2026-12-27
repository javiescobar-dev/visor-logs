export type TransferMethod = 'mail' | 'deposit' | 'trade'

export type GameAction =
  | { kind: 'ownership'; player: string; fromAccount: number; toAccount: number }
  | {
      kind: 'item'
      method: TransferMethod
      item: string
      itemEntry: number
      count: number
      receiver: string
      account: number | null
    }
  | { kind: 'unknown'; text: string }

const OWNERSHIP =
  /^changed ownership of player (?<player>.+?) \(.*\) from account (?<from>\d+) to account (?<to>\d+)$/
const ITEM_TRANSFER =
  /^(?<method>mail|deposit|trade)(?: item)?: (?<item>.+?) \(Entry: (?<itemEntry>\d+) Count: (?<count>\d+)\) to(?: player| guild bank named)?: (?<receiver>[^()]+?)(?: \(.*\))?$/
const RECEIVER_ACCOUNT = /\(Account: (?<account>\d+)\)$/

export function parseGameAction(actionText: string): GameAction {
  const ownership = OWNERSHIP.exec(actionText)?.groups
  if (ownership) {
    return {
      kind: 'ownership',
      player: ownership.player ?? '',
      fromAccount: Number(ownership.from ?? '0'),
      toAccount: Number(ownership.to ?? '0'),
    }
  }

  const transfer = ITEM_TRANSFER.exec(actionText)?.groups
  if (transfer) {
    return {
      kind: 'item',
      method: transfer.method as TransferMethod,
      item: transfer.item ?? '',
      itemEntry: Number(transfer.itemEntry ?? '0'),
      count: Number(transfer.count ?? '0'),
      receiver: transfer.receiver ?? '',
      account: receiverAccount(actionText),
    }
  }

  return { kind: 'unknown', text: actionText }
}

function receiverAccount(actionText: string): number | null {
  const account = RECEIVER_ACCOUNT.exec(actionText)?.groups?.account
  return account ? Number(account) : null
}
