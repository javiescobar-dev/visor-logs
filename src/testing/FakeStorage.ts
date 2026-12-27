// Imita el localStorage del navegador usando un Map en memoria
export class FakeStorage {
  private readonly data = new Map<string, string>()

  getItem(key: string): string | null {
    return this.data.get(key) ?? null // el real devuelve null, no undefined
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value)
  }
}
