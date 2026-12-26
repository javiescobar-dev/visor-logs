import type { ClassifiedEntry } from './GmProfile'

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
