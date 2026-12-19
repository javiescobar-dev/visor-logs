import { useMemo, useState, useEffect } from 'react'
import type { ChangeEvent } from 'react'
import type { ParseResult } from '../application/ParseLogFileUseCase'
import { applyProfileRules, loadProfiles, parseLogFiles } from './composition'
import { EntryTable } from './EntryTable'
import type { Classification, GmProfile } from '../domain/GmProfile'
import { Sidebar } from './Sidebar'
import type { LogEntry } from '../domain/LogEntry'
import { EntryDetails } from './EntryDetails'
import { summarizeAudit } from '../domain/AuditSummary'
import { filterEntries } from '../application/filterEntries'
import { SummaryBar } from './SummaryBar'
import { ParseErrorsList } from './ParseErrorsList'
import { parseFromInput, parseToInput, toDateInputValue } from './parseDateInput'
import { Upload } from 'lucide-react'
import { rangeStart } from '../application/rangeStart'

type DetailsPanel =
  | { kind: 'none' } // nada seleccionado
  | { kind: 'entry'; entry: LogEntry } // detalles de una fila
  | { kind: 'errors' } // lista de errores de parseo

type RangePreset = '30' | '90' | 'all' | 'custom'

function App() {
  // estado
  const [result, setResult] = useState<ParseResult | null>(null)
  const [profiles, setProfiles] = useState<GmProfile[]>([])
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null)
  const [panel, setPanel] = useState<DetailsPanel>({ kind: 'none' })
  const [classificationFilter, setClassificationFilter] = useState<Classification | null>(null)
  const [searchText, setSearchText] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [fromText, setFromText] = useState('')
  const [toText, setToText] = useState('')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loadMessage, setLoadMessage] = useState<string | null>(null)
  const [rangePreset, setRangePreset] = useState<RangePreset>('30')

  // valores calculados a partir del estado seleccionado
  const activeProfile = profiles.find((p) => p.id === selectedProfileId) ?? profiles[0]
  const selectedEntry = panel.kind === 'entry' ? panel.entry : null

  // cargar los perfiles una sola vez al aparecer
  useEffect(() => {
    loadProfiles.execute().then(setProfiles)
  }, [])

  // calculos cacheados
  const classified = useMemo(
    () => (result && activeProfile ? applyProfileRules.execute(result.entries, activeProfile) : []),
    [result, activeProfile],
  )
  const scopedEntries = useMemo(
    () =>
      filterEntries(classified, {
        classification: null,
        text: searchText,
        from: parseFromInput(fromText),
        to: parseToInput(toText),
      }),
    [classified, searchText, fromText, toText],
  )
  const summary = useMemo(() => summarizeAudit(scopedEntries), [scopedEntries])
  const visibleEntries = useMemo(
    () =>
      filterEntries(scopedEntries, {
        classification: classificationFilter,
        text: '',
        from: null,
        to: null,
      }),
    [scopedEntries, classificationFilter],
  )

  async function loadFiles(files: File[]) {
    const logFiles = files.filter((file) => file.name.toLowerCase().endsWith('.log'))
    if (logFiles.length === 0) {
      setLoadError('Ninguno de los ficheros tiene extensión .log')
      setLoadMessage(null)
      return
    }
    const ignoredCount = files.length - logFiles.length
    try {
      const contents = await Promise.all(
        logFiles.map(async (file) => ({ name: file.name, content: await file.text() })),
      )
      const parsed = parseLogFiles.execute(contents)
      setResult(parsed)
      applyRangePreset(rangePreset === 'custom' ? '30' : rangePreset, parsed.entries)
      setPanel({ kind: 'none' })
      setLoadError(null)
      setLoadMessage(
        ignoredCount > 0 ? `Se han ignorado ${ignoredCount} ficheros sin extensión .log` : null,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setLoadError(`No se pudieron cargar los ficheros: ${message}`)
      setLoadMessage(null)
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    void loadFiles(Array.from(event.target.files ?? []))
    event.target.value = '' // una vez cargado, vaciamos el imput por si selecciona el mismo de nuevo
  }

  function toggleClassificationFilter(classification: Classification) {
    setClassificationFilter((current) => (current === classification ? null : classification))
  }

  function applyRangePreset(preset: RangePreset, entries: LogEntry[]) {
    setRangePreset(preset)
    setToText('')
    if (preset === 'all' || preset === 'custom') {
      setFromText('')
      return
    }
    const start = rangeStart(entries, Number(preset))
    setFromText(start ? toDateInputValue(start) : '')
  }

  return (
    <div
      className="relative flex h-screen bg-slate-950 text-slate-200"
      onDragEnter={() => setIsDragging(true)}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        setIsDragging(false)
        void loadFiles(Array.from(event.dataTransfer.files))
      }}
    >
      {/* Izquierda: navegación */}
      <Sidebar />

      {/* Centro: barra superior + tabla */}
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-4 border-b border-slate-800 p-4">
          <label className="flex cursor-pointer items-center gap-2 rounded bg-violet-500/20 px-3 py-1 text-sm text-violet-200 hover:bg-violet-500/30">
            <Upload size={16} />
            Cargar logs
            <input
              type="file"
              accept=".log"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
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
          <input
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Buscar comando, acción o GM…"
            className="w-64 rounded border border-slate-700 bg-slate-800 px-2 py-1 text-sm placeholder:text-slate-500"
          />
          <input
            type="datetime-local"
            value={fromText}
            onChange={(event) => {
              setFromText(event.target.value)
              setRangePreset('custom')
            }}
            className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-sm [color-scheme:dark]"
            title="Desde (hora del log)"
          />
          <input
            type="datetime-local"
            value={toText}
            onChange={(event) => {
              setToText(event.target.value)
              setRangePreset('custom')
            }}
            className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-sm [color-scheme:dark]"
            title="Hasta (hora del log)"
          />
          <select
            value={rangePreset}
            onChange={(event) =>
              applyRangePreset(event.target.value as RangePreset, result?.entries ?? [])
            }
            className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-sm"
          >
            <option value="30">Último mes</option>
            <option value="90">Últimos 90 días</option>
            <option value="all">Todo</option>
            <option value="custom" disabled>
              Personalizado
            </option>
          </select>
          {result && (
            <SummaryBar
              summary={summary}
              errorCount={result.errors.length}
              activeFilter={classificationFilter}
              onToggleFilter={toggleClassificationFilter}
              onShowErrors={() => setPanel({ kind: 'errors' })}
            />
          )}
        </header>
        {loadError && (
          <div className="flex items-center justify-between border-b border-rose-900/50 bg-rose-950/40 px-4 py-2 text-sm text-rose-200">
            <span>{loadError}</span>
            <button
              onClick={() => setLoadError(null)}
              className="text-rose-300 hover:text-rose-100"
            >
              ✕
            </button>
          </div>
        )}
        {loadMessage && (
          <div className="flex items-center justify-between border-b border-amber-900/50 bg-amber-950/40 px-4 py-2 text-sm text-amber-200">
            <span>{loadMessage}</span>
            <button
              onClick={() => setLoadMessage(null)}
              className="text-amber-300 hover:text-amber-100"
            >
              ✕
            </button>
          </div>
        )}
        <div className="min-h-0 flex-1 p-4">
          {!result ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-slate-700 text-slate-500">
              <Upload size={32} />
              <p>Arrastra aquí tus ficheros .log o pulsa «Cargar logs»</p>
              <p className="text-xs text-slate-600">
                Todo se procesa en tu navegador: los logs no salen de tu equipo.
              </p>
            </div>
          ) : visibleEntries.length === 0 ? (
            <p className="mt-8 text-center text-sm text-slate-500">
              Ninguna entrada coincide con los filtros actuales.
            </p>
          ) : (
            <EntryTable
              entries={visibleEntries}
              selectedEntry={selectedEntry}
              onSelect={(entry) => setPanel({ kind: 'entry', entry })}
            />
          )}
        </div>
      </main>

      {/* Derecha: detalles */}
      <aside className="w-96 shrink-0 border-l border-slate-800 bg-slate-900 p-4">
        <h2 className="text-sm font-semibold text-slate-400">Detalles del Evento</h2>
        {panel.kind === 'none' && (
          <p className="mt-4 text-sm text-slate-500">Selecciona una fila para ver sus detalles.</p>
        )}
        {panel.kind === 'entry' && <EntryDetails entry={panel.entry} />}
        {panel.kind === 'errors' && <ParseErrorsList errors={result?.errors ?? []} />}
      </aside>
      {isDragging && (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center border-4 border-dashed border-sky-300/60 bg-slate-900/80 text-lg text-sky-200"
          onDragLeave={() => setIsDragging(false)}
        >
          Suelta aquí los ficheros .log
        </div>
      )}
    </div>
  )
}

export default App
