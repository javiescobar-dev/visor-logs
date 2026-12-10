import type { LogEntry } from '../domain/LogEntry'
import type { GmProfile, ClassifiedEntry, Classification } from '../domain/GmProfile'
import { matchesCommand } from '../domain/CommandRule'

export class ApplyProfileRulesUseCase {
  execute(entries: LogEntry[], profile: GmProfile): ClassifiedEntry[] {
    return entries.map((entry) => ({ entry, classification: this.classify(entry, profile) }))
  }

  private classify(entry: LogEntry, profile: GmProfile): Classification {
    if (entry.kind !== 'command') {
      return 'highlight'
    }

    if (this.matchesAny(profile.sensitiveCommands, entry.commandText)) return 'alert'
    if (this.matchesAny(profile.noiseCommands, entry.commandText)) return 'noise'
    if (this.matchesAny(profile.commonCommands, entry.commandText)) return 'normal'
    return 'highlight'
  }

  private matchesAny(rules: string[], text: string): boolean {
    return rules.some((rule) => matchesCommand(rule, text))
  }
}
