import { useEffect, useRef, useState } from 'react'

// Para campos cuyo valor cuesta aplicar (filtran todos los logs): lo escrito se ve al momento,
// pero solo se avisa con onChange cuando pasan pauseMs sin escribir.
// El valor inicial solo se lee al aparecer el campo.
export function useDraft(
  initialValue: string,
  onChange: (value: string) => void,
  pauseMs: number,
): [draft: string, changeDraft: (value: string) => void] {
  const [draft, setDraft] = useState(initialValue)
  const timer = useRef<number | undefined>(undefined)

  // Si el campo desaparece, se cancela el aviso pendiente
  useEffect(() => () => window.clearTimeout(timer.current), [])

  function changeDraft(value: string) {
    setDraft(value)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => onChange(value), pauseMs)
  }

  return [draft, changeDraft]
}
