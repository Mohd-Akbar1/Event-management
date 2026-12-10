import { createDefaultFormConfig } from './mockData'
import { initializeMockDatabase, readStorage, STORAGE_KEYS, writeStorage } from './storage'

export const formBuilderService = {
  async getForm(eventId) {
    initializeMockDatabase()
    const forms = readStorage(STORAGE_KEYS.FORMS, {})
    if (forms[eventId]) {
      return {
        ...forms[eventId],
        fields: [...forms[eventId].fields].sort((a, b) => a.order - b.order),
      }
    }
    const generated = createDefaultFormConfig(eventId)
    forms[eventId] = generated
    writeStorage(STORAGE_KEYS.FORMS, forms)
    return generated
  },

  async saveForm(eventId, config) {
    initializeMockDatabase()
    const forms = readStorage(STORAGE_KEYS.FORMS, {})
    const normalized = {
      ...config,
      eventId,
      fields: config.fields.map((f, index) => ({ ...f, order: index })),
      updatedAt: new Date().toISOString(),
    }
    forms[eventId] = normalized
    writeStorage(STORAGE_KEYS.FORMS, forms)
    return normalized
  },
}
