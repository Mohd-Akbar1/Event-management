import { createDefaultLandingPageConfig } from './mockData'
import { initializeMockDatabase, readStorage, STORAGE_KEYS, writeStorage } from './storage'

export const builderService = {
  async getConfig(eventId, fallbackEvent) {
    initializeMockDatabase()
    const pages = readStorage(STORAGE_KEYS.LANDING_PAGES, {})
    if (pages[eventId]) {
      return {
        ...pages[eventId],
        sections: [...pages[eventId].sections].sort((a, b) => a.order - b.order),
      }
    }
    const events = readStorage(STORAGE_KEYS.EVENTS, [])
    const evt = fallbackEvent || events.find((e) => e.id === eventId)
    if (!evt) {
      throw new Error('Event not found for landing page configuration.')
    }
    const generated = createDefaultLandingPageConfig(evt)
    pages[eventId] = generated
    writeStorage(STORAGE_KEYS.LANDING_PAGES, pages)
    return generated
  },

  async saveConfig(eventId, config) {
    initializeMockDatabase()
    const pages = readStorage(STORAGE_KEYS.LANDING_PAGES, {})
    const normalized = {
      ...config,
      eventId,
      sections: config.sections.map((s, index) => ({ ...s, order: index })),
      updatedAt: new Date().toISOString(),
    }
    pages[eventId] = normalized
    writeStorage(STORAGE_KEYS.LANDING_PAGES, pages)
    return normalized
  },
}
