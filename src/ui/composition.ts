import { ParseLogFileUseCase } from '../application/ParseLogFileUseCase'
import { ApplyProfileRulesUseCase } from '../application/ApplyProfileRulesUseCase'
import type { ProfileRepository } from '../domain/ProfileRepository'
import { LocalStorageProfileRepository } from '../infrastructure/LocalStorageProfileRepository'
import { LoadProfilesUseCase } from '../application/LoadProfilesUseCase'

export const parseLogFile = new ParseLogFileUseCase()
export const applyProfileRules = new ApplyProfileRulesUseCase()
export const profileRepository: ProfileRepository = new LocalStorageProfileRepository(
  window.localStorage,
)

export const loadProfiles = new LoadProfilesUseCase(profileRepository)
