import { useState } from 'react'
import type { ChangeEvent } from 'react'
import type { ParseResult } from '../application/ParseLogFileUseCase'
import { parseLogFile } from './composition'
import { EntryTable } from './EntryTable'

function App() {
  const [result, setResult] = useState<ParseResult | null>(null)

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
          <EntryTable entries={result.entries} />
        </>
      )}
    </main>
  )
}

export default App
