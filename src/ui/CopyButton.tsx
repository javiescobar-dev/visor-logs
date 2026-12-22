import { useState } from 'react'
import { Check, Copy } from 'lucide-react'

interface CopyButtonProps {
  text: string
  label?: string
}

export function CopyButton({ text, label = 'Copiar' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  async function handleClick() {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={handleClick}
      title="Copiar al portapapeles"
      className="flex items-center gap-1 text-xs text-accent-300 hover:text-accent-200"
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? '¡Copiado!' : label}
    </button>
  )
}
