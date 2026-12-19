import { X } from 'lucide-react'

export interface NoticeData {
  kind: 'error' | 'warning'
  text: string
}

const NOTICE_STYLES: Record<NoticeData['kind'], string> = {
  error: 'border-rose-900/50 bg-rose-950/40 text-rose-200',
  warning: 'border-amber-900/50 bg-amber-950/40 text-amber-200',
}

interface NoticeProps {
  notice: NoticeData
  onClose: () => void
}

export function Notice({ notice, onClose }: NoticeProps) {
  return (
    <div
      className={`flex items-center justify-between border-b px-4 py-2 text-sm ${NOTICE_STYLES[notice.kind]}`}
    >
      <span>{notice.text}</span>
      <button onClick={onClose} title="Cerrar" className="opacity-70 hover:opacity-100">
        <X size={16} />
      </button>
    </div>
  )
}
