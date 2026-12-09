import axios from 'axios'

const SESSION_KEY = 'eventflow_session'

/**
 * Configured Axios client prepared for future NestJS + PostgreSQL backend integration.
 * Replace localStorage service adapters with direct calls to `apiClient` when connecting the server.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`
      }
    }
  } catch {
    // Ignore malformed session in interceptor
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem(SESSION_KEY)
    }
    return Promise.reject(error)
  }
)

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    PROFILE: '/auth/me',
  },
  EVENTS: {
    LIST: '/events',
    CREATE: '/events',
    DETAIL: (id) => `/events/${id}`,
    PUBLIC_BY_SLUG: (slug) => `/public/events/${slug}`,
  },
  BUILDER: {
    GET: (eventId) => `/events/${eventId}/landing-page`,
    SAVE: (eventId) => `/events/${eventId}/landing-page`,
  },
  FORM_BUILDER: {
    GET: (eventId) => `/events/${eventId}/form`,
    SAVE: (eventId) => `/events/${eventId}/form`,
  },
  TICKETS: {
    LIST: (eventId) => `/events/${eventId}/tickets`,
    CREATE: (eventId) => `/events/${eventId}/tickets`,
    UPDATE: (eventId, ticketId) => `/events/${eventId}/tickets/${ticketId}`,
    DELETE: (eventId, ticketId) => `/events/${eventId}/tickets/${ticketId}`,
  },
  REGISTRATIONS: {
    LIST: (eventId) => `/events/${eventId}/registrations`,
    PUBLIC_REGISTER: (slug) => `/public/events/${slug}/register`,
  },
}
