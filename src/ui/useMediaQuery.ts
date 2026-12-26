import { useCallback, useSyncExternalStore } from 'react'

// Indica si la pantalla cumple una condición CSS y avisa a React cuando deja de cumplirla.
// Solo para lo que no se puede resolver con clases de Tailwind (sm:, lg:...).
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', onChange)
      return () => media.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}
