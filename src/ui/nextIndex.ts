export function nextIndex(current: number, delta: number, length: number): number {
  return Math.min(Math.max(current + delta, 0), length - 1)
}
