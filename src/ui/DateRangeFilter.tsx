import { controlClass } from './styles'
import { useDraft } from './useDraft'

export type RangePreset = '30' | '90' | 'all' | 'custom'

// Tiempo sin escribir para dar la fecha por terminada
const TYPING_PAUSE_MS = 600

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
    <div
      className={`flex flex-wrap items-center gap-2 sm:flex-none ${preset === 'custom' ? 'w-full sm:w-auto' : 'flex-1'}`}
    >
      <select
        aria-label="Rango de fechas"
        value={preset}
        onChange={(event) => onPresetChange(event.target.value as RangePreset)}
        className={`${controlClass} w-full sm:w-auto`}
      >
        <option value="30">Último mes</option>
        <option value="90">Últimos 90 días</option>
        <option value="all">Todo</option>
        <option value="custom">Personalizado…</option>
      </select>

      {/* Las fechas exactas solo se muestran en modo personalizado */}
      {preset === 'custom' && (
        <>
          <DateInput label="Desde" value={fromText} onChange={onFromChange} />
          <span className="hidden text-slate-400 sm:inline">–</span>
          <DateInput label="Hasta" value={toText} onChange={onToChange} />
        </>
      )}
    </div>
  )
}

interface DateInputProps {
  label: string
  value: string
  onChange: (value: string) => void
}

// Mientras se teclea el año, 0002, 0020 y 0202 también son fechas válidas: por eso se espera
function DateInput({ label, value, onChange }: DateInputProps) {
  const [draft, changeDraft] = useDraft(value, onChange, TYPING_PAUSE_MS)

  return (
    <input
      type="datetime-local"
      aria-label={label}
      title={`${label} (hora del log)`}
      value={draft}
      onChange={(event) => changeDraft(event.target.value)}
      className={`${controlClass} w-full sm:w-auto`}
    />
  )
}
