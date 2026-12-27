import { DEFAULT_THEME, THEMES, type Theme, type ThemeStore } from '../application/theme'

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>
const STORAGE_KEY = 'visor-logs.theme'

export class LocalStorageThemeStore implements ThemeStore {
  private readonly storage: KeyValueStorage

  constructor(storage: KeyValueStorage) {
    this.storage = storage
  }

  save(theme: Theme): void {
    this.storage.setItem(STORAGE_KEY, theme)
  }

  load(): Theme {
    const saved = this.storage.getItem(STORAGE_KEY)
    return THEMES.find((theme) => theme === saved) ?? DEFAULT_THEME
  }
}
