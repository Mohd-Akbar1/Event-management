import {
  INITIAL_EVENTS,
  INITIAL_FORMS,
  INITIAL_LANDING_PAGES,
  INITIAL_ORGANIZATIONS,
  INITIAL_REGISTRATIONS,
  INITIAL_TICKETS,
} from './mockData'

export const STORAGE_KEYS = {
  INITIALIZED: 'eventflow_db_initialized_v1',
  SESSION: 'eventflow_session',
  ORGANIZATIONS: 'eventflow_organizations',
  EVENTS: 'eventflow_events',
  LANDING_PAGES: 'eventflow_landing_pages',
  FORMS: 'eventflow_registration_forms',
  TICKETS: 'eventflow_tickets',
  REGISTRATIONS: 'eventflow_registrations',
}

export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

export function initializeMockDatabase() {
  const isInitialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED)
  if (isInitialized) return

  writeStorage(STORAGE_KEYS.ORGANIZATIONS, INITIAL_ORGANIZATIONS)
  writeStorage(STORAGE_KEYS.EVENTS, INITIAL_EVENTS)
  writeStorage(STORAGE_KEYS.LANDING_PAGES, INITIAL_LANDING_PAGES)
  writeStorage(STORAGE_KEYS.FORMS, INITIAL_FORMS)
  writeStorage(STORAGE_KEYS.TICKETS, INITIAL_TICKETS)
  writeStorage(STORAGE_KEYS.REGISTRATIONS, INITIAL_REGISTRATIONS)
  localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true')
}

export function getStoredSession() {
  const session = readStorage(STORAGE_KEYS.SESSION, null)
  if (!session) return null
  if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
    localStorage.removeItem(STORAGE_KEYS.SESSION)
    return null
  }
  return session
}
