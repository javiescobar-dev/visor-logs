import type { LogEntry } from './LogEntry'

export type Classification = 'noise' | 'normal' | 'highlight' | 'alert'

export interface GmProfile {
  id: string
  name: string
  noiseCommands: string[]
  commonCommands: string[]
  unusualCommands: string[]
  sensitiveCommands: string[]
}

export interface ClassifiedEntry {
  entry: LogEntry
  classification: Classification
}
