import {
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'
import { useState } from 'react'
import type { AccountActivity } from '../domain/gmActivity'
import { GmList } from './GmList'
import type { GmSelection } from './gmSelection'

const LOCAL_FIRST_TEXT = 'Los logs se leen en tu navegador y no se suben a ningún servidor.'

interface SidebarProps {
  gmActivity: AccountActivity[]
  selectedGm: GmSelection | null
  onGmChange: (selection: GmSelection | null) => void
}

export function Sidebar({ gmActivity, selectedGm, onGmChange }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`flex flex-col ${collapsed ? 'w-16' : 'w-60'} shrink-0 overflow-hidden border-r border-slate-800 bg-slate-900 p-3 transition-[width] duration-200`}
    >
      <div className="flex items-center gap-2.5 px-1 pb-4">
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-7 shrink-0" />
        {!collapsed && (
          <h1 className="whitespace-nowrap text-base font-bold text-slate-100">Visor de Logs GM</h1>
        )}
      </div>

      <button
        onClick={() => setCollapsed((current) => !current)}
        title={collapsed ? 'Expandir menú' : 'Contraer menú'}
        className="mb-2 flex h-9 items-center gap-2.5 rounded px-2.5 text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-200"
      >
        {collapsed ? (
          <PanelLeftOpen size={18} className="shrink-0" />
        ) : (
          <PanelLeftClose size={18} className="shrink-0" />
        )}
        {!collapsed && 'Contraer'}
      </button>

      <nav className="flex flex-col gap-1 text-sm">
        <span
          title="Auditoría de Logs"
          aria-current="page"
          className="flex h-10 items-center gap-2.5 whitespace-nowrap rounded bg-slate-800 px-2.5 font-medium text-sky-100"
        >
          <ScrollText size={18} className="shrink-0" />
          {!collapsed && 'Auditoría'}
        </span>
        <span
          title="Configuración de Perfiles"
          className="flex h-10 items-center gap-2.5 whitespace-nowrap rounded px-2.5 text-slate-400"
        >
          <SlidersHorizontal size={18} className="shrink-0" />
          {!collapsed && 'Perfiles'}
        </span>
      </nav>
      {gmActivity.length > 0 && (
        <GmList
          activity={gmActivity}
          selected={selectedGm}
          collapsed={collapsed}
          onChange={onGmChange}
        />
      )}
      <div
        title={`Procesado local. ${LOCAL_FIRST_TEXT}`}
        className="mt-auto flex gap-2 p-2.5 text-xs leading-snug text-slate-400"
      >
        <ShieldCheck size={16} className="mt-px shrink-0 text-emerald-300/80" />
        {!collapsed && (
          <p>
            <span className="text-slate-300">Procesado local.</span> {LOCAL_FIRST_TEXT}
          </p>
        )}
      </div>
    </aside>
  )
}
