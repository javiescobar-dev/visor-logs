// Logo del menú, sin fondo. Va dentro del HTML (y no como <img>) para usar los colores del tema.
// El icono de la pestaña es public/favicon.svg, con el mismo dibujo.
export function Logo({ className }: { className: string }) {
  return (
    <svg
      viewBox="4 3 26 27"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      {/* La máscara recorta el documento donde lo tapa la lupa */}
      <mask id="logo-lens" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32">
        <rect width="32" height="32" fill="white" stroke="none" />
        <circle cx="21" cy="21" r="7.2" fill="black" stroke="none" />
      </mask>
      <g mask="url(#logo-lens)" className="text-accent-300">
        <rect x="6" y="4.5" width="15" height="20" rx="2.5" strokeWidth="2" />
        <path d="M9.5 10h8M9.5 14h8M9.5 18h4.5" strokeWidth="1.8" opacity="0.7" />
      </g>
      <g className="text-accent-200">
        <circle cx="21" cy="21" r="5" strokeWidth="2.2" />
        <path d="M24.7 24.7 28 28" strokeWidth="2.6" />
      </g>
    </svg>
  )
}
