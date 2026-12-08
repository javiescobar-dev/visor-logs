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
  guidFull: string // tamaño 64 bits, usamos string en lugar de number para evitar perdida de precision
  guidLow: number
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

export interface LogEntry {
  lineNumber: number
  rawLine: string
  timestamp: Date
  commandText: string
  gm: GameMaster
  position: Position
  target: Target
}
