import { Shield, User } from 'lucide-react'
import type { ReactNode } from 'react'
import { parseGameAction, type GameAction, type TransferMethod } from '../domain/gameAction'
import { splitMoney } from '../domain/money'

const METHOD_LABELS: Record<TransferMethod, string> = {
  mail: 'correo',
  deposit: 'depósito',
  trade: 'intercambio',
}

interface ActionTextProps {
  actionText: string
  detailed?: boolean // panel de detalles: añade el ID del objeto y escribe «jugador» o «hermandad»
}

// Acción registrada por el servidor, en español y con el mismo aspecto que un comando
export function ActionText({ actionText, detailed = false }: ActionTextProps) {
  return (
    <span className="font-mono text-xs">
      <ActionContent action={parseGameAction(actionText)} detailed={detailed} />
    </span>
  )
}

function ActionContent({ action, detailed }: { action: GameAction; detailed: boolean }) {
  switch (action.kind) {
    case 'ownership':
      return (
        <>
          <ActionBadge>cambio de cuenta</ActionBadge>{' '}
          <Party kind="player" name={action.player} detailed={detailed} /> <Muted>de</Muted>{' '}
          <AccountNumber>{action.fromAccount}</AccountNumber> <Muted>a</Muted>{' '}
          <AccountNumber>{action.toAccount}</AccountNumber>
        </>
      )
    case 'item':
      return (
        <>
          <ActionBadge>{METHOD_LABELS[action.method]} · objeto</ActionBadge>{' '}
          <span className="text-slate-200">[{action.item}]</span>{' '}
          <span className="text-teal-300">×{action.count}</span>
          {detailed && <Muted> (ID {action.itemEntry})</Muted>}{' '}
          <Receiver action={action} detailed={detailed} />
        </>
      )
    case 'money':
      return (
        <>
          <ActionBadge>{METHOD_LABELS[action.method]} · dinero</ActionBadge>{' '}
          <span className="text-yellow-200">{formatMoney(action.copper)}</span>{' '}
          <Receiver action={action} detailed={detailed} />
        </>
      )
    case 'unknown':
      return <span className="text-slate-300">{action.text}</span>
  }
}

type Transfer = Extract<GameAction, { kind: 'item' | 'money' }>

function Receiver({ action, detailed }: { action: Transfer; detailed: boolean }) {
  // Un depósito siempre va a un banco de hermandad; el correo y el intercambio, a un jugador
  const kind = action.method === 'deposit' ? 'guild' : 'player'
  return (
    <>
      <Muted>→</Muted> <Party kind={kind} name={action.receiver} detailed={detailed} />
      {action.account !== null && (
        <Muted>
          {' '}
          ({detailed && 'cuenta '}
          {action.account})
        </Muted>
      )}
    </>
  )
}

const PARTIES = {
  player: { label: 'jugador', Icon: User, className: 'text-pink-300' },
  guild: { label: 'hermandad', Icon: Shield, className: 'text-violet-300' },
}

interface PartyProps {
  kind: keyof typeof PARTIES
  name: string | null // null: el log no lo dice
  detailed: boolean
}

// Jugador o hermandad: icono y color en la tabla; en los detalles, también la palabra
function Party({ kind, name, detailed }: PartyProps) {
  const { label, Icon, className } = PARTIES[kind]
  return (
    <span className={className} title={label}>
      <Icon size={12} aria-label={label} className="mr-1 inline align-[-1px]" />
      {detailed && name !== null && <Muted>{label} </Muted>}
      {name ?? label}
    </span>
  )
}

// Verde, para distinguirlo del azul de los comandos: esto no lo escribió el GM
function ActionBadge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-emerald-300">{children}</span>
  )
}

function AccountNumber({ children }: { children: ReactNode }) {
  return <span className="text-teal-300">{children}</span>
}

function Muted({ children }: { children: ReactNode }) {
  return <span className="text-slate-400">{children}</span>
}

// 1234567 → "123 oro 45 plata 67 cobre"; las monedas a cero no se escriben
function formatMoney(totalCopper: number): string {
  const { gold, silver, copper } = splitMoney(totalCopper)
  const parts: string[] = []
  if (gold > 0) parts.push(`${gold.toLocaleString('es-ES')} oro`)
  if (silver > 0) parts.push(`${silver} plata`)
  if (copper > 0 || parts.length === 0) parts.push(`${copper} cobre`)
  return parts.join(' ')
}
