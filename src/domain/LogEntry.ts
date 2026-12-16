export interface Place {
  id: number
  name: string
}

export interface Position {
  x: number
  y: number
  z: number
  map: Place
  area: Place
  zone: string | null
}

export interface GameMaster {
  name: string
  guidFull: string | null // tamaño 64 bits, usamos string en lugar de number para evitar perdida de precision
  guidLow: number | null
  account: number
}

interface TargetIdentity {
  name: string
  guidFull: string
  guidLow: number
}

export type Target =
  | { kind: 'none' }
  | ({ kind: 'player' } & TargetIdentity)
  | ({ kind: 'creature' | 'vehicle' } & TargetIdentity & { entry: number })
  | ({ kind: 'pet' } & TargetIdentity & { petNumber: number })

export type CommandOrigin =
  | { kind: 'game'; position: Position; target: Target }
  | { kind: 'web'; requestId: number; ticketPlayer: string | null }

export interface LogEntryBase {
  source: string
  lineNumber: number
  rawLine: string
  timestamp: Date
  gm: GameMaster
}

export interface CommandEntry extends LogEntryBase {
  kind: 'command'
  commandText: string
  origin: CommandOrigin
}

export interface ActionEntry extends LogEntryBase {
  kind: 'action'
  actionText: string
}

export type LogEntry = CommandEntry | ActionEntry
