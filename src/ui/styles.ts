// Estilo base compartido por inputs y selects de la cabecera.
// En móvil, texto de 16 px: con menos, iOS hace zoom al enfocar un control.
// Altura fija (h-9) para que todos los controles de una fila midan lo mismo.
export const controlClass =
  'h-9 rounded border border-slate-700 bg-control px-2.5 text-base text-slate-200 sm:text-sm'

// Textos del panel lateral: siguen ahí al contraerlo, pero se desvanecen en vez de desaparecer de golpe
export function sidebarText(collapsed: boolean): string {
  return `transition-opacity duration-200 ${collapsed ? 'opacity-0' : ''}`
}
