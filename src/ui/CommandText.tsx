import { tokenizeCommand, type CommandToken, type TokenKind } from '../domain/commandTokens'

const TOKEN_STYLES: Record<TokenKind, string> = {
  command: 'rounded bg-blue-400/15 px-1.5 py-0.5 text-blue-300',
  number: 'text-teal-300',
  duration: 'text-orange-300',
  text: 'text-pink-300',
}

export function CommandText({ commandText }: { commandText: string }) {
  return (
    <span className="font-mono text-xs">
      {tokenizeCommand(commandText).map((token, index) => (
        <span key={index}>
          {index > 0 && ' '}
          <Token token={token} />
        </span>
      ))}
    </span>
  )
}

function Token({ token }: { token: CommandToken }) {
  if (token.kind === 'link') {
    // El color viene en el log; se aclara un poco porque el morado y el azul del juego se leen mal aquí
    return (
      <span style={{ color: `color-mix(in oklab, ${token.color} 85%, white)` }}>
        [{token.text}]
      </span>
    )
  }
  return <span className={TOKEN_STYLES[token.kind]}>{token.text}</span>
}
