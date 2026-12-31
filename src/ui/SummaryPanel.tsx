import { ChevronDown } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { AuditSummary } from '../domain/AuditSummary'
import type { Classification } from '../domain/GmProfile'
import { ActivityChart } from './ActivityChart'
import { Collapsible } from './Collapsible'
import type { DailyActivity } from '../domain/dailyActivity'

interface SummaryPanelProps {
  summary: AuditSummary
  errorCount: number
  activeFilter: Classification[]
  activity: DailyActivity[]
  onToggleFilter: (classification: Classification) => void
  onClearFilter: () => void
  onShowErrors: () => void
}

// Con poco sitio empieza plegado, para que se vea la tabla
const ROOMY_SCREEN = '(width >= 48rem) and (height >= 40rem)'

const number = (value: number) => value.toLocaleString('es-ES')

// Porcentaje con un decimal como mucho: 0,3 %, 12 %
function percentOf(part: number, total: number): string {
  if (total === 0) return '—'
  return (part / total).toLocaleString('es-ES', { style: 'percent', maximumFractionDigits: 1 })
}

export function SummaryPanel({
  summary,
  errorCount,
  activeFilter,
  activity,
  onToggleFilter,
  onClearFilter,
  onShowErrors,
}: SummaryPanelProps) {
  const [open, setOpen] = useState(() => window.matchMedia(ROOMY_SCREEN).matches)
  const { total, byClassification } = summary

  return (
    <section className="mx-4 mt-4 shrink-0 rounded border border-slate-800 bg-slate-900">
      <button
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls="summary-content"
        className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-semibold text-slate-200"
      >
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-400 transition-transform duration-300 ${open ? '' : '-rotate-90'}`}
        />
        Resumen
        {/* Plegado: los contadores en una sola línea */}
        {!open && (
          <span className="flex animate-fade-in flex-wrap gap-x-4 font-normal">
            <span className="text-slate-400">{counted(total, 'entrada')}</span>
            <span className="text-rose-300">{counted(byClassification.alert, 'alerta')}</span>
            <span className="text-amber-300">
              {counted(byClassification.highlight, 'inusual', 'inusuales')}
            </span>
            <span className="text-sky-300">{counted(errorCount, 'error', 'errores')}</span>
          </span>
        )}
      </button>

      <Collapsible open={open} id="summary-content">
        {/* pt-1: sitio para el borde de la tarjeta elegida; Collapsible recorta lo que sobresale */}
        <div className="px-4 pb-4 pt-1">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KpiCard
              label="Entradas"
              value={number(total)}
              detail={activeFilter.length === 0 ? 'en el rango' : 'ver todas'}
              className="border-slate-800 bg-slate-950/40 text-slate-400"
              pressed={activeFilter.length === 0}
              onClick={onClearFilter}
            />
            <KpiCard
              label="Alertas"
              value={number(byClassification.alert)}
              detail={`${percentOf(byClassification.alert, total)} del total`}
              className="border-rose-900/60 bg-rose-950/30 text-rose-300"
              activeClassName="ring-1 ring-rose-300"
              pressed={activeFilter.includes('alert')}
              onClick={() => onToggleFilter('alert')}
            />
            <KpiCard
              label="Inusuales"
              value={number(byClassification.highlight)}
              detail={`${percentOf(byClassification.highlight, total)} del total`}
              className="border-amber-900/60 bg-amber-950/30 text-amber-300"
              activeClassName="ring-1 ring-amber-300"
              pressed={activeFilter.includes('highlight')}
              onClick={() => onToggleFilter('highlight')}
            />
            <KpiCard
              label="Errores de lectura"
              value={number(errorCount)}
              detail={errorCount === 0 ? 'ninguno' : 'ver líneas'}
              className="border-slate-800 bg-slate-950/40 text-sky-300"
              disabled={errorCount === 0}
              onClick={onShowErrors}
            />
          </div>
          <ActivityChart activity={activity} />
        </div>
      </Collapsible>
    </section>
  )
}

interface KpiCardProps {
  label: string
  value: ReactNode
  detail: string
  className: string
  activeClassName?: string
  pressed?: boolean
  disabled?: boolean
  onClick: () => void
}

// Tarjeta clicable: etiqueta y detalle en el color de la categoría, la cifra en claro
function KpiCard({
  label,
  value,
  detail,
  className,
  activeClassName = '',
  pressed,
  disabled,
  onClick,
}: KpiCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className={`rounded border px-3.5 py-3 text-left hover:brightness-125 disabled:cursor-default disabled:hover:brightness-100 ${className} ${pressed ? activeClassName : ''}`}
    >
      <span className="block text-xs">{label}</span>
      <span className="mt-0.5 block text-2xl font-semibold text-slate-100">{value}</span>
      <span className="block text-xs">{detail}</span>
    </button>
  )
}

// 1 → "1 error"; 1234 → "1.234 errores"
function counted(value: number, singular: string, plural = `${singular}s`): string {
  return `${number(value)} ${value === 1 ? singular : plural}`
}
