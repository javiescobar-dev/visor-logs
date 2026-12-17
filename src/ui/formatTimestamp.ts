export function formatTimestamp(date: Date): string {
  // hasta 19 para quitar los .000 y la Z final
  return date.toISOString().slice(0, 19).replace('T', ' ')
}
