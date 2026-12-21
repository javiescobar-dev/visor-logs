import { controlClass } from './styles'

export type RangePreset = '30' | '90' | 'all' | 'custom'

interface DateRangeFilterProps {
  preset: RangePreset
  fromText: string
  toText: string
  onPresetChange: (preset: RangePreset) => void
  onFromChange: (value: string) => void
  onToChange: (value: string) => void
}

export function DateRangeFilter({
  preset,
  fromText,
  toText,
  onPresetChange,
  onFromChange,
  onToChange,
}: DateRangeFilterProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <select
        aria-label="Rango de fechas"
        value={preset}
        onChange={(event) => onPresetChange(event.target.value as RangePreset)}
        className={controlClass}
      >
        <option value="30">Último mes</option>
        <option value="90">Últimos 90 días</option>
        <option value="all">Todo</option>
        <option value="custom">Personalizado…</option>
      </select>

      {/* Las fechas exactas solo se muestran en modo personalizado */}
      {preset === 'custom' && (
        <>
          <input
            type="datetime-local"
            aria-label="Desde"
            value={fromText}
            onChange={(event) => onFromChange(event.target.value)}
            className={`${controlClass} [color-scheme:dark]`}
            title="Desde (hora del log)"
          />
          <span className="text-slate-400">–</span>
          <input
            type="datetime-local"
            aria-label="Hasta"
            value={toText}
            onChange={(event) => onToChange(event.target.value)}
            className={`${controlClass} [color-scheme:dark]`}
            title="Hasta (hora del log)"
          />
        </>
      )}
    </div>
  )
}
