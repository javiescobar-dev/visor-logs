import type { Classification } from '../domain/GmProfile'

// Etiqueta y colores del badge de cada clasificación.
// Compartido por la tabla y el panel de detalles para que siempre coincidan.
export const CLASSIFICATION_BADGES: Record<Classification, { label: string; className: string }> = {
  alert: { label: 'alerta', className: 'bg-rose-400/15 text-rose-300' },
  highlight: { label: 'inusual', className: 'bg-amber-400/15 text-amber-300' },
  normal: { label: 'normal', className: 'bg-slate-700/40 text-slate-300' },
  noise: { label: 'ruido', className: 'bg-slate-800/60 text-slate-400' },
}
