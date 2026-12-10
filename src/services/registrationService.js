import { generateId, generateRegistrationCode } from '@/utils/formatters'
import { initializeMockDatabase, readStorage, STORAGE_KEYS, writeStorage } from './storage'
import { ticketService } from './ticketService'

export const registrationService = {
  async listByEvent(eventId) {
    initializeMockDatabase()
    const regs = readStorage(STORAGE_KEYS.REGISTRATIONS, [])
    return regs
      .filter((r) => r.eventId === eventId)
      .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime())
  },

  async listByOrganization(organizationId) {
    initializeMockDatabase()
    const events = readStorage(STORAGE_KEYS.EVENTS, [])
    const orgEventIds = new Set(
      events.filter((e) => e.organizationId === organizationId).map((e) => e.id)
    )
    const regs = readStorage(STORAGE_KEYS.REGISTRATIONS, [])
    return regs
      .filter((r) => orgEventIds.has(r.eventId))
      .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime())
  },

  async getByRegistrationCode(registrationId) {
    initializeMockDatabase()
    const regs = readStorage(STORAGE_KEYS.REGISTRATIONS, [])
    return regs.find((r) => r.registrationId === registrationId) || null
  },

  async submitPublicRegistration(payload) {
    initializeMockDatabase()
    const events = readStorage(STORAGE_KEYS.EVENTS, [])
    const event = events.find((e) => e.id === payload.eventId)
    if (!event) {
      throw new Error('Event could not be found.')
    }
    if (event.status !== 'published') {
      throw new Error('Registrations are currently closed for this event.')
    }

    const tickets = readStorage(STORAGE_KEYS.TICKETS, [])
    const ticketIndex = tickets.findIndex(
      (t) => t.id === payload.ticketCategoryId && t.eventId === payload.eventId
    )
    if (ticketIndex === -1) {
      throw new Error('Selected ticket category was not found.')
    }

    const selectedTicket = tickets[ticketIndex]
    const availability = ticketService.isTicketAvailable(selectedTicket)
    if (!availability.available) {
      throw new Error(
        `Ticket "${selectedTicket.name}" is unavailable (${availability.reason}).`
      )
    }

    const regs = readStorage(STORAGE_KEYS.REGISTRATIONS, [])
    const duplicate = regs.some(
      (r) =>
        r.eventId === payload.eventId &&
        r.status === 'confirmed' &&
        r.participantEmail.toLowerCase() === payload.participantEmail.trim().toLowerCase()
    )
    if (duplicate) {
      throw new Error('This email address is already registered for this event.')
    }

    tickets[ticketIndex] = {
      ...selectedTicket,
      registeredCount: selectedTicket.registeredCount + 1,
    }
    writeStorage(STORAGE_KEYS.TICKETS, tickets)

    const created = {
      id: generateId('reg'),
      registrationId: generateRegistrationCode(),
      eventId: payload.eventId,
      ticketCategoryId: selectedTicket.id,
      ticketCategoryName: selectedTicket.name,
      participantName: payload.participantName.trim(),
      participantEmail: payload.participantEmail.trim().toLowerCase(),
      participantPhone: payload.participantPhone.trim(),
      answers: payload.answers,
      status: 'confirmed',
      registeredAt: new Date().toISOString(),
    }

    writeStorage(STORAGE_KEYS.REGISTRATIONS, [created, ...regs])
    return created
  },
}
