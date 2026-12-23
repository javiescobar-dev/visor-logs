import type { GmActivity } from '../domain/gmActivity'
import { controlClass } from './styles'

interface GmFilterProps {
  activity: GmActivity[]
  selected: string | null
  onChange: (gm: string | null) => void
}

export function GmFilter({ activity, selected, onChange }: GmFilterProps) {
  // El GM elegido puede no tener entradas con los demás filtros: se muestra igualmente
  const isMissing = selected !== null && !activity.some((gm) => gm.name === selected)

  return (
    <select
      aria-label="Game Master"
      value={selected ?? ''}
      onChange={(event) => onChange(event.target.value || null)}
      className={controlClass}
    >
      <option value="">Todos los GMs</option>
      {isMissing && <option value={selected}>{selected} (0)</option>}
      {activity.map((gm) => (
        <option key={gm.name} value={gm.name}>
          {gm.name} ({gm.total.toLocaleString('es-ES')})
        </option>
      ))}
    </select>
  )
}
