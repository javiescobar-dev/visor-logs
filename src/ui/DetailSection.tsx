import type { ReactNode } from 'react'

export function DetailSection({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section>
      <div className="mb-1 flex items-center justify-between">
        <h3 className="text-xs uppercase text-slate-500">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}
