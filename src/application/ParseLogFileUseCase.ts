import type { ActionEntry, LogEntry, Target, CommandOrigin } from '../domain/LogEntry'

export interface ParseError {
  source: string
  lineNumber: number
  rawLine: string
  reason: ParseErrorReason
}

export interface ParseResult {
  entries: LogEntry[]
  errors: ParseError[]
}

export type ParseErrorReason =
  | 'Invalid date'
  | 'Missing command'
  | 'Invalid GM information'
  | 'Invalid position information'
  | 'Invalid target information'
  | 'Unknown target type'

type LineResult = { ok: true; entry: LogEntry } | { ok: false; error: ParseError }
type OriginResult = { ok: true; origin: CommandOrigin } | { ok: false; reason: ParseErrorReason }

const GM_PATTERN =
  /\[Player: (?<name>.+?) \(GUID Full: (?<guidFull>0x[0-9a-f]+) Type: Player Low: (?<guidLow>\d+)\) \(Account: (?<account>\d+)\)/
const POSITION_PATTERN =
  /X: (?<x>-?\d+\.?\d*) Y: (?<y>-?\d+\.?\d*) Z: (?<z>-?\d+\.?\d*) Map: (?<mapId>\d+) \((?<mapName>.+?)\) Area: (?<areaId>\d+) \((?<areaName>.+?)\) Zone: (?<zone>.+?) Selected:/
const SELECTED_PATTERN =
  /Selected: (?<name>.*?) \(GUID Full: (?<guidFull>0x[0-9a-f]+) Type: (?<type>\w+)(?: Entry: (?<entry>\d+))?(?: Pet number: (?<petNumber>\d+))?\s+Low: (?<guidLow>\d+)\)/
const WEB_PATTERN = /Web: request (?<requestId>\d+)(?: Ticket player: (?<ticketPlayer>.+?))?\]/
const ACTION_PATTERN =
  /\[commands\.gm\] GM (?<name>.+?) (?:\((?:GUID|Guid): (?<guidLow>\d+)\) )?\(Account: (?<account>\d+)\) (?<actionText>.+)$/

export class ParseLogFileUseCase {
  execute(logContent: string, source: string): ParseResult {
    const entries: LogEntry[] = []
    const errors: ParseError[] = []
    const lines = logContent.split(/\r?\n/)

    lines.forEach((line, index) => {
      if (line.trim() === '') return

      const result = this.parseLine(source, line, index + 1)
      if (result.ok) {
        entries.push(result.entry)
      } else {
        errors.push(result.error)
      }
    })

    return { entries, errors }
  }

  private parseLine(source: string, line: string, lineNumber: number): LineResult {
    const timestampString = line.slice(0, line.indexOf(' ')).replace('_', 'T') + 'Z'
    const timestamp = new Date(timestampString)
    if (Number.isNaN(timestamp.getTime())) {
      return this.fail(source, line, lineNumber, 'Invalid date')
    }

    const actionMatch = line.match(ACTION_PATTERN)
    if (actionMatch?.groups) {
      const action = actionMatch.groups
      const entry: ActionEntry = {
        source,
        kind: 'action',
        lineNumber,
        rawLine: line,
        timestamp,
        gm: {
          name: action.name ?? '',
          guidFull: null,
          guidLow: action.guidLow ? Number(action.guidLow) : null,
          account: Number(action.account ?? 0),
        },
        actionText: action.actionText ?? '',
      }
      return { ok: true, entry }
    }

    const indexOfCommand = line.indexOf('Command: ')
    if (indexOfCommand === -1) {
      return this.fail(source, line, lineNumber, 'Missing command')
    }

    const rawCommandText =
      line.slice(indexOfCommand + 'Command: '.length).split(' [Player: ')[0] ?? ''
    const commandText = rawCommandText.replace(/ \[web:\d+\]$/, '')

    const gmMatch = line.match(GM_PATTERN)
    if (!gmMatch?.groups) {
      return this.fail(source, line, lineNumber, 'Invalid GM information')
    }
    const gm = gmMatch.groups

    const origin = this.parseOrigin(line)
    if (!origin.ok) {
      return this.fail(source, line, lineNumber, origin.reason)
    }

    const entry: LogEntry = {
      source,
      kind: 'command',
      lineNumber,
      rawLine: line,
      timestamp,
      commandText,
      gm: {
        name: gm.name ?? '',
        guidFull: gm.guidFull ?? '',
        guidLow: Number(gm.guidLow ?? 0),
        account: Number(gm.account ?? 0),
      },
      origin: origin.origin,
    }
    return { ok: true, entry }
  }

  private fail(
    source: string,
    line: string,
    lineNumber: number,
    reason: ParseErrorReason,
  ): LineResult {
    return { ok: false, error: { source, lineNumber, rawLine: line, reason } }
  }

  private buildTarget(selected: Record<string, string | undefined>): Target | null {
    switch (selected.type) {
      case 'None':
        return { kind: 'none' }
      case 'Player':
        return {
          kind: 'player',
          name: selected.name ?? '',
          guidFull: selected.guidFull ?? '',
          guidLow: Number(selected.guidLow ?? 0),
        }
      case 'Creature':
        return {
          kind: 'creature',
          name: selected.name ?? '',
          guidFull: selected.guidFull ?? '',
          guidLow: Number(selected.guidLow ?? 0),
          entry: Number(selected.entry ?? 0),
        }
      case 'Pet':
        return {
          kind: 'pet',
          name: selected.name ?? '',
          guidFull: selected.guidFull ?? '',
          guidLow: Number(selected.guidLow ?? 0),
          petNumber: Number(selected.petNumber ?? 0),
        }
      case 'Vehicle':
        return {
          kind: 'vehicle',
          name: selected.name ?? '',
          guidFull: selected.guidFull ?? '',
          guidLow: Number(selected.guidLow ?? 0),
          entry: Number(selected.entry ?? 0),
        }
      default:
        return null
    }
  }

  private parseOrigin(line: string): OriginResult {
    const web = WEB_PATTERN.exec(line)?.groups
    if (web) {
      const origin: CommandOrigin = {
        kind: 'web',
        requestId: Number(web.requestId ?? 0),
        ticketPlayer: web.ticketPlayer ?? null,
      }
      return { ok: true, origin }
    }

    const positionMatch = line.match(POSITION_PATTERN)
    if (!positionMatch?.groups) {
      return { ok: false, reason: 'Invalid position information' }
    }
    const position = positionMatch.groups

    const selectedMatch = line.match(SELECTED_PATTERN)
    if (!selectedMatch?.groups) {
      return { ok: false, reason: 'Invalid target information' }
    }
    const selected = selectedMatch.groups
    const target = this.buildTarget(selected)
    if (!target) {
      return { ok: false, reason: 'Unknown target type' }
    }

    const origin: CommandOrigin = {
      kind: 'game',
      position: {
        x: Number(position.x ?? 0),
        y: Number(position.y ?? 0),
        z: Number(position.z ?? 0),
        map: { id: Number(position.mapId ?? 0), name: position.mapName ?? '' },
        area: { id: Number(position.areaId ?? 0), name: position.areaName ?? '' },
        zone: position.zone && position.zone !== 'Unknown' ? position.zone : null,
      },
      target,
    }
    return { ok: true, origin }
  }
}
