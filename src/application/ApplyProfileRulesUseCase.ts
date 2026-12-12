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

    const sensitive = this.bestMatch(profile.sensitiveCommands, entry.commandText)
    const noise = this.bestMatch(profile.noiseCommands, entry.commandText)
    const common = this.bestMatch(profile.commonCommands, entry.commandText)

    const best = Math.max(sensitive, noise, common)
    if (best === 0) return 'highlight' // ninguna regla encaja
    if (sensitive === best) return 'alert' // en caso de empate, el orden de siempre decide
    if (noise === best) return 'noise'
    return 'normal'
  }

  private bestMatch(rules: string[], text: string): number {
    let best = 0
    for (const rule of rules) {
      const words = rule.trim().split(/\s+/).length
      if (matchesCommand(rule, text)) best = Math.max(best, words)
    }
    return best
  }
}
