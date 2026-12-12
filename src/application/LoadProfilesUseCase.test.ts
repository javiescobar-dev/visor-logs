import { describe, it, expect } from 'vitest'
import type { GmProfile } from '../domain/GmProfile'
import type { ProfileRepository } from '../domain/ProfileRepository'
import { LoadProfilesUseCase } from './LoadProfilesUseCase'
import { DEFAULT_PROFILES } from './defaultProfiles'

// Repositorio en memoria: implementa la interfaz del dominio sin localStorage
class InMemoryProfileRepository implements ProfileRepository {
  profiles: GmProfile[] = []

  async findAll(): Promise<GmProfile[]> {
    return [...this.profiles]
  }

  async save(profile: GmProfile): Promise<void> {
    this.profiles = [...this.profiles.filter((p) => p.id !== profile.id), profile]
  }

  async delete(id: string): Promise<void> {
    this.profiles = this.profiles.filter((p) => p.id !== id)
  }
}

describe('LoadProfilesUseCase', () => {
  it('returns the default profiles when the repository is empty', async () => {
    const repository = new InMemoryProfileRepository()
    const useCase = new LoadProfilesUseCase(repository)
    expect(await useCase.execute()).toEqual(DEFAULT_PROFILES)
  })

  it('saves the default profiles when the repository is empty', async () => {
    const repository = new InMemoryProfileRepository()
    await new LoadProfilesUseCase(repository).execute()
    expect(repository.profiles).toEqual(DEFAULT_PROFILES)
  })

  it('returns existing profiles without seeding the defaults', async () => {
    const custom: GmProfile = {
      id: 'custom',
      name: 'Mi perfil',
      noiseCommands: [],
      commonCommands: ['ticket'],
      sensitiveCommands: [],
    }
    const repository = new InMemoryProfileRepository()
    repository.profiles = [custom]

    const result = await new LoadProfilesUseCase(repository).execute()

    expect(result).toEqual([custom])
    expect(repository.profiles).toEqual([custom])
  })
})
