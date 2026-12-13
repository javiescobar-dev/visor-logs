import { useState } from 'react'

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`${collapsed ? 'w-14' : 'w-56'} shrink-0 overflow-hidden border-r border-slate-800 bg-slate-900 p-4 transition-[width] duration-200`}
    >
      <button
        onClick={() => setCollapsed((current) => !current)}
        title={collapsed ? 'Expandir menú' : 'Contraer menú'}
        className="text-slate-400 hover:text-slate-200"
      >
        {collapsed ? '»' : '«'}
      </button>

      {!collapsed && (
        <>
          <h1 className="text-lg font-semibold text-violet-300">Visor de Logs GM</h1>
          <nav className="mt-6 flex flex-col gap-1 text-sm">
            <span className="rounded bg-slate-800 px-3 py-2">Auditoría de Logs</span>
            <span className="px-3 py-2 text-slate-500">Configuración de Perfiles</span>
          </nav>
        </>
      )}
    </aside>
  )
}
