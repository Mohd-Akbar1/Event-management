import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Eye, Search, Users } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { eventService } from '@/services/eventService'
import { registrationService } from '@/services/registrationService'
import { exportParticipantsToCsv } from '@/utils/csvExport'
import { formatDate } from '@/utils/formatters'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { EmptyState } from '@/components/common/EmptyState'
import { Skeleton } from '@/components/ui/skeleton'

export function AllRegistrationsPage() {
  const { organization } = useAuth()
  const [events, setEvents] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [eventFilter, setEventFilter] = useState('all')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    if (!organization) return
    async function load() {
      setLoading(true)
      const [evts, regs] = await Promise.all([
        eventService.listByOrganization(organization.id),
        registrationService.listByOrganization(organization.id),
      ])
      setEvents(evts)
      setRegistrations(regs)
      setLoading(false)
    }
    load()
  }, [organization])

  const eventMap = useMemo(() => new Map(events.map((e) => [e.id, e])), [events])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return registrations.filter((r) => {
      const matchesEvent = eventFilter === 'all' || r.eventId === eventFilter
      const matchesQ =
        !q ||
        r.participantName.toLowerCase().includes(q) ||
        r.participantEmail.toLowerCase().includes(q) ||
        r.participantPhone.toLowerCase().includes(q) ||
        r.registrationId.toLowerCase().includes(q)
      return matchesEvent && matchesQ
    })
  }, [registrations, eventFilter, search])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#202438]">All Registrations</h1>
          <p className="mt-0.5 text-sm text-[#777F91]">
            Cross-event directory of every participant registered with {organization?.name}.
          </p>
        </div>
        <Button
          variant="outline"
          disabled={filtered.length === 0}
          onClick={() => {
            exportParticipantsToCsv(organization?.name || 'eventflow', filtered)
            toast.success('Exported registrations CSV')
          }}
        >
          <Download className="h-4 w-4" />
          Export CSV ({filtered.length})
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F91]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by participant name, email, phone, or registration ID..."
                className="pl-9"
              />
            </div>

            <Select value={eventFilter} onValueChange={setEventFilter}>
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue placeholder="All Events" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                {events.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <Skeleton className="h-64 rounded-xl" />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No registrations found"
              description="Try clearing your filters or publish an event to collect registrations."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reg ID</TableHead>
                  <TableHead>Participant</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Ticket</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((reg) => {
                  const evt = eventMap.get(reg.eventId)
                  return (
                    <TableRow key={reg.id}>
                      <TableCell className="font-mono text-xs font-semibold text-[#6758E8]">
                        {reg.registrationId}
                      </TableCell>
                      <TableCell>
                        <p className="font-medium text-[#202438]">{reg.participantName}</p>
                        <p className="text-xs text-[#777F91]">{reg.participantEmail}</p>
                      </TableCell>
                      <TableCell>
                        {evt ? (
                          <Link
                            to={`/events/${evt.id}/registrations`}
                            className="text-xs font-semibold text-[#6758E8] hover:underline"
                          >
                            {evt.name}
                          </Link>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{reg.ticketCategoryName}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-[#777F91]">
                        {formatDate(reg.registeredAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost" onClick={() => setSelected(reg)}>
                          <Eye className="h-4 w-4 text-[#6758E8]" />
                          Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{selected?.participantName}</DialogTitle>
            <DialogDescription>
              {selected?.registrationId} • {selected?.ticketCategoryName}
            </DialogDescription>
          </DialogHeader>
          {selected && (
            <div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
              {Object.entries(selected.answers || {}).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 px-3.5 py-2.5 text-xs">
                  <span className="text-[#777F91] capitalize">{k.replace(/_/g, ' ')}</span>
                  <span className="font-medium text-[#202438] text-right">
                    {Array.isArray(v) ? v.join(', ') : String(v || '—')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
