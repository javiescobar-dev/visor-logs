import type { ReactNode } from 'react'

interface CollapsibleProps {
  open: boolean
  id?: string
  children: ReactNode
}

// Pliega y despliega su contenido con una animación. CSS no sabe animar hasta «height: auto»,
// pero sí una fila de rejilla de 0fr (nada) a 1fr (lo que ocupe el contenido).
export function Collapsible({ open, id, children }: CollapsibleProps) {
  return (
    <div
      id={id}
      inert={!open} // plegado sigue en la página: así no se puede llegar a él con el tabulador
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
        open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0'
      }`}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  )
}
