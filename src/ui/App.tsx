import { useMemo, useState, useEffect } from 'react'
import type { ChangeEvent } from 'react'
import type { ParseResult } from '../application/ParseLogFileUseCase'
import { applyProfileRules, loadProfiles, parseLogFile } from './composition'
import { EntryTable } from './EntryTable'
import type { GmProfile } from '../domain/GmProfile'

function App() {
  // estado
  const [result, setResult] = useState<ParseResult | null>(null)
  const [profiles, setProfiles] = useState<GmProfile[]>([])
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null)

  // valores calculados a partir del estado seleccionado
  const activeProfile = profiles.find((p) => p.id === selectedProfileId) ?? profiles[0]

  // cargar los perfiles una sola vez al aparecer
  useEffect(() => {
    loadProfiles.execute().then(setProfiles)
  }, [])

  // calculos cacheados
  const classified = useMemo(
    () => (result && activeProfile ? applyProfileRules.execute(result.entries, activeProfile) : []),
    [result, activeProfile],
  )

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    const text = await file.text()
    setResult(parseLogFile.execute(text))
  }

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200">
      {/* Izquierda: navegación */}
      <aside className="w-56 shrink-0 border-r border-slate-800 bg-slate-900 p-4">
        <h1 className="text-lg font-semibold text-violet-300">Visor de Logs GM</h1>
        <nav className="mt-6 flex flex-col gap-1 text-sm">
          <span className="rounded bg-slate-800 px-3 py-2">Auditoría de Logs</span>
          <span className="px-3 py-2 text-slate-500">Configuración de Perfiles</span>
        </nav>
      </aside>

      {/* Centro: barra superior + tabla */}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-4 border-b border-slate-800 p-4">
          <input type="file" accept=".log" onChange={handleFileChange} />
          <select
            className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-sm"
            value={activeProfile?.id ?? ''}
            onChange={(event) => setSelectedProfileId(event.target.value)}
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          {result && (
            <p>
              {result.entries.length} entradas, {result.errors.length} errores
            </p>
          )}
        </header>
        <div className="min-h-0 flex-1 p-4">
          <EntryTable entries={classified} />
        </div>
      </main>

      {/* Derecha: detalles (de momento, solo el título) */}
      <aside className="w-96 shrink-0 border-l border-slate-800 bg-slate-900 p-4">
        <h2 className="text-sm font-semibold text-slate-400">Detalles del Evento</h2>
      </aside>
    </div>
  )
}

export default App
