import { useState } from 'react'
import { groupDays, type ActivityPeriod, type DailyActivity } from '../domain/dailyActivity'

const MAX_BARS = 120

interface ActivityChartProps {
  activity: DailyActivity[]
}

export function ActivityChart({ activity }: ActivityChartProps) {
  const [hovered, setHovered] = useState<ActivityPeriod | null>(null)

  const periods = groupDays(activity, MAX_BARS)
  const first = periods[0]
  const last = periods[periods.length - 1]
  if (first === undefined || last === undefined) return null

  const max = periods.reduce((highest, period) => Math.max(highest, period.total), 0)
  const range = formatPeriod(first.from, last.to)
  const title = first.from === first.to ? 'Actividad por día' : 'Actividad por tramos'

  return (
    <div className="mt-4">
      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
        <span>
          {hovered
            ? `${formatPeriod(hovered.from, hovered.to)} · ${hovered.total.toLocaleString('es-ES')} entradas · ${hovered.alerts.toLocaleString('es-ES')} alertas`
            : `${title} · ${range}`}
        </span>
        <span className="ml-auto flex items-center gap-1.5">
          <span className="size-2 rounded bg-slate-500" /> entradas
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded bg-rose-400" /> alertas
        </span>
      </div>

      <div
        role="img"
        aria-label={`${title}, ${range}. Máximo: ${max} entradas por barra.`}
        onMouseLeave={() => setHovered(null)}
        className="flex h-16 gap-0.5 overflow-hidden border-b border-slate-700"
      >
        {periods.map((period) => (
          <div
            key={period.from}
            onMouseEnter={() => setHovered(period)}
            className="flex min-w-0 flex-1 items-end justify-center hover:bg-slate-800"
          >
            <div
              className={`flex w-full max-w-6 flex-col justify-end overflow-hidden rounded-t bg-slate-500 ${period.total > 0 ? 'min-h-1' : ''}`}
              style={{ height: `${(period.total / max) * 100}%` }}
            >
              {period.alerts > 0 && (
                <div
                  className="min-h-1 bg-rose-400"
                  style={{ height: `${(period.alerts / period.total) * 100}%` }}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// '2025-01-31' -> '31 ene 2025'
function formatDay(day: string): string {
  return new Date(day).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

// Un solo día -> '31 ene 2025'; varios -> '31 ene 2025 - 4 feb 2025'
function formatPeriod(from: string, to: string): string {
  return from === to ? formatDay(from) : `${formatDay(from)} – ${formatDay(to)}`
}
