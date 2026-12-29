import { useState } from 'react'
import { THEMES, type Theme } from '../application/theme'
import { applyTheme } from './applyTheme'
import { themeStore } from './composition'

// Fondo y texto de cada tema, fijos: la muestra enseña su tema, no el que está activo
const THEME_OPTIONS: Record<Theme, { label: string; background: string; text: string }> = {
  midnight: { label: 'Medianoche', background: '#0f172b', text: '#cad5e2' },
  carbon: { label: 'Carbón', background: '#22272e', text: '#c9d1d9' },
  mocha: { label: 'Mocha', background: '#363650', text: '#cdd6f4' },
  light: { label: 'Claro', background: '#ffffff', text: '#344054' },
}

export function ThemePicker({ collapsed }: { collapsed: boolean }) {
  const [selected, setSelected] = useState(() => themeStore.load())

  function handleSelect(theme: Theme) {
    setSelected(theme)
    themeStore.save(theme)
    applyTheme(theme)
  }

  return (
    // key: al pasar de fila a columna se crea de nuevo y aparece con animate-fade-in
    <div key={String(collapsed)} className="mt-auto shrink-0 animate-fade-in px-2.5 pt-3">
      {!collapsed && (
        <p className="mb-2 whitespace-nowrap text-xs text-slate-400">
          Tema: <span className="text-slate-300">{THEME_OPTIONS[selected].label}</span>
        </p>
      )}
      <div
        role="group"
        aria-label="Tema"
        className={`flex gap-2 ${collapsed ? 'flex-col items-center' : ''}`}
      >
        {THEMES.map((theme) => {
          const { label, background, text } = THEME_OPTIONS[theme]
          return (
            <button
              key={theme}
              onClick={() => handleSelect(theme)}
              title={label}
              aria-label={label}
              aria-pressed={theme === selected}
              style={{ background, color: text }}
              className={`flex h-6 items-center justify-center rounded border border-slate-600 text-xs font-semibold ${collapsed ? 'w-8' : 'flex-1'} ${theme === selected ? 'ring-2 ring-accent-400' : ''}`}
            >
              Aa
            </button>
          )
        })}
      </div>
    </div>
  )
}
