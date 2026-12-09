import { format, parseISO, isValid } from 'date-fns'

export function formatDate(dateStr, pattern = 'MMM dd, yyyy') {
  if (!dateStr) return 'TBD'
  try {
    const parsed = parseISO(dateStr)
    if (isValid(parsed)) {
      return format(parsed, pattern)
    }
    const fallback = new Date(dateStr)
    return isValid(fallback) ? format(fallback, pattern) : dateStr
  } catch {
    return dateStr
  }
}

export function formatTimeRange(startTime, endTime) {
  if (!startTime) return 'Time TBD'
  const formatSingle = (t) => {
    const [hStr, mStr] = t.split(':')
    const h = Number(hStr)
    const m = Number(mStr)
    if (Number.isNaN(h) || Number.isNaN(m)) return t
    const period = h >= 12 ? 'PM' : 'AM'
    const hour12 = h % 12 === 0 ? 12 : h % 12
    return `${hour12}:${String(m).padStart(2, '0')} ${period}`
  }
  return endTime ? `${formatSingle(startTime)} – ${formatSingle(endTime)}` : formatSingle(startTime)
}

export function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function generateId(prefix = 'id') {
  const random = Math.random().toString(36).substring(2, 8)
  const ts = Date.now().toString(36)
  return `${prefix}_${ts}_${random}`
}

export function generateRegistrationCode() {
  const year = new Date().getFullYear()
  const randomNum = Math.floor(100000 + Math.random() * 900000)
  return `EF-${year}-${randomNum}`
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('Failed to read image file'))
    reader.readAsDataURL(file)
  })
}

export function isUpcomingEvent(dateStr) {
  if (!dateStr) return true
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const eventDate = new Date(dateStr)
  return eventDate >= today
}
