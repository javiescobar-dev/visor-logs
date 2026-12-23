import type { GmActivity } from '../domain/gmActivity'

interface GmListProps {
  activity: GmActivity[]
  selected: string | null
  onChange: (gm: string | null) => void
}

export function GmList({ activity, selected, onChange }: GmListProps) {
  return (
    <section className="mt-5 flex min-h-0 flex-1 flex-col">
      <h2 className="shrink-0 px-2.5 pb-1.5 text-xs text-slate-400">Game Masters</h2>
      <ul className="min-h-0 flex-1 overflow-auto text-sm">
        {activity.map((gm) => {
          const isSelected = gm.name === selected
          return (
            <li key={gm.name}>
              <button
                onClick={() => onChange(isSelected ? null : gm.name)}
                aria-pressed={isSelected}
                className={`flex h-8 w-full items-center gap-2 rounded px-2.5 focus-visible:-outline-offset-2 ${
                  isSelected
                    ? 'bg-slate-800 text-accent-200'
                    : 'text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <span className="min-w-0 flex-1 truncate text-left">{gm.name}</span>
                <span className="text-xs text-slate-400">{gm.total.toLocaleString('es-ES')}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
