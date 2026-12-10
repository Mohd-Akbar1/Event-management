import { generateId } from '@/utils/formatters'
import { initializeMockDatabase, readStorage, STORAGE_KEYS, writeStorage } from './storage'

export const ticketService = {
  async listByEvent(eventId) {
    initializeMockDatabase()
    const tickets = readStorage(STORAGE_KEYS.TICKETS, [])
    return tickets.filter((t) => t.eventId === eventId)
  },

  async create(eventId, payload) {
    initializeMockDatabase()
    const tickets = readStorage(STORAGE_KEYS.TICKETS, [])
    const created = {
      ...payload,
      id: generateId('tkt'),
      eventId,
      registeredCount: 0,
    }
    writeStorage(STORAGE_KEYS.TICKETS, [...tickets, created])
    return created
  },

  async update(ticketId, updates) {
    initializeMockDatabase()
    const tickets = readStorage(STORAGE_KEYS.TICKETS, [])
    const idx = tickets.findIndex((t) => t.id === ticketId)
    if (idx === -1) throw new Error('Ticket category not found')

    const nextQuantity =
      updates.quantity !== undefined ? updates.quantity : tickets[idx].quantity
    if (nextQuantity < tickets[idx].registeredCount) {
      throw new Error(
        `Capacity cannot be lower than existing registrations (${tickets[idx].registeredCount}).`
      )
    }

    const updated = { ...tickets[idx], ...updates }
    tickets[idx] = updated
    writeStorage(STORAGE_KEYS.TICKETS, tickets)
    return updated
  },

  async remove(ticketId) {
    initializeMockDatabase()
    const tickets = readStorage(STORAGE_KEYS.TICKETS, [])
    const target = tickets.find((t) => t.id === ticketId)
    if (target && target.registeredCount > 0) {
      throw new Error('Cannot delete a ticket category that already has registered participants.')
    }
    writeStorage(
      STORAGE_KEYS.TICKETS,
      tickets.filter((t) => t.id !== ticketId)
    )
  },

  getRemainingSeats(ticket) {
    return Math.max(0, ticket.quantity - ticket.registeredCount)
  },

  isTicketAvailable(ticket) {
    if (!ticket.isActive) {
      return { available: false, reason: 'Inactive' }
    }
    if (ticket.registeredCount >= ticket.quantity) {
      return { available: false, reason: 'Sold Out' }
    }
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (ticket.registrationStartDate) {
      const start = new Date(ticket.registrationStartDate)
      if (today < start) {
        return { available: false, reason: 'Opens soon' }
      }
    }
    if (ticket.registrationEndDate) {
      const end = new Date(ticket.registrationEndDate)
      end.setHours(23, 59, 59, 999)
      if (today > end) {
        return { available: false, reason: 'Registration ended' }
      }
    }
    return { available: true }
  },
}
