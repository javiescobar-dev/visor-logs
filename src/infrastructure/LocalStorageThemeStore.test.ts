import { describe, it, expect } from 'vitest'
import { LocalStorageThemeStore } from './LocalStorageThemeStore'
import { FakeStorage } from '../testing/FakeStorage'

describe('LocalStorageThemeStore', () => {
  it('returns the default theme when nothing is saved', () => {
    const store = new LocalStorageThemeStore(new FakeStorage())
    expect(store.load()).toBe('midnight')
  })

  it('returns the saved theme', () => {
    const storage = new FakeStorage()
    new LocalStorageThemeStore(storage).save('mocha')
    expect(new LocalStorageThemeStore(storage).load()).toBe('mocha')
  })

  it('returns the default theme when the saved one does not exist', () => {
    const storage = new FakeStorage()
    storage.setItem('visor-logs.theme', 'grafito')
    expect(new LocalStorageThemeStore(storage).load()).toBe('midnight')
  })
})
