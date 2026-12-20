import {
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react'
import { useState } from 'react'

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`flex flex-col ${collapsed ? 'w-14' : 'w-56'} shrink-0 overflow-hidden border-r border-slate-800 bg-slate-900 p-4 transition-[width] duration-200`}
    >
      <button
        onClick={() => setCollapsed((current) => !current)}
        title={collapsed ? 'Expandir menú' : 'Contraer menú'}
        className="text-slate-400 hover:text-slate-200"
      >
        {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
      </button>

      {!collapsed && <h1 className="mt-4 text-lg font-semibold text-violet-300">Visor de Logs</h1>}

      <nav className="mt-6 flex flex-col gap-1 text-sm">
        <span
          title="Auditoría de Logs"
          className="flex items-center gap-3 rounded bg-slate-800 px-2 py-2"
        >
          <ScrollText size={18} className="shrink-0" />
          {!collapsed && 'Auditoría de Logs'}
        </span>
        <span
          title="Configuración de Perfiles"
          className="flex items-center gap-3 px-2 py-2 text-slate-500"
        >
          <SlidersHorizontal size={18} className="shrink-0" />
          {!collapsed && 'Configuración de Perfiles'}
        </span>
      </nav>
      <div
        title="Local-first: los logs se procesan en tu navegador y no salen de tu equipo"
        className="mt-auto flex items-center gap-2 text-xs text-slate-500"
      >
        <ShieldCheck size={16} className="shrink-0 text-emerald-300/70" />
        {!collapsed && 'Procesado local'}
      </div>
    </aside>
  )
}
