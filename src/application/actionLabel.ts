import type { GameAction, TransferMethod } from '../domain/gameAction'

const METHOD_LABELS: Record<TransferMethod, string> = {
  mail: 'correo',
  deposit: 'depósito',
  trade: 'intercambio',
}

export function actionLabel(action: GameAction): string {
  switch (action.kind) {
    case 'ownership':
      return 'cambio de cuenta'
    case 'item':
      return `${METHOD_LABELS[action.method]} · objeto`
    case 'money':
      return `${METHOD_LABELS[action.method]} · dinero`
    case 'unknown':
      return ''
  }
}
