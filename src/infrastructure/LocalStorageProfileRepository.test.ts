import { describe, it, expect } from 'vitest'
import { LocalStorageProfileRepository } from './LocalStorageProfileRepository'
import type { GmProfile } from '../domain/GmProfile'

// Imita el localStorage del navegador usando un Map en memoria
class FakeStorage {
  private readonly data = new Map<string, string>()

  getItem(key: string): string | null {
    return this.data.get(key) ?? null // el real devuelve null, no undefined
  }

  setItem(key: string, value: string): void {
    this.data.set(key, value)
  }
}

const PROFILE: GmProfile = {
  id: 'support',
  name: 'Soporte',
  noiseCommands: ['ticket list'],
  commonCommands: ['ticket response'],
  sensitiveCommands: ['ban account'],
}

describe('LocalStorageProfileRepository', () => {
  it('returns no profiles when storage is empty', async () => {
    const repository = new LocalStorageProfileRepository(new FakeStorage())
    expect(await repository.findAll()).toEqual([])
  })

  it('returns a saved profile', async () => {
    const repository = new LocalStorageProfileRepository(new FakeStorage())
    await repository.save(PROFILE)
    expect(await repository.findAll()).toEqual([PROFILE])
  })
})
