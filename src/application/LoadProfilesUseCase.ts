import type { GmProfile } from '../domain/GmProfile'
import type { ProfileRepository } from '../domain/ProfileRepository'
import { DEFAULT_PROFILES } from './defaultProfiles'

export class LoadProfilesUseCase {
  private readonly repository: ProfileRepository

  constructor(repository: ProfileRepository) {
    this.repository = repository
  }

  async execute(): Promise<GmProfile[]> {
    const profiles = await this.repository.findAll()
    if (profiles.length === 0) {
      for (const p of DEFAULT_PROFILES) {
        await this.repository.save(p)
      }
      return DEFAULT_PROFILES
    }
    return profiles
  }
}
