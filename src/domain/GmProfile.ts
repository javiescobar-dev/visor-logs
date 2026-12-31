import type { LogEntry } from './LogEntry'

export type Classification = 'noise' | 'normal' | 'highlight' | 'alert'

export interface GmProfile {
  id: string
  name: string
  noiseCommands: string[]
  commonCommands: string[]
  unusualCommands: string[]
  sensitiveCommands: string[]
  commonActions: string[] // acciones del servidor, como salen en el log
}

export interface ClassifiedEntry {
  entry: LogEntry
  classification: Classification
}
