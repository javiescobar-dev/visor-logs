import type { GmProfile } from './GmProfile'

export interface ProfileRepository {
  findAll(): Promise<GmProfile[]>
  save(profile: GmProfile): Promise<void>
  delete(id: string): Promise<void>
}
