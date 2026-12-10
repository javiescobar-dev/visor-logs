import type { ProfileRepository } from '../domain/ProfileRepository'
import type { GmProfile } from '../domain/GmProfile'

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>
const STORAGE_KEY = 'visor-logs.profiles'

export class LocalStorageProfileRepository implements ProfileRepository {
  private readonly storage: KeyValueStorage

  constructor(storage: KeyValueStorage) {
    this.storage = storage
  }

  async findAll(): Promise<GmProfile[]> {
    const json = this.storage.getItem(STORAGE_KEY) // texto guardado, o null si nunca se guardó nada
    if (json === null) {
      return [] // nada guardado → lista vacía
    }
    const profiles: GmProfile[] = JSON.parse(json) // texto → array de perfiles
    return profiles
  }

  async save(profile: GmProfile): Promise<void> {
    const profiles = await this.findAll()
    profiles.push(profile)
    this.storage.setItem(STORAGE_KEY, JSON.stringify(profiles)) // array - texto - guardar
  }

  async delete(/*id: string*/): Promise<void> {}
}
