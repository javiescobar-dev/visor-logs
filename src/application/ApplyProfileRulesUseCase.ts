import type { LogEntry } from '../domain/LogEntry'
import type { GmProfile, ClassifiedEntry, Classification } from '../domain/GmProfile'
import { matchesWords, toWords } from '../domain/CommandRule'

interface CompiledRules {
  sensitive: string[][]
  unusual: string[][]
  noise: string[][]
  common: string[][]
  commonActions: string[][]
}

export class ApplyProfileRulesUseCase {
  execute(entries: LogEntry[], profile: GmProfile): ClassifiedEntry[] {
    const rules: CompiledRules = {
      sensitive: profile.sensitiveCommands.map(toWords),
      unusual: profile.unusualCommands.map(toWords),
      noise: profile.noiseCommands.map(toWords),
      common: profile.commonCommands.map(toWords),
      commonActions: profile.commonActions.map(toWords),
    }
    const cache = new Map<string, Classification>()
    return entries.map((entry) => ({ entry, classification: this.classify(entry, rules, cache) }))
  }

  private classify(
    entry: LogEntry,
    rules: CompiledRules,
    cache: Map<string, Classification>,
  ): Classification {
    if (entry.kind !== 'command') {
      return this.bestMatch(rules.commonActions, toWords(entry.actionText)) === 0
        ? 'highlight'
        : 'normal'
    }
    const cached = cache.get(entry.commandText)
    if (cached !== undefined) return cached

    const classification = this.classifyCommand(entry.commandText, rules)
    cache.set(entry.commandText, classification)
    return classification
  }

  private classifyCommand(commandText: string, rules: CompiledRules): Classification {
    const words = toWords(commandText)
    const sensitive = this.bestMatch(rules.sensitive, words)
    const noise = this.bestMatch(rules.noise, words)
    const common = this.bestMatch(rules.common, words)
    const unusual = this.bestMatch(rules.unusual, words)

    const best = Math.max(sensitive, unusual, noise, common)
    if (best === 0) return 'highlight' // ninguna regla encaja
    if (sensitive === best) return 'alert' // en caso de empate, decide este orden
    if (unusual === best) return 'highlight'
    if (noise === best) return 'noise'
    return 'normal'
  }

  private bestMatch(rules: string[][], words: string[]): number {
    let best = 0
    for (const ruleWords of rules) {
      if (matchesWords(ruleWords, words)) best = Math.max(best, ruleWords.length)
    }
    return best
  }
}
