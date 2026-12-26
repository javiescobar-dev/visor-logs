import type { AccountActivity } from '../domain/gmActivity'
import type { GmSelection } from './gmSelection'
import { controlClass } from './styles'

interface GmFilterProps {
  activity: AccountActivity[]
  selected: GmSelection | null
  onChange: (selection: GmSelection | null) => void
}

export function GmFilter({ activity, selected, onChange }: GmFilterProps) {
  // La cuenta elegida puede no tener entradas con los demás filtros: se muestra igualmente
  const isMissing = selected !== null && !activity.some((gm) => gm.account === selected.account)

  function handleChange(value: string) {
    onChange(value === '' ? null : { account: Number(value), character: null })
  }

  return (
    <select
      aria-label="Game Master"
      value={selected?.account ?? ''}
      onChange={(event) => handleChange(event.target.value)}
      className={`${controlClass} min-w-0 flex-1 sm:max-w-64 sm:flex-none`}
    >
      <option value="">Todos los GMs</option>
      {isMissing && <option value={selected.account}>Cuenta {selected.account} (0)</option>}
      {activity.map((gm) => (
        <option key={gm.account} value={gm.account}>
          {gm.characters[0]?.name} · {gm.account} ({gm.total.toLocaleString('es-ES')})
        </option>
      ))}
    </select>
  )
}
