// Sin rosa ni ámbar: esos colores ya significan "alerta" e "inusual"
const AVATAR_STYLES = [
  'bg-violet-400/20 text-violet-200',
  'bg-cyan-400/20 text-cyan-200',
  'bg-emerald-400/20 text-emerald-200',
  'bg-blue-400/20 text-blue-200',
  'bg-fuchsia-400/20 text-fuchsia-200',
]

interface GmAvatarProps {
  name: string
  account: number // decide el color: todos los personajes de una cuenta lo comparten
  className: string // tamaño del cuadrado y del texto
}

// Cuadrado con la inicial del personaje y el color de su cuenta
export function GmAvatar({ name, account, className }: GmAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded font-semibold ${AVATAR_STYLES[account % AVATAR_STYLES.length]} ${className}`}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  )
}
