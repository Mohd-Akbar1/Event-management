import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowLeft,
  Ban,
  ClipboardList,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  Globe,
  LayoutTemplate,
  Search,
  Ticket,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { eventService } from '@/services/eventService'
import { registrationService } from '@/services/registrationService'
import { ticketService } from '@/services/ticketService'
import { exportParticipantsToCsv } from '@/utils/csvExport'
import { formatDate } from '@/utils/formatters'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { DashboardSkeleton } from '@/components/common/PageSkeleton'

export function EventManagementPage() {
  const { id } = useParams()
  const { organization } = useAuth()
  const navigate = useNavigate()

  const [event, setEvent] = useState(null)
  const [tickets, setTickets] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [ticketFilter, setTicketFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')
  const [selectedParticipant, setSelectedParticipant] = useState(null)
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false)

  useEffect(() => {
    if (!id || !organization) return
    async function load() {
      setLoading(true)
      const evt = await eventService.getById(id, organization.id)
      if (!evt) {
        toast.error('Event not found')
        navigate('/events')
        return
      }
      const [tktList, regList] = await Promise.all([
        ticketService.listByEvent(evt.id),
        registrationService.listByEvent(evt.id),
      ])
      setEvent(evt)
      setTickets(tktList)
      setRegistrations(regList)
      setLoading(false)
    }
    load()
  }, [id, organization, navigate])

  const filteredParticipants = useMemo(() => {
    return registrations.filter((r) => {
      const q = search.trim().toLowerCase()
      const matchesQuery =
        !q ||
        r.participantName.toLowerCase().includes(q) ||
        r.participantEmail.toLowerCase().includes(q) ||
        r.participantPhone.toLowerCase().includes(q) ||
        r.registrationId.toLowerCase().includes(q)

      const matchesTicket = ticketFilter === 'all' || r.ticketCategoryId === ticketFilter
      const matchesDate = !dateFilter || r.registeredAt.slice(0, 10) === dateFilter

      return matchesQuery && matchesTicket && matchesDate
    })
  }, [registrations, search, ticketFilter, dateFilter])

  const totalCapacity = useMemo(
    () => tickets.reduce((acc, t) => acc + t.quantity, 0),
    [tickets]
  )
  const totalSeatsRemaining = useMemo(
    () => tickets.reduce((acc, t) => acc + ticketService.getRemainingSeats(t), 0),
    [tickets]
  )

  const ticketChartData = useMemo(
    () =>
      tickets.map((t) => ({
        name: t.name,
        registered: t.registeredCount,
        remaining: ticketService.getRemainingSeats(t),
      })),
    [tickets]
  )

  const handleTogglePublish = async () => {
    if (!event) return
    const nextStatus = event.status === 'published' ? 'draft' : 'published'
    const updated = await eventService.updateStatus(event.id, nextStatus)
    setEvent(updated)
    toast.success(
      nextStatus === 'published'
        ? `Event published! Public URL: /event/${updated.slug}`
        : 'Event unpublished (moved to Draft).'
    )
  }

  const handleCloseRegistrations = async () => {
    if (!event) return
    const updated = await eventService.updateStatus(event.id, 'closed')
    setEvent(updated)
    setCloseConfirmOpen(false)
    toast.success('Registrations closed for this event.')
  }

  const handleCopyPublicLink = () => {
    if (!event) return
    const url = `${window.location.origin}/event/${event.slug}`
    navigator.clipboard?.writeText(url)
    toast.success('Public event link copied to clipboard!')
  }

  if (loading || !event) {
    return <DashboardSkeleton />
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 shrink-0"
              onClick={() => navigate('/events')}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-bold text-[#202438]">{event.name}</h1>
                <StatusBadge status={event.status} />
              </div>
              <p className="mt-1 text-xs text-[#777F91]">
                {formatDate(event.date)} • {event.venue} • Public URL:{' '}
                <code className="rounded bg-[#F5F6FA] px-1.5 py-0.5 text-[#6758E8]">
                  /event/{event.slug}
                </code>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant="outline" onClick={handleCopyPublicLink}>
              <Copy className="h-3.5 w-3.5" />
              Copy Link
            </Button>
            {event.status === 'published' && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.open(`/event/${event.slug}`, '_blank')}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Public Page
              </Button>
            )}
            <Button
              size="sm"
              variant={event.status === 'published' ? 'secondary' : 'default'}
              onClick={handleTogglePublish}
            >
              <Globe className="h-3.5 w-3.5" />
              {event.status === 'published' ? 'Unpublish' : 'Publish Event'}
            </Button>
            {event.status !== 'closed' && (
              <Button
                size="sm"
                variant="outline"
                className="text-[#EF4444] hover:text-[#EF4444]"
                onClick={() => setCloseConfirmOpen(true)}
              >
                <Ban className="h-3.5 w-3.5" />
                Close Registrations
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/events/${event.id}/edit`)}
          >
            <Edit3 className="h-3.5 w-3.5 text-[#6758E8]" />
            Edit Event Details
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/events/${event.id}/builder`)}
          >
            <LayoutTemplate className="h-3.5 w-3.5 text-[#6758E8]" />
            Edit Landing Page
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/events/${event.id}/form-builder`)}
          >
            <ClipboardList className="h-3.5 w-3.5 text-[#6758E8]" />
            Edit Form Fields
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/events/${event.id}/tickets`)}
          >
            <Ticket className="h-3.5 w-3.5 text-[#6758E8]" />
            Edit Ticket Categories
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase text-[#777F91]">Total Registrations</p>
              <p className="mt-1.5 text-3xl font-bold text-[#202438]">{registrations.length}</p>
              <p className="mt-1 text-xs text-[#777F91]">Confirmed participants</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#6758E8]/10 text-[#6758E8]">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase text-[#777F91]">Seats Remaining</p>
              <p className="mt-1.5 text-3xl font-bold text-[#16A34A]">{totalSeatsRemaining}</p>
              <p className="mt-1 text-xs text-[#777F91]">Out of {totalCapacity} total seats</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#16A34A]/10 text-[#16A34A]">
              <Ticket className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase text-[#777F91]">Fill Rate</p>
              <p className="mt-1.5 text-3xl font-bold text-[#202438]">
                {totalCapacity > 0
                  ? Math.round(((totalCapacity - totalSeatsRemaining) / totalCapacity) * 100)
                  : 0}
                %
              </p>
              <p className="mt-1 text-xs text-[#777F91]">
                Across {tickets.length} ticket categories
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F59E0B]/12 text-[#D97706]">
              <Globe className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Registrations by Ticket Category</CardTitle>
            <CardDescription>Claimed vs remaining seats per ticket tier</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ticketChartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F6" vertical={false} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#777F91', fontSize: 12 }}
                  />
                  <YAxis
                    allowDecimals={false}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#777F91', fontSize: 12 }}
                  />
                  <RechartsTooltip />
                  <Bar dataKey="registered" name="Registered" fill="#6758E8" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="remaining" name="Remaining" fill="#E2E5EF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Ticket Category Breakdown</CardTitle>
            <CardDescription>Live capacity across free tiers</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            {tickets.map((t) => {
              const rem = ticketService.getRemainingSeats(t)
              const pct =
                t.quantity > 0 ? Math.min(100, Math.round((t.registeredCount / t.quantity) * 100)) : 0
              return (
                <div key={t.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#202438]">{t.name}</span>
                    <span className="text-[#777F91]">
                      {t.registeredCount} registered • {rem} left
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#EEF0F6]">
                    <div className="h-full rounded-full bg-[#6758E8]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Registered Participants</CardTitle>
            <CardDescription>
              Search, filter, inspect dynamic responses, or export to CSV
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            disabled={filteredParticipants.length === 0}
            onClick={() => {
              exportParticipantsToCsv(event.name, filteredParticipants)
              toast.success('Exported participants CSV')
            }}
          >
            <Download className="h-4 w-4" />
            Export CSV ({filteredParticipants.length})
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F91]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email, phone, or registration ID..."
                className="pl-9"
              />
            </div>

            <Select value={ticketFilter} onValueChange={setTicketFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="All Ticket Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Ticket Categories</SelectItem>
                {tickets.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full sm:w-44"
              aria-label="Filter by registration date"
            />
            {(search || ticketFilter !== 'all' || dateFilter) && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch('')
                  setTicketFilter('all')
                  setDateFilter('')
                }}
              >
                Clear
              </Button>
            )}
          </div>

          {filteredParticipants.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No matching participants"
              description={
                registrations.length === 0
                  ? 'Share your public event page to begin collecting registrations.'
                  : 'Try adjusting your search or filter criteria.'
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Registration ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Ticket Category</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredParticipants.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="font-mono text-xs font-semibold text-[#6758E8]">
                      {p.registrationId}
                    </TableCell>
                    <TableCell className="font-medium text-[#202438]">{p.participantName}</TableCell>
                    <TableCell className="text-[#777F91]">{p.participantEmail}</TableCell>
                    <TableCell className="text-[#777F91]">{p.participantPhone}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{p.ticketCategoryName}</Badge>
                    </TableCell>
                    <TableCell className="text-xs text-[#777F91]">
                      {formatDate(p.registeredAt, 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" onClick={() => setSelectedParticipant(p)}>
                        <Eye className="h-4 w-4 text-[#6758E8]" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selectedParticipant)}
        onOpenChange={(open) => !open && setSelectedParticipant(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Participant Details</DialogTitle>
            <DialogDescription>
              Registration ID: {selectedParticipant?.registrationId}
            </DialogDescription>
          </DialogHeader>
          {selectedParticipant && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#F5F6FA] p-4 text-xs">
                <div>
                  <p className="text-[#777F91]">Name</p>
                  <p className="mt-0.5 font-semibold text-[#202438]">
                    {selectedParticipant.participantName}
                  </p>
                </div>
                <div>
                  <p className="text-[#777F91]">Ticket Tier</p>
                  <p className="mt-0.5 font-semibold text-[#6758E8]">
                    {selectedParticipant.ticketCategoryName}
                  </p>
                </div>
                <div>
                  <p className="text-[#777F91]">Email</p>
                  <p className="mt-0.5 font-medium text-[#202438]">
                    {selectedParticipant.participantEmail}
                  </p>
                </div>
                <div>
                  <p className="text-[#777F91]">Phone</p>
                  <p className="mt-0.5 font-medium text-[#202438]">
                    {selectedParticipant.participantPhone}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#777F91]">
                  Submitted Form Responses
                </p>
                <div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
                  {Object.entries(selectedParticipant.answers || {}).map(([key, val]) => (
                    <div key={key} className="flex items-start justify-between gap-4 px-3.5 py-2.5 text-xs">
                      <span className="font-medium text-[#777F91] capitalize">
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span className="text-right font-medium text-[#202438]">
                        {Array.isArray(val) ? val.join(', ') : String(val || '—')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={closeConfirmOpen}
        onOpenChange={setCloseConfirmOpen}
        title="Close event registrations?"
        description="Visitors will still see the event status as closed and will no longer be able to submit new registrations."
        confirmLabel="Close Registrations"
        onConfirm={handleCloseRegistrations}
      />
    </div>
  )
}
