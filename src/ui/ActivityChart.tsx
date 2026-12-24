import { useState } from 'react'
import type { DailyActivity } from '../domain/dailyActivity'

interface ActivityChartProps {
  activity: DailyActivity[]
}

export function ActivityChart({ activity }: ActivityChartProps) {
  const [hovered, setHovered] = useState<DailyActivity | null>(null)

  const first = activity[0]
  const last = activity[activity.length - 1]
  if (first === undefined || last === undefined) return null

  const max = activity.reduce((highest, day) => Math.max(highest, day.total), 0)
  const range = `${formatDay(first.day)} – ${formatDay(last.day)}`

  return (
    <div className="mt-4">
      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
        <span>
          {hovered
            ? `${formatDay(hovered.day)} · ${hovered.total.toLocaleString('es-ES')} entradas · ${hovered.alerts.toLocaleString('es-ES')} alertas`
            : `Actividad por día · ${range}`}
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
        aria-label={`Actividad por día, ${range}. Máximo: ${max} entradas en un día.`}
        onMouseLeave={() => setHovered(null)}
        className="flex h-16 gap-0.5 overflow-hidden border-b border-slate-700"
      >
        {activity.map((day) => (
          <div
            key={day.day}
            onMouseEnter={() => setHovered(day)}
            className="flex min-w-0 flex-1 items-end justify-center hover:bg-slate-800"
          >
            <div
              className={`flex w-full max-w-6 flex-col justify-end overflow-hidden rounded-t bg-slate-500 ${day.total > 0 ? 'min-h-1' : ''}`}
              style={{ height: `${(day.total / max) * 100}%` }}
            >
              {day.alerts > 0 && (
                <div
                  className="min-h-1 bg-rose-400"
                  style={{ height: `${(day.alerts / day.total) * 100}%` }}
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
