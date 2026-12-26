import type { AccountActivity, CharacterActivity } from '../domain/gmActivity'
import type { GmSelection } from './gmSelection'

const MAX_CHARACTERS = 10

// Sin rosa ni ámbar: esos colores ya significan "alerta" e "inusual"
const AVATAR_STYLES = [
  'bg-violet-400/20 text-violet-200',
  'bg-cyan-400/20 text-cyan-200',
  'bg-emerald-400/20 text-emerald-200',
  'bg-blue-400/20 text-blue-200',
  'bg-fuchsia-400/20 text-fuchsia-200',
]

interface GmListProps {
  activity: AccountActivity[]
  selected: GmSelection | null
  collapsed: boolean
  onChange: (selection: GmSelection | null) => void
}

export function GmList({ activity, selected, collapsed, onChange }: GmListProps) {
  return (
    <section className="mt-5 flex min-h-0 flex-1 flex-col">
      {!collapsed && (
        <h2 className="shrink-0 whitespace-nowrap px-2.5 pb-2 text-xs uppercase tracking-wider text-slate-400">
          GMs en el rango
        </h2>
      )}
      <ul className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden text-sm">
        {activity.map((gm) => (
          <AccountItem
            key={gm.account}
            gm={gm}
            selected={selected?.account === gm.account ? selected : null}
            collapsed={collapsed}
            onChange={onChange}
          />
        ))}
      </ul>
    </section>
  )
}

interface AccountItemProps {
  gm: AccountActivity
  selected: GmSelection | null // null si la cuenta elegida es otra
  collapsed: boolean
  onChange: (selection: GmSelection | null) => void
}

// Una cuenta y, si está elegida, sus personajes
function AccountItem({ gm, selected, collapsed, onChange }: AccountItemProps) {
  const { account, characters } = gm
  const mainName = characters[0]?.name ?? ''
  const isWholeAccount = selected !== null && selected.character === null

  // Los más usados, y también el elegido aunque quede más abajo
  const visible = characters.filter(
    (character, index) => index < MAX_CHARACTERS || character.name === selected?.character,
  )
  const hiddenCount = characters.length - visible.length

  return (
    <li>
      <button
        onClick={() => onChange(isWholeAccount ? null : { account, character: null })}
        aria-pressed={selected !== null}
        title={`${mainName} · cuenta ${account}`}
        className={`flex min-h-11 w-full items-center gap-2.5 rounded px-1.5 py-1.5 text-left focus-visible:-outline-offset-2 ${
          selected ? 'bg-slate-800' : 'hover:bg-slate-800/60'
        }`}
      >
        <span
          className={`flex size-7 shrink-0 items-center justify-center rounded text-xs font-semibold ${AVATAR_STYLES[account % AVATAR_STYLES.length]}`}
        >
          {mainName.charAt(0).toUpperCase()}
        </span>
        {!collapsed && (
          <span className="min-w-0 flex-1">
            <span className="flex items-baseline gap-2">
              <span className="min-w-0 flex-1 truncate text-slate-200">{mainName}</span>
              <span className="text-xs text-slate-400">{gm.total.toLocaleString('es-ES')}</span>
            </span>
            <span className="flex items-baseline gap-2 text-xs">
              <span className="min-w-0 flex-1 truncate text-slate-400">
                {account} · {characters.length.toLocaleString('es-ES')} pers.
              </span>
              {gm.alerts > 0 && (
                <span className="shrink-0 text-rose-300">
                  {gm.alerts.toLocaleString('es-ES')} {gm.alerts === 1 ? 'alerta' : 'alertas'}
                </span>
              )}
            </span>
          </span>
        )}
      </button>

      {selected && !collapsed && characters.length > 1 && (
        <ul className="my-1 ml-5 border-l border-slate-700 pl-2">
          {visible.map((character) => (
            <CharacterItem
              key={character.name}
              character={character}
              isSelected={selected.character === character.name}
              onToggle={(isSelected) =>
                onChange({ account, character: isSelected ? null : character.name })
              }
            />
          ))}
          {hiddenCount > 0 && (
            <li className="px-2 py-1 text-xs text-slate-400">
              y {hiddenCount.toLocaleString('es-ES')} más
            </li>
          )}
        </ul>
      )}
    </li>
  )
}

interface CharacterItemProps {
  character: CharacterActivity
  isSelected: boolean
  onToggle: (isSelected: boolean) => void
}

function CharacterItem({ character, isSelected, onToggle }: CharacterItemProps) {
  return (
    <li>
      <button
        onClick={() => onToggle(isSelected)}
        aria-pressed={isSelected}
        className={`flex h-7 w-full items-center gap-2 rounded px-2 text-xs focus-visible:-outline-offset-2 ${
          isSelected ? 'bg-slate-800 text-accent-200' : 'text-slate-300 hover:bg-slate-800/60'
        }`}
      >
        <span className="min-w-0 flex-1 truncate text-left">{character.name}</span>
        <span className={character.alerts > 0 ? 'text-rose-300' : 'text-slate-400'}>
          {character.total.toLocaleString('es-ES')}
        </span>
      </button>
    </li>
  )
}
