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
  detailed?: boolean // añade el ID del objeto (panel de detalles)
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
          <ActionBadge>cambio de cuenta</ActionBadge> <Name>{action.player}</Name> <Muted>de</Muted>{' '}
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
          <Receiver name={action.receiver} account={action.account} />
        </>
      )
    case 'money':
      return (
        <>
          <ActionBadge>{METHOD_LABELS[action.method]} · dinero</ActionBadge>{' '}
          <span className="text-yellow-200">{formatMoney(action.copper)}</span>{' '}
          <Receiver name={action.receiver ?? 'banco de hermandad'} account={action.account} />
        </>
      )
    case 'unknown':
      return <span className="text-slate-300">{action.text}</span>
  }
}

function Receiver({ name, account }: { name: string; account: number | null }) {
  return (
    <>
      <Muted>→</Muted> <Name>{name}</Name>
      {account !== null && <Muted> ({account})</Muted>}
    </>
  )
}

// Verde, para distinguirlo del azul de los comandos: esto no lo escribió el GM
function ActionBadge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-emerald-300">{children}</span>
  )
}

function Name({ children }: { children: ReactNode }) {
  return <span className="text-pink-300">{children}</span>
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
