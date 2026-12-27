export type GameAction =
  | { kind: 'ownership'; player: string; fromAccount: number; toAccount: number }
  | { kind: 'unknown'; text: string }

const OWNERSHIP =
  /^changed ownership of player (?<player>.+?) \(.*\) from account (?<from>\d+) to account (?<to>\d+)$/

export function parseGameAction(actionText: string): GameAction {
  const ownership = OWNERSHIP.exec(actionText)?.groups
  if (!ownership) return { kind: 'unknown', text: actionText }
  return {
    kind: 'ownership',
    player: ownership.player ?? '',
    fromAccount: Number(ownership.from ?? '0'),
    toAccount: Number(ownership.to ?? '0'),
  }
}
