import { formatDate } from './formatters'

function escapeCsvCell(value) {
  const str = Array.isArray(value) ? value.join('; ') : String(value ?? '')
  const sanitized = str.replace(/"/g, '""')
  return `"${sanitized}"`
}

export function exportParticipantsToCsv(eventName, participants) {
  const dynamicKeys = Array.from(
    new Set(participants.flatMap((p) => Object.keys(p.answers || {})))
  )

  const headers = [
    'Registration ID',
    'Participant Name',
    'Email',
    'Phone',
    'Ticket Category',
    'Status',
    'Registered At',
    ...dynamicKeys,
  ]

  const rows = participants.map((p) => [
    p.registrationId,
    p.participantName,
    p.participantEmail,
    p.participantPhone,
    p.ticketCategoryName,
    p.status,
    formatDate(p.registeredAt, 'yyyy-MM-dd HH:mm'),
    ...dynamicKeys.map((key) => p.answers?.[key] ?? ''),
  ])

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const safeName = eventName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  link.setAttribute('href', url)
  link.setAttribute('download', `${safeName}-participants.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
