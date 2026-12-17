import { ParseLogFileUseCase } from '../application/ParseLogFileUseCase'
import { ApplyProfileRulesUseCase } from '../application/ApplyProfileRulesUseCase'
import type { ProfileRepository } from '../domain/ProfileRepository'
import { LocalStorageProfileRepository } from '../infrastructure/LocalStorageProfileRepository'
import { LoadProfilesUseCase } from '../application/LoadProfilesUseCase'
import { ParseLogFilesUseCase } from '../application/ParseLogFilesUseCase'

export const parseLogFile = new ParseLogFileUseCase()
export const parseLogFiles = new ParseLogFilesUseCase(parseLogFile)
export const applyProfileRules = new ApplyProfileRulesUseCase()
export const profileRepository: ProfileRepository = new LocalStorageProfileRepository(
  window.localStorage,
)

export const loadProfiles = new LoadProfilesUseCase(profileRepository)
