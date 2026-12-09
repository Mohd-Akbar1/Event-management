import { generateId } from '@/utils/formatters'
import { createLogoPlaceholder } from '@/utils/placeholderImages'
import {
  getStoredSession,
  initializeMockDatabase,
  readStorage,
  STORAGE_KEYS,
  writeStorage,
} from './storage'

function sanitizeOrganization(org) {
  const { password: _removed, ...rest } = org
  return rest
}

export const authService = {
  getCurrentSession() {
    initializeMockDatabase()
    return getStoredSession()
  },

  async login(payload) {
    initializeMockDatabase()
    const orgs = readStorage(STORAGE_KEYS.ORGANIZATIONS, [])
    const matched = orgs.find(
      (o) =>
        o.email.toLowerCase() === payload.email.trim().toLowerCase() &&
        o.password === payload.password
    )

    if (!matched) {
      throw new Error('Invalid email or password. Try demo@eventflow.io / Password123!')
    }

    const expiryDays = payload.rememberMe ? 30 : 1
    const expiresAt = new Date(Date.now() + expiryDays * 86400000).toISOString()

    const session = {
      token: `mock-jwt-${generateId('tok')}`,
      organization: sanitizeOrganization(matched),
      rememberMe: payload.rememberMe,
      expiresAt,
    }
    writeStorage(STORAGE_KEYS.SESSION, session)
    return session
  },

  async registerOrganization(payload) {
    initializeMockDatabase()
    const orgs = readStorage(STORAGE_KEYS.ORGANIZATIONS, [])
    const exists = orgs.some(
      (o) => o.email.toLowerCase() === payload.email.trim().toLowerCase()
    )
    if (exists) {
      throw new Error('An organization with this email address already exists.')
    }

    const initials = payload.name
      .split(/\s+/)
      .map((w) => w[0] || '')
      .join('')
      .slice(0, 2)

    const newOrg = {
      id: generateId('org'),
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      password: payload.password,
      logoUrl: payload.logoUrl || createLogoPlaceholder(initials || 'EF'),
      description: payload.description.trim(),
      createdAt: new Date().toISOString(),
    }

    writeStorage(STORAGE_KEYS.ORGANIZATIONS, [...orgs, newOrg])

    const session = {
      token: `mock-jwt-${generateId('tok')}`,
      organization: sanitizeOrganization(newOrg),
      rememberMe: true,
      expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
    }
    writeStorage(STORAGE_KEYS.SESSION, session)
    return session
  },

  async updateOrganizationProfile(organizationId, updates) {
    const orgs = readStorage(STORAGE_KEYS.ORGANIZATIONS, [])
    const idx = orgs.findIndex((o) => o.id === organizationId)
    if (idx === -1) {
      throw new Error('Organization not found.')
    }

    const updatedOrg = { ...orgs[idx], ...updates }
    orgs[idx] = updatedOrg
    writeStorage(STORAGE_KEYS.ORGANIZATIONS, orgs)

    const currentSession = getStoredSession()
    const nextSession = {
      token: currentSession?.token || `mock-jwt-${generateId('tok')}`,
      organization: sanitizeOrganization(updatedOrg),
      rememberMe: currentSession?.rememberMe ?? true,
      expiresAt: currentSession?.expiresAt || new Date(Date.now() + 86400000).toISOString(),
    }
    writeStorage(STORAGE_KEYS.SESSION, nextSession)
    return nextSession
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION)
  },
}
