const COPPER_PER_SILVER = 100
const COPPER_PER_GOLD = 100 * COPPER_PER_SILVER

export interface Money {
  gold: number
  silver: number
  copper: number
}

export function splitMoney(totalCopper: number): Money {
  const gold = Math.floor(totalCopper / COPPER_PER_GOLD)
  totalCopper -= gold * COPPER_PER_GOLD
  const silver = Math.floor(totalCopper / COPPER_PER_SILVER)
  totalCopper -= silver * COPPER_PER_SILVER
  const copper = totalCopper
  const money: Money = { gold, silver, copper }
  return money
}
