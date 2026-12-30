import { Search } from 'lucide-react'
import { controlClass } from './styles'
import { useDraft } from './useDraft'

// Tiempo sin escribir para empezar a buscar: corto, para ver resultados enseguida
const TYPING_PAUSE_MS = 300

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
}

export function SearchInput({ value, onChange }: SearchInputProps) {
  const [draft, changeDraft] = useDraft(value, onChange, TYPING_PAUSE_MS)

  return (
    <label
      className={`${controlClass} flex w-full items-center sm:w-auto sm:min-w-48 sm:flex-1 gap-2 text-slate-400 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-400`}
    >
      <Search size={16} className="shrink-0" />
      <input
        type="search"
        aria-label="Buscar"
        value={draft}
        onChange={(event) => changeDraft(event.target.value)}
        placeholder="Buscar comando, acción o GM…"
        className="min-w-0 flex-1 bg-transparent text-slate-200 outline-none placeholder:text-slate-500"
      />
    </label>
  )
}
