import { useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { ParseResult } from '../application/ParseLogFileUseCase'
import { applyProfileRules, parseLogFile } from './composition'
import { EntryTable } from './EntryTable'
import type { GmProfile } from '../domain/GmProfile'

// TODO: temporal, hasta tener el selector de perfiles
const TEMP_PROFILE: GmProfile = {
  id: 'temp',
  name: 'Temporal',
  noiseCommands: ['go creature', 'go gameobject'],
  commonCommands: ['ticket list', 'ticket complete', 'ticket response', 'ticket viewid'],
  sensitiveCommands: ['damage', 'add item', 'modify money', 'ban'],
}

function App() {
  const [result, setResult] = useState<ParseResult | null>(null)
  const classified = useMemo(
    () => (result ? applyProfileRules.execute(result.entries, TEMP_PROFILE) : []),
    [result],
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
