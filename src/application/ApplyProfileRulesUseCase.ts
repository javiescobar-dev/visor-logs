import type { LogEntry } from '../domain/LogEntry'
import type { GmProfile, ClassifiedEntry, Classification } from '../domain/GmProfile'
import { matchesWords, toWords } from '../domain/CommandRule'
import { removesItem } from '../domain/itemCommand'

interface CompiledRules {
  sensitive: string[][]
  noise: string[][]
  common: string[][]
}

export class ApplyProfileRulesUseCase {
  execute(entries: LogEntry[], profile: GmProfile): ClassifiedEntry[] {
    const rules: CompiledRules = {
      sensitive: profile.sensitiveCommands.map(toWords),
      noise: profile.noiseCommands.map(toWords),
      common: profile.commonCommands.map(toWords),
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
      return 'highlight'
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

    const best = Math.max(sensitive, noise, common)
    let classification: Classification = 'normal'
    if (best === 0)
      classification = 'highlight' // ninguna regla encaja
    else if (sensitive === best)
      classification = 'alert' // en caso de empate, el orden de siempre decide
    else if (noise === best) classification = 'noise'

    if (classification === 'alert' && removesItem(commandText)) classification = 'highlight' // tratamiento especial para additem, en negativo es inusual, positivo alerta

    return classification
  }

  private bestMatch(rules: string[][], words: string[]): number {
    let best = 0
    for (const ruleWords of rules) {
      if (matchesWords(ruleWords, words)) best = Math.max(best, ruleWords.length)
    }
    return best
  }
}
