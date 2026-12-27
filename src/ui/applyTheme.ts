import type { Theme } from '../application/theme'

// Activa un tema: themes.css lee este atributo de <html>
export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
}
