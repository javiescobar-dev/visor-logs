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

  it('replaces a profile saved again with the same id', async () => {
    const repository = new LocalStorageProfileRepository(new FakeStorage())
    const renamed: GmProfile = { ...PROFILE, name: 'Soporte y Tickets' }
    await repository.save(PROFILE)
    await repository.save(renamed)
    expect(await repository.findAll()).toEqual([renamed])
  })

  it('keeps the position of an edited profile', async () => {
    const repository = new LocalStorageProfileRepository(new FakeStorage())
    const events: GmProfile = { ...PROFILE, id: 'events', name: 'Eventos' }
    const renamed: GmProfile = { ...PROFILE, name: 'Soporte y Tickets' }
    await repository.save(PROFILE)
    await repository.save(events)
    await repository.save(renamed)
    expect(await repository.findAll()).toEqual([renamed, events])
  })

  it('deletes only the profile with the given id', async () => {
    const repository = new LocalStorageProfileRepository(new FakeStorage())
    const events: GmProfile = { ...PROFILE, id: 'events', name: 'Eventos' }
    await repository.save(PROFILE)
    await repository.save(events)
    await repository.delete(PROFILE.id)
    expect(await repository.findAll()).toEqual([events])
  })

  it('keeps profiles across repository instances sharing the same storage', async () => {
    const storage = new FakeStorage()
    await new LocalStorageProfileRepository(storage).save(PROFILE)
    const reloaded = new LocalStorageProfileRepository(storage)
    expect(await reloaded.findAll()).toEqual([PROFILE])
  })
})
