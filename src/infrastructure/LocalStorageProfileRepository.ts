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
      return []
    }
    const profiles: GmProfile[] = JSON.parse(json)
    return profiles
  }

  async save(profile: GmProfile): Promise<void> {
    const profiles = await this.findAll()

    // Busca la posicion del perfil usando su id
    const existingIndex = profiles.findIndex((p) => p.id === profile.id)
    if (existingIndex !== -1) {
      // Si ya existe, lo sobrescribe en esa misma posición
      profiles[existingIndex] = profile
    } else {
      // Si no existe, lo añade al final
      profiles.push(profile)
    }

    this.writeAll(profiles)
  }

  async delete(id: string): Promise<void> {
    const profiles = await this.findAll()
    const updatedProfiles = profiles.filter((p) => p.id !== id)
    this.writeAll(updatedProfiles)
  }

  private writeAll(profiles: GmProfile[]): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(profiles))
  }
}
