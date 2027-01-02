import { PanelLeftClose, PanelLeftOpen, ScrollText, ShieldCheck, Ticket, X } from 'lucide-react'
import { useState } from 'react'
import type { AccountActivity } from '../domain/gmActivity'
import { GmList } from './GmList'
import type { GmSelection } from './gmSelection'
import { Logo } from './Logo'
import { sidebarText } from './styles'
import { ThemePicker } from './ThemePicker'
import { SECTION_TITLES, type Section } from './section'

const LOCAL_FIRST_TEXT = 'Los logs se leen en tu navegador y no se suben a ningún servidor.'

interface SidebarProps {
  open: boolean // solo en pantallas estrechas, donde el menú se abre por encima
  onClose: () => void
  gmActivity: AccountActivity[]
  selectedGm: GmSelection | null
  section: Section
  onGmChange: (selection: GmSelection | null) => void
  onSectionChange: (section: Section) => void
}

const SECTIONS = [
  { id: 'audit', Icon: ScrollText },
  { id: 'tickets', Icon: Ticket, title: 'Tickets' },
] as const // valores literales: 'audit', no un string cualquiera

export function Sidebar({
  open,
  onClose,
  gmActivity,
  selectedGm,
  section,
  onGmChange,
  onSectionChange,
}: SidebarProps) {
  const [collapsedByUser, setCollapsed] = useState(false)
  const collapsed = collapsedByUser && !open // abierto por encima, siempre se ve completo
  const textClass = sidebarText(collapsed)

  return (
    <aside
      className={`${open ? '' : 'invisible -translate-x-full'} fixed inset-y-0 left-0 z-20 flex w-72 flex-col lg:visible lg:static lg:translate-none ${collapsed ? 'lg:w-16' : 'lg:w-60'} shrink-0 overflow-hidden border-r border-slate-800 bg-slate-900 p-3 transition-[width,translate,visibility] duration-300 ease-out`}
    >
      <div className="flex items-center gap-2.5 px-1 pb-4">
        <Logo className="size-7 shrink-0" />
        <h1 className={`whitespace-nowrap text-base font-bold text-slate-100 ${textClass}`}>
          Visor de Logs GM
        </h1>
        <button
          onClick={onClose}
          aria-label="Cerrar menú"
          className="ml-auto flex size-9 items-center justify-center rounded text-slate-400 hover:bg-slate-800 hover:text-slate-200 lg:hidden"
        >
          <X size={18} />
        </button>
      </div>

      <button
        onClick={() => setCollapsed((current) => !current)}
        title={collapsed ? 'Expandir menú' : 'Contraer menú'}
        aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
        className="mb-2 hidden h-9 items-center gap-2.5 rounded px-2.5 text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-200 lg:flex"
      >
        {collapsed ? (
          <PanelLeftOpen size={18} className="shrink-0" />
        ) : (
          <PanelLeftClose size={18} className="shrink-0" />
        )}
        <span className={textClass}>Contraer</span>
      </button>

      <nav className="flex flex-col gap-1 text-sm">
        {SECTIONS.map(({ id, Icon }) => (
          <button
            key={id}
            onClick={() => onSectionChange(id)}
            aria-current={id === section ? 'page' : undefined}
            className={`flex h-10 items-center gap-2.5 whitespace-nowrap rounded px-2.5 font-medium ${id === section ? 'bg-slate-800 text-sky-100' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
          >
            <Icon size={18} className="shrink-0" />
            <span className={textClass}>{SECTION_TITLES[id]}</span>
          </button>
        ))}
      </nav>
      {gmActivity.length > 0 && (
        <GmList
          activity={gmActivity}
          selected={selectedGm}
          collapsed={collapsed}
          onChange={onGmChange}
        />
      )}
      <ThemePicker collapsed={collapsed} />
      <div
        title={`Procesado local. ${LOCAL_FIRST_TEXT}`}
        className="flex gap-2 p-2.5 text-xs leading-snug text-slate-400"
      >
        <ShieldCheck size={16} className="mt-px shrink-0 text-emerald-300/80" />
        {/* Ancho mínimo fijo: el texto no cambia de líneas mientras el panel se estrecha */}
        <p className={`min-w-42 flex-1 ${textClass}`}>
          <span className="text-slate-300">Procesado local.</span> {LOCAL_FIRST_TEXT}
        </p>
      </div>
    </aside>
  )
}
