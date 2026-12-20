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
    <div className="flex items-center gap-3 text-sm">
      <select
        value={preset}
        onChange={(event) => onPresetChange(event.target.value as RangePreset)}
        className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-sm"
      >
        <option value="30">Último mes</option>
        <option value="90">Últimos 90 días</option>
        <option value="all">Todo</option>
        <option value="custom" disabled>
          Personalizado
        </option>
      </select>
      <input
        type="datetime-local"
        value={fromText}
        onChange={(event) => onFromChange(event.target.value)}
        className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-sm [color-scheme:dark]"
        title="Desde (hora del log)"
      />
      <span className="text-slate-500">–</span>
      <input
        type="datetime-local"
        value={toText}
        onChange={(event) => onToChange(event.target.value)}
        className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-sm [color-scheme:dark]"
        title="Hasta (hora del log)"
      />
    </div>
  )
}
