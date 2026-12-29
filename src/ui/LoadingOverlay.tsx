import { LoaderCircle } from 'lucide-react'

// Aparece con un pequeño retraso (fade-in-late, en index.css): con ficheros pequeños no llega a verse
export function LoadingOverlay({ fileCount }: { fileCount: number }) {
  return (
    <div
      role="status"
      className="absolute inset-0 z-30 flex animate-fade-in-late flex-col items-center justify-center gap-3 bg-slate-950/80 text-slate-200"
    >
      <LoaderCircle size={40} className="animate-spin text-accent-300" />
      <p className="text-lg">
        {fileCount === 1 ? 'Leyendo el fichero…' : `Leyendo ${fileCount} ficheros…`}
      </p>
      <p className="text-sm text-slate-400">Con logs grandes puede tardar unos segundos.</p>
    </div>
  )
}
