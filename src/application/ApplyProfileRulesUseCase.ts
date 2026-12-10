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
    const isCommon = profile.commonCommands.some((rule) => matchesCommand(rule, entry.commandText))
    return isCommon ? 'normal' : 'highlight'
  }
}
