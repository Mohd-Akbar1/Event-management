import { generateId, slugify } from '@/utils/formatters'
import { createBannerPlaceholder, createLogoPlaceholder } from '@/utils/placeholderImages'
import {
  createDefaultFormConfig,
  createDefaultLandingPageConfig,
  createDefaultTickets,
} from './mockData'
import { initializeMockDatabase, readStorage, STORAGE_KEYS, writeStorage } from './storage'

function makeUniqueSlug(baseName, existingEvents, ignoreId) {
  const base = slugify(baseName) || 'event'
  let candidate = base
  let counter = 1
  while (existingEvents.some((e) => e.slug === candidate && e.id !== ignoreId)) {
    candidate = `${base}-${counter}`
    counter += 1
  }
  return candidate
}

export const eventService = {
  async listByOrganization(organizationId) {
    initializeMockDatabase()
    const events = readStorage(STORAGE_KEYS.EVENTS, [])
    return events
      .filter((e) => e.organizationId === organizationId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  },

  async getById(eventId, organizationId) {
    initializeMockDatabase()
    const events = readStorage(STORAGE_KEYS.EVENTS, [])
    const found = events.find((e) => e.id === eventId)
    if (!found) return null
    if (organizationId && found.organizationId !== organizationId) return null
    return found
  },

  async getPublicBySlug(slug) {
    initializeMockDatabase()
    const events = readStorage(STORAGE_KEYS.EVENTS, [])
    return events.find((e) => e.slug === slug) || null
  },


  async createFromWizard(payload) {
    initializeMockDatabase()
    const events = readStorage(STORAGE_KEYS.EVENTS, [])
    const eventId = generateId('evt')
    const slug = makeUniqueSlug(payload.name, events)
    const now = new Date().toISOString()

    const totalCapacity = payload.tickets.reduce((acc, t) => acc + Number(t.quantity || 0), 0)

    const newEvent = {
      id: eventId,
      organizationId: payload.organizationId,
      slug,
      name: payload.name.trim(),
      description: payload.description.trim(),
      category: payload.category,
      date: payload.date,
      startTime: payload.startTime,
      endTime: payload.endTime,
      mode: payload.mode,
      venue: payload.venue.trim(),
      meetingLink: payload.meetingLink?.trim(),
      organizerName: payload.organizerName.trim(),
      contactEmail: payload.contactEmail.trim(),
      contactPhone: payload.contactPhone.trim(),
      bannerUrl: payload.bannerUrl || createBannerPlaceholder(payload.name),
      logoUrl: payload.logoUrl || createLogoPlaceholder(payload.name.slice(0, 2)),
      status: payload.status,
      maxRegistrations: totalCapacity || 200,
      createdAt: now,
      updatedAt: now,
    }

    writeStorage(STORAGE_KEYS.EVENTS, [newEvent, ...events])

    const pages = readStorage(STORAGE_KEYS.LANDING_PAGES, {})
    const defaultPage = createDefaultLandingPageConfig(newEvent, payload.template)
    if (payload.primaryColor) {
      defaultPage.primaryColor = payload.primaryColor
      defaultPage.sections = defaultPage.sections.map((s) => ({
        ...s,
        style: { ...s.style, accentColor: payload.primaryColor },
      }))
    }
    pages[eventId] = defaultPage
    writeStorage(STORAGE_KEYS.LANDING_PAGES, pages)

    const forms = readStorage(STORAGE_KEYS.FORMS, {})
    const defaultForm = createDefaultFormConfig(eventId)
    forms[eventId] = {
      ...defaultForm,
      fields:
        payload.customFields.length > 0
          ? payload.customFields.map((f, idx) => ({ ...f, order: idx }))
          : defaultForm.fields,
    }
    writeStorage(STORAGE_KEYS.FORMS, forms)

    const existingTickets = readStorage(STORAGE_KEYS.TICKETS, [])
    const newTickets =
      payload.tickets.length > 0
        ? payload.tickets.map((t) => ({
            ...t,
            id: generateId('tkt'),
            eventId,
            registeredCount: 0,
          }))
        : createDefaultTickets(eventId, payload.date)
    writeStorage(STORAGE_KEYS.TICKETS, [...existingTickets, ...newTickets])

    return newEvent
  },

  async updateEvent(eventId, updates) {
    initializeMockDatabase()
    const events = readStorage(STORAGE_KEYS.EVENTS, [])
    const idx = events.findIndex((e) => e.id === eventId)
    if (idx === -1) throw new Error('Event not found')

    const nextSlug =
      updates.name && updates.name !== events[idx].name
        ? makeUniqueSlug(updates.name, events, eventId)
        : events[idx].slug

    const updated = {
      ...events[idx],
      ...updates,
      slug: updates.slug || nextSlug,
      updatedAt: new Date().toISOString(),
    }
    events[idx] = updated
    writeStorage(STORAGE_KEYS.EVENTS, events)
    return updated
  },

  async updateStatus(eventId, status) {
    return this.updateEvent(eventId, { status })
  },

  async deleteEvent(eventId) {
    initializeMockDatabase()
    const events = readStorage(STORAGE_KEYS.EVENTS, [])
    writeStorage(
      STORAGE_KEYS.EVENTS,
      events.filter((e) => e.id !== eventId)
    )

    const pages = readStorage(STORAGE_KEYS.LANDING_PAGES, {})
    delete pages[eventId]
    writeStorage(STORAGE_KEYS.LANDING_PAGES, pages)

    const forms = readStorage(STORAGE_KEYS.FORMS, {})
    delete forms[eventId]
    writeStorage(STORAGE_KEYS.FORMS, forms)

    const tickets = readStorage(STORAGE_KEYS.TICKETS, [])
    writeStorage(
      STORAGE_KEYS.TICKETS,
      tickets.filter((t) => t.eventId !== eventId)
    )

    const regs = readStorage(STORAGE_KEYS.REGISTRATIONS, [])
    writeStorage(
      STORAGE_KEYS.REGISTRATIONS,
      regs.filter((r) => r.eventId !== eventId)
    )
  },
}
