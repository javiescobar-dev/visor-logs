import { useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { ParseResult } from '../application/ParseLogFileUseCase'
import { applyProfileRules, parseLogFiles } from './composition'
import { EntryTable } from './EntryTable'
import type { Classification } from '../domain/GmProfile'
import { Sidebar } from './Sidebar'
import type { LogEntry } from '../domain/LogEntry'
import { EntryDetails } from './EntryDetails'
import { summarizeAudit } from '../domain/AuditSummary'
import { filterEntries } from '../application/filterEntries'
import { SummaryPanel } from './SummaryPanel'
import { ParseErrorsList } from './ParseErrorsList'
import { parseFromInput, parseToInput, toDateInputValue } from './parseDateInput'
import { Menu, MousePointerClick, Upload, X } from 'lucide-react'
import { rangeStart } from '../application/rangeStart'
import { Notice, type NoticeData } from './Notice'
import { DateRangeFilter, type RangePreset } from './DateRangeFilter'
import { SearchInput } from './SearchInput'
import { controlClass } from './styles'
import { countByAccount } from '../domain/gmActivity'
import { LoadingOverlay } from './LoadingOverlay'
import { GmFilter } from './GmFilter'
import type { GmSelection } from './gmSelection'
import { countByDay } from '../domain/dailyActivity'
import { gmContext } from '../domain/gmContext'
import { DEFAULT_PROFILES } from '../application/defaultProfiles'
import { SECTION_TITLES, type Section } from './section'
import { findTicketReplies } from '../domain/ticketReplies'
import { TicketsView } from './TicketsView'
import { filterReplies } from '../application/filterReplies'

type DetailsPanel =
  | { kind: 'none' } // nada seleccionado
  | { kind: 'entry'; entry: LogEntry } // detalles de una fila
  | { kind: 'errors' } // lista de errores de parseo

const PANEL_TITLES: Record<DetailsPanel['kind'], string> = {
  none: 'Detalles del evento',
  entry: 'Detalles del evento',
  errors: 'Líneas con errores',
}
const CONTEXT_RADIUS = 2
const PAINT_DELAY_MS = 50

function App() {
  // estado
  const [result, setResult] = useState<ParseResult | null>(null)
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null)
  const [panel, setPanel] = useState<DetailsPanel>({ kind: 'none' })
  const [classificationFilter, setClassificationFilter] = useState<Classification[]>([])
  const [searchText, setSearchText] = useState('')
  const [searchInputKey, setSearchInputKey] = useState(0) // al cambiar, el buscador se crea de nuevo, vacío
  const [loadingFiles, setLoadingFiles] = useState(0) // cuántos ficheros se están leyendo; 0 = ninguno
  const [isDragging, setIsDragging] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [fromText, setFromText] = useState('')
  const [toText, setToText] = useState('')
  const [notice, setNotice] = useState<NoticeData | null>(null)
  const [rangePreset, setRangePreset] = useState<RangePreset>('30')
  const [gmFilter, setGmFilter] = useState<GmSelection | null>(null)
  const [section, setSection] = useState<Section>('audit')

  // valores calculados a partir del estado seleccionado
  const activeProfile =
    DEFAULT_PROFILES.find((p) => p.id === selectedProfileId) ?? DEFAULT_PROFILES[0]
  const selectedEntry = panel.kind === 'entry' ? panel.entry : null

  // calculos cacheados
  const classified = useMemo(
    () => (result && activeProfile ? applyProfileRules.execute(result.entries, activeProfile) : []),
    [result, activeProfile],
  )
  const baseEntries = useMemo(
    () =>
      filterEntries(classified, {
        classifications: [],
        text: searchText,
        account: null,
        character: null,
        from: parseFromInput(fromText),
        to: parseToInput(toText),
      }),
    [classified, searchText, fromText, toText],
  )
  const gmActivity = useMemo(() => countByAccount(baseEntries), [baseEntries])
  const scopedEntries = useMemo(
    () =>
      filterEntries(baseEntries, {
        classifications: [],
        text: '',
        account: gmFilter?.account ?? null,
        character: gmFilter?.character ?? null,
        from: null,
        to: null,
      }),
    [baseEntries, gmFilter],
  )
  const summary = useMemo(() => summarizeAudit(scopedEntries), [scopedEntries])
  // La clasificación de la fila seleccionada se deriva (no se guarda): si cambia el perfil, se actualiza sola
  const selectedClassification = useMemo(
    () => classified.find((c) => c.entry === selectedEntry)?.classification ?? null,
    [classified, selectedEntry],
  )
  const visibleEntries = useMemo(
    () =>
      filterEntries(scopedEntries, {
        classifications: classificationFilter,
        text: '',
        account: null,
        character: null,
        from: null,
        to: null,
      }),
    [scopedEntries, classificationFilter],
  )
  const dailyActivity = useMemo(() => countByDay(scopedEntries), [scopedEntries])
  const isSelectedHidden = useMemo(
    () => selectedEntry !== null && !visibleEntries.some((c) => c.entry === selectedEntry),
    [visibleEntries, selectedEntry],
  )
  const context = useMemo(
    () => (result && selectedEntry ? gmContext(result.entries, selectedEntry, CONTEXT_RADIUS) : []),
    [result, selectedEntry],
  )
  const allReplies = useMemo(() => (result ? findTicketReplies(result.entries) : []), [result])
  const replies = useMemo(
    () =>
      filterReplies(allReplies, {
        text: searchText,
        account: gmFilter?.account ?? null,
        character: gmFilter?.character ?? null,
        from: parseFromInput(fromText),
        to: parseToInput(toText),
      }),
    [allReplies, searchText, gmFilter, fromText, toText],
  )

  async function loadFiles(files: File[]) {
    if (loadingFiles > 0) return // ya hay una carga en marcha
    const logFiles = files.filter((file) => file.name.toLowerCase().endsWith('.log'))
    if (logFiles.length === 0) {
      setNotice({ kind: 'error', text: 'Ninguno de los ficheros tiene extensión .log' })
      return
    }
    const ignoredCount = files.length - logFiles.length
    setLoadingFiles(logFiles.length)
    try {
      const contents = await Promise.all(
        logFiles.map(async (file) => ({ name: file.name, content: await file.text() })),
      )
      // Leer las líneas bloquea la página: antes damos tiempo a que se pinte el aviso de carga
      await new Promise((resolve) => setTimeout(resolve, PAINT_DELAY_MS))
      const parsed = parseLogFiles.execute(contents)
      setResult(parsed)
      setGmFilter(null)
      applyRangePreset(rangePreset === 'custom' ? '30' : rangePreset, parsed.entries)
      setPanel({ kind: 'none' })
      setNotice(
        ignoredCount > 0
          ? { kind: 'warning', text: `Se han ignorado ${ignoredCount} ficheros sin extensión .log` }
          : null,
      )
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setNotice({ kind: 'error', text: `No se pudieron cargar los ficheros: ${message}` })
    } finally {
      setLoadingFiles(0)
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    void loadFiles(Array.from(event.target.files ?? []))
    event.target.value = '' // una vez cargado, vaciamos el imput por si selecciona el mismo de nuevo
  }

  function toggleClassificationFilter(classification: Classification) {
    setClassificationFilter(
      (current) =>
        current.includes(classification)
          ? current.filter((c) => c !== classification) // estaba: se quita
          : [...current, classification], // no estaba: se añade
    )
  }

  function clearFilters() {
    setClassificationFilter([])
    setGmFilter(null)
    setSearchText('')
    setSearchInputKey((key) => key + 1)
    applyRangePreset('all', []) // 'all' no mira las entradas
  }

  function applyRangePreset(preset: RangePreset, entries: LogEntry[]) {
    setRangePreset(preset)
    // Al pasar a personalizado se conservan las fechas actuales como punto de partida
    if (preset === 'custom') return
    setToText('')
    if (preset === 'all') {
      setFromText('')
      return
    }
    const start = rangeStart(entries, Number(preset))
    setFromText(start ? toDateInputValue(start) : '')
  }

  return (
    <div
      className="relative flex h-dvh bg-slate-950 text-slate-200"
      onDragEnter={() => setIsDragging(true)}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        setIsDragging(false)
        void loadFiles(Array.from(event.dataTransfer.files))
      }}
    >
      {/* Izquierda: navegación */}
      <Sidebar
        open={isMenuOpen}
        onClose={() => setIsMenuOpen(false)}
        gmActivity={gmActivity}
        selectedGm={gmFilter}
        section={section}
        onGmChange={setGmFilter}
        onSectionChange={(next) => {
          setSection(next)
          setIsMenuOpen(false)
        }}
      />
      {/* Fondo oscurecido: tocar fuera del menú lo cierra */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-10 animate-fade-in bg-slate-950/70 lg:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      {/* Centro: barra superior + tabla */}
      <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="flex flex-col gap-3 border-b border-slate-800 px-4 py-4 sm:px-6">
          {/* Fila 1: qué estoy mirando (título + perfil) y la acción principal */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <button
              onClick={() => setIsMenuOpen(true)}
              aria-label="Abrir menú"
              className="-ml-2 flex size-9 items-center justify-center rounded text-slate-400 hover:bg-slate-800 hover:text-slate-200 lg:hidden"
            >
              <Menu size={20} />
            </button>
            <h2 className="text-xl font-semibold text-slate-100">{SECTION_TITLES[section]}</h2>
            {section === 'audit' && (
              <label className="order-last flex w-full items-center gap-2 text-sm text-slate-400 sm:order-none sm:w-auto">
                Perfil
                <select
                  className={`${controlClass} min-w-0 flex-1`}
                  value={activeProfile?.id ?? ''}
                  onChange={(event) => setSelectedProfileId(event.target.value)}
                >
                  {DEFAULT_PROFILES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="ml-auto flex h-9 cursor-pointer items-center gap-2 rounded border border-accent-400/30 bg-accent-400/15 px-3.5 text-sm font-medium text-accent-200 hover:bg-accent-400/25 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent-400">
              <Upload size={16} />
              Cargar logs
              <input
                type="file"
                accept=".log"
                multiple
                disabled={loadingFiles > 0}
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {/* Fila 2: filtros */}
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput key={searchInputKey} value={searchText} onChange={setSearchText} />
            <GmFilter activity={gmActivity} selected={gmFilter} onChange={setGmFilter} />
            <DateRangeFilter
              preset={rangePreset}
              fromText={fromText}
              toText={toText}
              onPresetChange={(preset) => applyRangePreset(preset, result?.entries ?? [])}
              onFromChange={(value) => {
                setFromText(value)
                setRangePreset('custom')
              }}
              onToChange={(value) => {
                setToText(value)
                setRangePreset('custom')
              }}
            />
          </div>
        </header>
        {notice && <Notice notice={notice} onClose={() => setNotice(null)} />}
        {result && section === 'audit' && (
          <SummaryPanel
            summary={summary}
            errorCount={result.errors.length}
            activeFilter={classificationFilter}
            activity={dailyActivity}
            onToggleFilter={toggleClassificationFilter}
            onClearFilter={() => setClassificationFilter([])}
            onShowErrors={() => setPanel({ kind: 'errors' })}
          />
        )}
        <div className="min-h-64 flex-1 p-4">
          {!result ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 rounded border-2 border-dashed border-slate-700 text-slate-500">
              <Upload size={32} />
              <p>Arrastra aquí tus ficheros .log o pulsa «Cargar logs»</p>
              <p className="text-xs text-slate-600">
                Todo se procesa en tu navegador: los logs no salen de tu equipo.
              </p>
            </div>
          ) : section === 'tickets' ? (
            <TicketsView replies={replies} />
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

      {/* Derecha: columna fija en pantallas anchas (wide, en index.css); en el resto se abre por encima de la tabla */}
      {section === 'audit' && (
        <aside
          className={`${panel.kind === 'none' ? 'hidden' : 'flex'} fixed inset-y-0 right-0 z-10 w-full shrink-0 flex-col border-l border-slate-800 bg-slate-900 shadow-2xl sm:w-96 wide:static wide:flex wide:shadow-none`}
        >
          <div className="flex shrink-0 items-center border-b border-slate-800 p-4">
            <h2 className="text-sm font-semibold text-slate-400">{PANEL_TITLES[panel.kind]}</h2>
            <button
              onClick={() => setPanel({ kind: 'none' })}
              aria-label="Cerrar panel"
              className="-my-2 -mr-2 ml-auto flex size-9 items-center justify-center rounded text-slate-400 hover:bg-slate-800 hover:text-slate-200 wide:hidden"
            >
              <X size={18} />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-auto p-4">
            {panel.kind === 'none' && (
              <div className="mt-12 flex flex-col items-center gap-2 text-center text-sm text-slate-500">
                <MousePointerClick size={28} className="text-slate-600" />
                Selecciona una fila para ver sus detalles.
              </div>
            )}
            {panel.kind === 'entry' && (
              <EntryDetails
                entry={panel.entry}
                classification={selectedClassification}
                context={context}
                isHidden={isSelectedHidden}
                onSelect={(entry) => setPanel({ kind: 'entry', entry })}
                onShowInTable={clearFilters}
              />
            )}
            {panel.kind === 'errors' && <ParseErrorsList errors={result?.errors ?? []} />}
          </div>
        </aside>
      )}
      {loadingFiles > 0 && <LoadingOverlay fileCount={loadingFiles} />}
      {isDragging && (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center border-4 border-dashed border-sky-300/60 bg-slate-900/80 text-lg text-sky-200"
          onDragLeave={() => setIsDragging(false)}
        >
          Suelta aquí los ficheros .log
        </div>
      )}
    </div>
  )
}

export default App
