export const THEMES = ['midnight', 'carbon', 'mocha', 'light'] as const
export type Theme = (typeof THEMES)[number] // 'midnight' | 'carbon' | 'mocha' | 'light'

export const DEFAULT_THEME: Theme = 'midnight'

export interface ThemeStore {
  load(): Theme
  save(theme: Theme): void
}
