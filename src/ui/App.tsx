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
    <main className="min-h-screen bg-slate-900 text-slate-200 p-8">
      <h1 className="text-2xl font-semibold text-violet-300">Visor de Logs GM</h1>
      <input type="file" accept=".log" onChange={handleFileChange} />
      <select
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
        <>
          <p>
            {result.entries.length} entradas, {result.errors.length} errores
          </p>
          <EntryTable entries={classified} />
        </>
      )}
    </main>
  )
}

export default App
