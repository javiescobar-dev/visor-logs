import { ParseLogFileUseCase } from '../application/ParseLogFileUseCase'
import { ApplyProfileRulesUseCase } from '../application/ApplyProfileRulesUseCase'
import type { ThemeStore } from '../application/theme'
import { LocalStorageThemeStore } from '../infrastructure/LocalStorageThemeStore'
import { ParseLogFilesUseCase } from '../application/ParseLogFilesUseCase'

export const parseLogFile = new ParseLogFileUseCase()
export const parseLogFiles = new ParseLogFilesUseCase(parseLogFile)
export const applyProfileRules = new ApplyProfileRulesUseCase()

export const themeStore: ThemeStore = new LocalStorageThemeStore(window.localStorage)
