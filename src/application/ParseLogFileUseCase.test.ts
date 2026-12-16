import { describe, it, expect } from 'vitest'
import { ParseLogFileUseCase } from './ParseLogFileUseCase'
import type { ActionEntry, LogEntry, CommandOrigin, Position, Target } from '../domain/LogEntry'

describe('ParseLogFileUseCase', () => {
  const SOURCE = 'gm_test.log'

  const ERKLING_LINE =
    '2025-03-03_19:49:26 INFO  [commands.gm] Command: ticket list [Player: Erkling (GUID Full: 0x000000000010856d Type: Player Low: 1082733) (Account: 589456) X: -8955.531250 Y: -201.840179 Z: 79.100029 Map: 0 (Eastern Kingdoms) Area: 9 (Valle de Villanorte) Zone: Bosque de Elwynn Selected:  (GUID Full: 0x0000000000000000 Type: None Low: 0)]'
  const SRLAU_LINE =
    '2025-08-06_19:48:20 INFO  [commands.gm] Command: die [Player: Srlau (GUID Full: 0x000000000011a151 Type: Player Low: 1155409) (Account: 600839) X: -4724.000000 Y: -4338.534668 Z: 338.884521 Map: 0 (Eastern Kingdoms) Area: 38 (Loch Modan) Zone: Unknown Selected: Electro-cerdo (GUID Full: 0xf1300186ae04991d Type: Creature Entry: 100014  Low: 301341)]'
  const useCase = new ParseLogFileUseCase()
  // Formatos verificados con logs reales; nombres, cuentas y GUIDs anonimizados
  const PLAYER_TARGET_LINE =
    '2023-03-14_00:36:39 INFO  [commands.gm] Command: modify speed 3 [Player: Aldrenor (GUID Full: 0x00000000000c1a2f Type: Player Low: 793135) (Account: 512999) X: 10363.208984 Y: -6387.768555 Z: 38.533588 Map: 530 (Outland) Area: 3431 (Isla del Caminante del Sol) Zone: Bosque Canción Eterna Selected: Thrandor (GUID Full: 0x00000000000a1b2c Type: Player Low: 662316)]'
  const PET_TARGET_LINE =
    '2019-09-06_11:46:58 INFO  [commands.gm] Command: .unaura all [Player: Morvalis (GUID Full: 0x00000000000d4e21 Type: Player Low: 871969) (Account: 41) X: -8939.805664 Y: 953.574829 Z: 117.033340 Map: 0 (Reinos del Este) Area: 1519 (Ciudad de Ventormenta) Zone: Unknown Selected: Peludo (GUID Full: 0xf14005ab24001b2e Type: Pet Pet number: 351204  Low: 6958)]'
  const VEHICLE_TARGET_LINE =
    '2026-11-15_02:55:17 INFO  [commands.gm] Command: npc info [Player: Velkaris (GUID Full: 0x0000000000005a3c Type: Player Low: 23100) (Account: 600123) X: -546.053772 Y: 2201.114014 Z: 539.292236 Map: 631 (Icecrown Citadel) Area: 4812 (Ciudadela de la Corona de Hielo) Zone: Unknown Selected: Deathbringer Saurfang (GUID Full: 0xf1500093b5000032 Type: Vehicle Entry: 37813  Low: 50)]'
  const WEB_COMMAND_LINE =
    '2026-11-17_13:48:22 INFO  [commands.gm] Command: ticket response append 235 hola [web:26] [Player: Velkaris (GUID Full: 0x0000000000000001 Type: Player Low: 1) (Account: 600123) Web: request 26 Ticket player: Thrandor]'
  const MAIL_MONEY_ACTION_LINE =
    '2025-01-30_23:55:21 INFO  [commands.gm] GM Velkaris (GUID: 23100) (Account: 600123) mail money: 50000 to: Thrandor (GUID Full: 0x00000000000a1b2c Type: Player Low: 662316) (Account: 512999)'
  const OWNERSHIP_ACTION_LINE =
    '2024-08-14_12:08:44 INFO  [commands.gm] GM Velkaris (Account: 600123) changed ownership of player Thrandor (GUID Full: 0x00000000000a1b2c Type: Player Low: 662316) from account 512999 to account 600124'
  const DEPOSIT_ACTION_LINE =
    '2025-02-02_18:21:05 INFO  [commands.gm] GM Velkaris (Guid: 23100) (Account: 600123) deposit item: Fire Seed (Entry: 34664 Count: 20) to guild bank named: Hermandad del Alba'

  function commandOf(entry: LogEntry | undefined) {
    if (entry?.kind !== 'command') {
      throw new Error(`Expected a command entry, got ${entry?.kind}`)
    }
    return entry
  }

  function gameOriginOf(entry: LogEntry | undefined) {
    const origin = commandOf(entry).origin
    if (origin.kind !== 'game') {
      throw new Error(`Expected a game origin, got ${origin.kind}`)
    }
    return origin
  }

  it('should return empty results for empty input', () => {
    const result = useCase.execute('', SOURCE)
    expect(result.entries).toEqual([])
    expect(result.errors).toEqual([])
  })

  it('should extract the command text from a valid line', () => {
    const result = useCase.execute(ERKLING_LINE, SOURCE)
    expect(commandOf(result.entries[0]).commandText).toBe('ticket list')
  })

  it('should extract the date in UTC from a valid line', () => {
    const result = useCase.execute(ERKLING_LINE, SOURCE)
    expect(result.entries[0]?.timestamp.toISOString()).toBe('2025-03-03T19:49:26.000Z')
  })

  it('should verify multiple lines can be parsed correctly', () => {
    const text = [ERKLING_LINE, SRLAU_LINE].join('\n')
    const result = useCase.execute(text, SOURCE)
    expect(result.entries).toHaveLength(2)
    expect(result.entries[0]?.lineNumber).toBe(1)
    expect(result.entries[1]?.lineNumber).toBe(2)
    expect(commandOf(result.entries[0]).commandText).toBe('ticket list')
    expect(result.entries[0]?.timestamp.toISOString()).toBe('2025-03-03T19:49:26.000Z')
    expect(commandOf(result.entries[1]).commandText).toBe('die')
    expect(result.entries[1]?.timestamp.toISOString()).toBe('2025-08-06T19:48:20.000Z')
  })

  it('should count lines correctly even if empty lines are present', () => {
    const text = [ERKLING_LINE, '', SRLAU_LINE, ''].join('\n')
    const result = useCase.execute(text, SOURCE)
    expect(result.entries).toHaveLength(2)
    expect(result.entries[0]?.lineNumber).toBe(1)
    expect(result.entries[1]?.lineNumber).toBe(3)
  })

  it('keeps rawLine intact with Windows line endings (CRLF)', () => {
    const text = [ERKLING_LINE, '', SRLAU_LINE, ''].join('\r\n')
    const result = useCase.execute(text, SOURCE)
    expect(result.entries[0]?.rawLine).toBe(ERKLING_LINE)
    expect(result.entries[1]?.rawLine).toBe(SRLAU_LINE)
  })

  it('reports a line without a command as a parse error', () => {
    const invalidLine = '2025-03-03_19:49:26 INFO  Invalid log line'
    const result = useCase.execute(invalidLine, SOURCE)
    expect(result.entries).toHaveLength(0)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]?.reason).toBe('Missing command')
    expect(result.errors[0]?.lineNumber).toBe(1)
    expect(result.errors[0]?.rawLine).toBe(invalidLine)
  })

  it('reports a line without a valid date as a parse error', () => {
    const wrongDateLine = ERKLING_LINE.replace('2025-03-03_19:49:26', 'fecha-rota')
    const result = useCase.execute(wrongDateLine, SOURCE)
    expect(result.entries).toHaveLength(0)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]?.reason).toBe('Invalid date')
    expect(result.errors[0]?.lineNumber).toBe(1)
    expect(result.errors[0]?.rawLine).toBe(wrongDateLine)
  })

  it('should parse a line with GM information correctly', () => {
    const result = useCase.execute(ERKLING_LINE, SOURCE)
    expect(result.entries).toHaveLength(1)
    const entry = result.entries[0]
    expect(entry?.gm).toEqual({
      name: 'Erkling',
      guidFull: '0x000000000010856d',
      guidLow: 1082733,
      account: 589456,
    })
  })

  it('reports a line without valid GM information as a parse error', () => {
    const wrongGMLine = ERKLING_LINE.replace(
      '[Player: Erkling (GUID Full: 0x000000000010856d Type: Player Low: 1082733) (Account: 589456)',
      'gm-sin-info-valida',
    )
    const result = useCase.execute(wrongGMLine, SOURCE)
    expect(result.entries).toHaveLength(0)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]?.reason).toBe('Invalid GM information')
    expect(result.errors[0]?.lineNumber).toBe(1)
    expect(result.errors[0]?.rawLine).toBe(wrongGMLine)
  })

  it('should parse a line with position information correctly', () => {
    const result = useCase.execute(ERKLING_LINE, SOURCE)
    expect(result.entries).toHaveLength(1)
    const entry = result.entries[0]

    const expected: Position = {
      x: -8955.53125,
      y: -201.840179,
      z: 79.100029,
      map: { id: 0, name: 'Eastern Kingdoms' },
      area: { id: 9, name: 'Valle de Villanorte' },
      zone: 'Bosque de Elwynn',
    }
    expect(gameOriginOf(entry).position).toEqual(expected)
  })

  it('reports a line without valid position information as a parse error', () => {
    const wrongPositionLine = ERKLING_LINE.replace(
      'Zone: Bosque de Elwynn Selected:',
      'posicion-sin-info-valida',
    )
    const result = useCase.execute(wrongPositionLine, SOURCE)
    expect(result.entries).toHaveLength(0)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]?.reason).toBe('Invalid position information')
    expect(result.errors[0]?.lineNumber).toBe(1)
    expect(result.errors[0]?.rawLine).toBe(wrongPositionLine)
  })

  it('should return null for unknown zone information', () => {
    const result = useCase.execute(SRLAU_LINE, SOURCE)
    expect(result.entries).toHaveLength(1)
    const entry = result.entries[0]
    expect(gameOriginOf(entry).position.zone).toBeNull()
  })

  it('should parse a line with selected creature target information correctly', () => {
    const result = useCase.execute(SRLAU_LINE, SOURCE)
    expect(result.entries).toHaveLength(1)
    const entry = result.entries[0]
    const expected: Target = {
      kind: 'creature',
      name: 'Electro-cerdo',
      guidFull: '0xf1300186ae04991d',
      guidLow: 301341,
      entry: 100014,
    }
    expect(gameOriginOf(entry).target).toEqual(expected)
  })

  it('reports a line without valid target information as a parse error', () => {
    const missingTargetLine = ERKLING_LINE.replace(
      '(GUID Full: 0x0000000000000000 Type: None Low: 0)',
      'objetivo-sin-info-valida',
    )
    const result = useCase.execute(missingTargetLine, SOURCE)
    expect(result.entries).toHaveLength(0)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]?.reason).toBe('Invalid target information')
    expect(result.errors[0]?.lineNumber).toBe(1)
    expect(result.errors[0]?.rawLine).toBe(missingTargetLine)
  })

  it('reports a line without valid target type information as a parse error', () => {
    const unknownTargetLine = SRLAU_LINE.replace(
      'Type: Creature Entry: 100014',
      'Type: UNKNOWN Entry: 100014',
    )
    const result = useCase.execute(unknownTargetLine, SOURCE)
    expect(result.entries).toHaveLength(0)
    expect(result.errors).toHaveLength(1)
    expect(result.errors[0]?.reason).toBe('Unknown target type')
    expect(result.errors[0]?.lineNumber).toBe(1)
    expect(result.errors[0]?.rawLine).toBe(unknownTargetLine)
  })

  it('maps a None target to kind none', () => {
    const result = useCase.execute(ERKLING_LINE, SOURCE)
    expect(result.entries).toHaveLength(1)
    expect(gameOriginOf(result.entries[0]).target).toEqual({ kind: 'none' })
  })

  it('should parse a line with selected player target information correctly', () => {
    const result = useCase.execute(PLAYER_TARGET_LINE, SOURCE)
    expect(result.entries).toHaveLength(1)
    const entry = result.entries[0]
    const expected: Target = {
      kind: 'player',
      name: 'Thrandor',
      guidFull: '0x00000000000a1b2c',
      guidLow: 662316,
    }
    expect(gameOriginOf(entry).target).toEqual(expected)
  })

  it('should parse a line with selected pet target information correctly', () => {
    const result = useCase.execute(PET_TARGET_LINE, SOURCE)
    expect(result.entries).toHaveLength(1)
    const entry = result.entries[0]
    const expected: Target = {
      kind: 'pet',
      name: 'Peludo',
      guidFull: '0xf14005ab24001b2e',
      guidLow: 6958,
      petNumber: 351204,
    }
    expect(gameOriginOf(entry).target).toEqual(expected)
  })

  it('should parse a line with selected vehicle target information correctly', () => {
    const result = useCase.execute(VEHICLE_TARGET_LINE, SOURCE)
    expect(result.entries).toHaveLength(1)
    const entry = result.entries[0]
    const expected: Target = {
      kind: 'vehicle',
      name: 'Deathbringer Saurfang',
      guidFull: '0xf1500093b5000032',
      guidLow: 50,
      entry: 37813,
    }
    expect(gameOriginOf(entry).target).toEqual(expected)
  })

  it('should parse a line with web command information correctly', () => {
    const result = useCase.execute(WEB_COMMAND_LINE, SOURCE)
    expect(result.entries).toHaveLength(1)
    const entry = result.entries[0]
    const expected: CommandOrigin = {
      kind: 'web',
      requestId: 26,
      ticketPlayer: 'Thrandor',
    }
    expect(commandOf(entry).origin).toEqual(expected)
  })

  it('strips the web suffix from the command text', () => {
    const result = useCase.execute(WEB_COMMAND_LINE, SOURCE)
    const entry = result.entries[0]
    expect(commandOf(entry).commandText).toBe('ticket response append 235 hola')
  })

  it('keeps a web-like tag written by the GM inside the command text', () => {
    const line = WEB_COMMAND_LINE.replace('hola', 'ver [web:3] hola')
    const result = useCase.execute(line, SOURCE)
    expect(commandOf(result.entries[0]).commandText).toBe(
      'ticket response append 235 ver [web:3] hola',
    )
  })

  it('parses a web command without ticket player as null', () => {
    const line = WEB_COMMAND_LINE.replace(' Ticket player: Thrandor', '')
    const result = useCase.execute(line, SOURCE)
    const entry = result.entries[0]
    const expected: CommandOrigin = {
      kind: 'web',
      requestId: 26,
      ticketPlayer: null,
    }
    expect(commandOf(entry).origin).toEqual(expected)
  })

  it('parses an action correctly', () => {
    const result = useCase.execute(MAIL_MONEY_ACTION_LINE, SOURCE)
    const entry = result.entries[0]
    const expected: ActionEntry = {
      source: SOURCE,
      kind: 'action',
      lineNumber: 1,
      rawLine: MAIL_MONEY_ACTION_LINE,
      timestamp: new Date('2025-01-30T23:55:21Z'),
      gm: { name: 'Velkaris', guidFull: null, guidLow: 23100, account: 600123 },
      actionText:
        'mail money: 50000 to: Thrandor (GUID Full: 0x00000000000a1b2c Type: Player Low: 662316) (Account: 512999)',
    }
    expect(entry).toEqual(expected)
  })

  it('parses an action without guidLow of GM', () => {
    const result = useCase.execute(OWNERSHIP_ACTION_LINE, SOURCE)
    const entry = result.entries[0]
    const expected: ActionEntry = {
      source: SOURCE,
      kind: 'action',
      lineNumber: 1,
      rawLine: OWNERSHIP_ACTION_LINE,
      timestamp: new Date('2024-08-14T12:08:44Z'),
      gm: { name: 'Velkaris', guidFull: null, guidLow: null, account: 600123 },
      actionText:
        'changed ownership of player Thrandor (GUID Full: 0x00000000000a1b2c Type: Player Low: 662316) from account 512999 to account 600124',
    }
    expect(entry).toEqual(expected)
  })

  it('parses an action with lowercase guidLow of GM', () => {
    const result = useCase.execute(DEPOSIT_ACTION_LINE, SOURCE)
    const entry = result.entries[0]
    const expected: ActionEntry = {
      source: SOURCE,
      kind: 'action',
      lineNumber: 1,
      rawLine: DEPOSIT_ACTION_LINE,
      timestamp: new Date('2025-02-02T18:21:05Z'),
      gm: { name: 'Velkaris', guidFull: null, guidLow: 23100, account: 600123 },
      actionText:
        'deposit item: Fire Seed (Entry: 34664 Count: 20) to guild bank named: Hermandad del Alba',
    }
    expect(entry).toEqual(expected)
  })

  it('entries and errors have source', () => {
    const result = useCase.execute(DEPOSIT_ACTION_LINE, SOURCE)
    const entry = result.entries[0]
    expect(entry?.source).toEqual(SOURCE)
    const invalidLine = '2025-03-03_19:49:26 INFO  Invalid log line'
    const errorResult = useCase.execute(invalidLine, SOURCE)
    expect(errorResult.errors[0]?.source).toEqual(SOURCE)
  })
})
