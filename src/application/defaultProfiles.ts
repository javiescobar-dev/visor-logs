import type { GmProfile } from '../domain/GmProfile'

// Perfiles predefinidos, derivados del análisis de los logs reales por rol (dic. 2026).
// Las reglas usan el nombre canónico de TrinityCore: las abreviaturas las resuelve matchesCommand.

// Los 25 objetos más entregados en eventos (cubren el 89 % de las entregas reales)
const EVENT_PRIZE_ITEMS = [
  45047, 49426, 38233, 45706, 4156, 35504, 38466, 46779, 4166, 4151, 43489, 34478, 48124, 43572,
  4149, 53641, 4157, 4142, 11027, 4158, 23769, 34499, 35223, 4155, 23771,
]

const GM_MODE_NOISE = ['gm visible', 'gm fly', 'gm on', 'gm off']

const ALWAYS_SENSITIVE = ['ban', 'character changeaccount', 'send money', 'send items']

export const DEFAULT_PROFILES: GmProfile[] = [
  {
    id: 'support',
    name: 'Soporte / Tickets',
    noiseCommands: [
      ...GM_MODE_NOISE,
      'ticket viewid',
      'ticket list',
      'ticket onlinelist',
      'lookup',
    ],
    commonCommands: [
      'ticket response',
      'ticket complete',
      'ticket close',
      'tele',
      'revive',
      'summon',
      'appear',
      'recall',
      'quest add',
      'quest complete',
      'quest remove',
      'quest reward',
      'reset stats',
    ],
    sensitiveCommands: [...ALWAYS_SENSITIVE, 'additem', 'modify money', 'damage', 'die'],
  },
  {
    id: 'events',
    name: 'Eventos',
    noiseCommands: [...GM_MODE_NOISE, 'gm chat'],
    commonCommands: [
      'morph',
      'demorph',
      'aura',
      'unaura',
      'group summon',
      'group revive',
      'event start',
      'event stop',
      'tele',
      'revive',
      'summon',
      'appear',
      'nameannounce',
      'modify speed',
      'modify scale',
      'cooldown',
      ...EVENT_PRIZE_ITEMS.map((id) => `additem ${id}`),
    ],
    sensitiveCommands: [...ALWAYS_SENSITIVE, 'additem', 'modify money', 'damage'],
  },
  {
    id: 'tester',
    name: 'Tester',
    noiseCommands: [...GM_MODE_NOISE, 'damage', 'lookup', 'cooldown'],
    commonCommands: [
      'modify',
      'additem',
      'tele',
      'appear',
      'summon',
      'die',
      'revive',
      'learn',
      'levelup',
      'instance unbind',
      'maxskill',
      'setskill',
      'respawn',
      'combatstop',
      'aura',
      'unaura',
      'cast',
      'npc info',
    ],
    sensitiveCommands: [...ALWAYS_SENSITIVE],
  },
  {
    id: 'admin',
    name: 'Administración',
    noiseCommands: [...GM_MODE_NOISE, 'damage', 'server info', 'lookup', 'pinfo', 'npc info'],
    commonCommands: [
      'cast',
      'modify',
      'tele',
      'aura',
      'unaura',
      'nameannounce',
      'appear',
      'summon',
      'npc',
      'go',
      'cooldown',
      'die',
      'revive',
      'additem',
      'character',
      'list',
      'ticket',
      'server',
      'instance',
      'group',
    ],
    sensitiveCommands: [...ALWAYS_SENSITIVE],
  },
]
