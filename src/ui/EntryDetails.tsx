import { ChevronDown } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { goToPositionCommand } from '../domain/goCommand'
import type { Classification } from '../domain/GmProfile'
import type { LogEntry, Position, Target } from '../domain/LogEntry'
import { CLASSIFICATION_BADGES } from './classificationStyles'
import { Collapsible } from './Collapsible'
import { CopyButton } from './CopyButton'
import { GmAvatar } from './GmAvatar'
import { formatTimestamp } from './formatTimestamp'
import { EntryText } from './EntryText'

interface EntryDetailsProps {
  entry: LogEntry
  classification: Classification | null
  context: LogEntry[]
  isHidden: boolean // los filtros la dejan fuera de la tabla
  onSelect: (entry: LogEntry) => void
  onShowInTable: () => void
}

export function EntryDetails({
  entry,
  classification,
  context,
  isHidden,
  onSelect,
  onShowInTable,
}: EntryDetailsProps) {
  const entryKey = `${entry.source}:${entry.lineNumber}`

  return (
    <div className="flex flex-col gap-3.5 text-sm">
      {/* Quién: GM, cuenta y clasificación */}
      <div className="flex items-center gap-3">
        <GmAvatar name={entry.gm.name} account={entry.gm.account} className="size-9 text-base" />
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-100">{entry.gm.name}</p>
          <p className="text-xs text-slate-400">
            Cuenta {entry.gm.account}
            {entry.gm.guidLow !== null && ` · GUID ${entry.gm.guidLow}`}
          </p>
        </div>
        {classification && (
          <span
            className={`ml-auto rounded px-2 py-0.5 text-xs ${CLASSIFICATION_BADGES[classification].className}`}
          >
            {CLASSIFICATION_BADGES[classification].label}
          </span>
        )}
      </div>

      {isHidden && (
        <div className="flex animate-fade-in items-center justify-between gap-3 rounded border border-slate-700 px-3 py-2 text-xs text-slate-400">
          Oculta por los filtros
          <button
            onClick={onShowInTable}
            title="Quita todos los filtros"
            className="shrink-0 text-accent-300 hover:text-accent-200"
          >
            Ver en la tabla
          </button>
        </div>
      )}

      {/* Qué: el comando o la acción, destacado */}
      <div className="rounded bg-slate-950/60 px-3 py-2.5">
        <p className="mb-0.5 text-xs text-slate-400">
          {entry.kind === 'command' ? 'Comando' : 'Acción'}
        </p>
        <p className="break-words font-mono text-slate-100">
          <EntryText entry={entry} detailed />
        </p>
      </div>

      {/* Cuándo y dónde está en el log */}
      <div className="grid grid-cols-2 gap-2.5">
        <InfoTile label="Fecha" value={formatTimestamp(entry.timestamp)} />
        <InfoTile label="Fichero" value={entryKey} />
      </div>

      {/* Origen: en el juego (zona y objetivo desplegables) o desde el panel web */}
      {entry.kind === 'command' && entry.origin.kind === 'game' && (
        <div className="flex flex-col gap-2">
          <ExpandableRow label="Zona" summary={describePlace(entry.origin.position)}>
            <Fields>
              <Field label="Mapa">
                {entry.origin.position.map.id} · {entry.origin.position.map.name}
              </Field>
              <Field label="Área">
                {entry.origin.position.area.id} · {entry.origin.position.area.name}
              </Field>
              <Field label="Zona">{entry.origin.position.zone ?? '—'}</Field>
              <Field label="X / Y / Z" mono>
                {formatCoordinates(entry.origin.position)}
              </Field>
            </Fields>
            <div className="mt-2.5">
              <CopyButton
                key={entryKey}
                text={goToPositionCommand(entry.origin.position)}
                label="Copiar .go xyz"
              />
            </div>
          </ExpandableRow>
          <ExpandableRow label="Objetivo" summary={describeTarget(entry.origin.target)}>
            <TargetFields target={entry.origin.target} />
          </ExpandableRow>
        </div>
      )}
      {entry.kind === 'command' && entry.origin.kind === 'web' && (
        <div className="rounded bg-slate-950/60 px-3 py-2.5">
          <Fields>
            <Field label="Origen">Panel web</Field>
            <Field label="Petición" mono>
              {entry.origin.requestId}
            </Field>
            <Field label="Jugador del ticket">{entry.origin.ticketPlayer ?? '—'}</Field>
          </Fields>
        </div>
      )}

      {/* Qué hizo el mismo GM justo antes y después */}
      {context.length > 1 && (
        <div>
          <p className="mb-1.5 text-xs text-slate-400">Contexto del mismo GM</p>
          <ul className="flex flex-col gap-0.5">
            {context.map((other) => (
              <li key={`${other.source}:${other.lineNumber}`}>
                <button
                  onClick={() => onSelect(other)}
                  aria-current={other === entry}
                  className={`flex w-full items-center gap-2.5 rounded px-2 py-1 text-left font-mono text-xs ${
                    other === entry
                      ? 'bg-slate-800 text-slate-100'
                      : 'text-slate-400 hover:bg-slate-800/60'
                  }`}
                >
                  <span className="shrink-0">{formatTimestamp(other.timestamp).slice(5)}</span>
                  <span className="min-w-0 truncate">
                    <EntryText entry={other} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* La línea tal cual aparece en el fichero */}
      <div className="overflow-hidden rounded border border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 py-1.5 pl-3 pr-2">
          <span className="text-xs uppercase tracking-wide text-slate-400">Línea original</span>
          <CopyButton key={entryKey} text={entry.rawLine} />
        </div>
        <pre className="whitespace-pre-wrap break-all bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-400">
          {entry.rawLine}
        </pre>
      </div>
    </div>
  )
}

// --- Piezas pequeñas del panel ---

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded bg-slate-950/60 px-3 py-2">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="truncate font-mono text-xs text-slate-200" title={value}>
        {value}
      </p>
    </div>
  )
}

// Fila que muestra un resumen en una línea y se despliega al pulsarla.
// No usa <details> porque el navegador lo abre de golpe; Collapsible lo anima.
function ExpandableRow({
  label,
  summary,
  children,
}: {
  label: string
  summary: string
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const contentId = useId()

  return (
    <div className="rounded bg-slate-950/60">
      <button
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls={contentId}
        className="flex min-h-10 w-full items-center gap-3 rounded px-3 text-left hover:bg-slate-800/50"
      >
        <span className="w-16 shrink-0 text-xs text-slate-400">{label}</span>
        <span className="min-w-0 flex-1 truncate text-slate-200">{summary}</span>
        <ChevronDown
          size={14}
          className={`shrink-0 text-slate-400 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <Collapsible open={open} id={contentId}>
        <div className="px-3 pb-3 pt-1">{children}</div>
      </Collapsible>
    </div>
  )
}

function Fields({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">{children}</dl>
}

function Field({ label, mono, children }: { label: string; mono?: boolean; children: ReactNode }) {
  return (
    <>
      <dt className="text-slate-400">{label}</dt>
      <dd className={`break-all text-slate-200 ${mono ? 'font-mono' : ''}`}>{children}</dd>
    </>
  )
}

const TARGET_KIND_LABELS: Record<Target['kind'], string> = {
  none: 'sin objetivo',
  player: 'jugador',
  creature: 'criatura',
  vehicle: 'vehículo',
  pet: 'mascota',
}

function TargetFields({ target }: { target: Target }) {
  if (target.kind === 'none') {
    return <p className="text-xs text-slate-400">El GM no tenía nada seleccionado.</p>
  }
  return (
    <Fields>
      <Field label="Tipo">{TARGET_KIND_LABELS[target.kind]}</Field>
      {(target.kind === 'creature' || target.kind === 'vehicle') && (
        <Field label="Entry" mono>
          {target.entry}
        </Field>
      )}
      {target.kind === 'pet' && (
        <Field label="Nº mascota" mono>
          {target.petNumber}
        </Field>
      )}
      <Field label="GUID" mono>
        {target.guidLow}
      </Field>
      <Field label="GUID completo" mono>
        {target.guidFull}
      </Field>
    </Fields>
  )
}

function describePlace(position: Position): string {
  return `${position.area.name} · ${position.map.name}`
}

function describeTarget(target: Target): string {
  if (target.kind === 'none') return 'Sin objetivo'
  return `${target.name} · ${TARGET_KIND_LABELS[target.kind]}`
}

function formatCoordinates({ x, y, z }: Position): string {
  return [x, y, z].map((n) => n.toFixed(2)).join(', ')
}
