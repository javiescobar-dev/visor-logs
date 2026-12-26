import type { ClassifiedEntry } from './GmProfile'

export interface GmActivity {
  name: string
  total: number
}

export interface CharacterActivity {
  name: string
  total: number
  alerts: number
}

export interface AccountActivity {
  account: number
  total: number
  alerts: number
  characters: CharacterActivity[] // de más a menos usado
}

export function countByAccount(entries: ClassifiedEntry[]): AccountActivity[] {
  const groups = new Map<number, ClassifiedEntry[]>()

  for (const classified of entries) {
    const account = classified.entry.gm.account
    const group = groups.get(account)
    if (group) {
      group.push(classified)
    } else {
      groups.set(account, [classified])
    }
  }

  return Array.from(groups, ([account, group]) => ({
    account,
    total: group.length,
    alerts: group.filter((c) => c.classification === 'alert').length,
    characters: countByCharacter(group),
  })).sort((a, b) => b.total - a.total || a.account - b.account)
}

function countByCharacter(entries: ClassifiedEntry[]): CharacterActivity[] {
  const activities = new Map<string, CharacterActivity>()
  for (const { entry, classification } of entries) {
    const name = entry.gm.name
    const activity = activities.get(name) ?? { name, total: 0, alerts: 0 }
    if (classification === 'alert') activity.alerts++
    activity.total++
    activities.set(name, activity)
  }
  const activity = Array.from(activities.values()).sort(
    (a, b) => b.total - a.total || a.name.localeCompare(b.name),
  )
  return activity
}

export function countByGm(entries: ClassifiedEntry[]): GmActivity[] {
  const counts = new Map<string, number>()

  for (const { entry } of entries) {
    const name = entry.gm.name
    counts.set(name, (counts.get(name) ?? 0) + 1)
  }

  return Array.from(counts, ([name, total]) => ({ name, total })).sort(
    (a, b) => b.total - a.total || a.name.localeCompare(b.name),
  )
}
