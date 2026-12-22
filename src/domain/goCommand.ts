import type { Position } from './LogEntry'

export function goToPositionCommand(position: Position): string {
  return `.go xyz ${position.x} ${position.y} ${position.z} ${position.map.id}`
}
