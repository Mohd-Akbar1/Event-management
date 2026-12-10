import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  Calendar,
  CalendarPlus,
  ClipboardList,
  Edit3,
  ExternalLink,
  Globe,
  LayoutGrid,
  LayoutTemplate,
  List,
  MapPin,
  MoreHorizontal,
  Search,
  Ticket,
  Trash2,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { eventService } from '@/services/eventService'
import { registrationService } from '@/services/registrationService'
import { formatDate } from '@/utils/formatters'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Skeleton } from '@/components/ui/skeleton'

const CATEGORIES = [
  'all',
  'Conference',
  'Workshop',
  'Hackathon',
  'Webinar',
  'Cultural',
  'Networking',
  'Meetup',
]

export function EventsListPage() {
  const { organization } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [events, setEvents] = useState([])
  const [regCounts, setRegCounts] = useState({})
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('grid')
  const [search, setSearch] = useState(() => searchParams.get('q') || '')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const q = searchParams.get('q')
    if (q !== null) setSearch(q)
  }, [searchParams])

  useEffect(() => {
    let active = true
    async function load() {
      if (!organization) return
      setLoading(true)
      const [evts, regs] = await Promise.all([
        eventService.listByOrganization(organization.id),
        registrationService.listByOrganization(organization.id),
      ])
      const counts = {}
      for (const r of regs) {
        if (r.status === 'confirmed') {
          counts[r.eventId] = (counts[r.eventId] || 0) + 1
        }
      }
      if (active) {
        setEvents(evts)
        setRegCounts(counts)
        setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [organization])

  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      const q = search.trim().toLowerCase()
      const matchesSearch =
        !q ||
        evt.name.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q) ||
        evt.category.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'all' || evt.status === statusFilter
      const matchesCat = categoryFilter === 'all' || evt.category === categoryFilter
      return matchesSearch && matchesStatus && matchesCat
    })
  }, [events, search, statusFilter, categoryFilter])

  const handleTogglePublish = async (evt) => {
    const nextStatus = evt.status === 'published' ? 'draft' : 'published'
    const updated = await eventService.updateStatus(evt.id, nextStatus)
    setEvents((prev) => prev.map((e) => (e.id === evt.id ? updated : e)))
    toast.success(
      nextStatus === 'published'
        ? `"${evt.name}" is now live at /event/${evt.slug}`
        : `"${evt.name}" moved back to Draft`
    )
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    await eventService.deleteEvent(deleteTarget.id)
    setEvents((prev) => prev.filter((e) => e.id !== deleteTarget.id))
    toast.success(`Deleted "${deleteTarget.name}"`)
    setDeleting(false)
    setDeleteTarget(null)
  }

  const renderEventActions = (evt) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Event actions">
          <MoreHorizontal className="h-4 w-4 text-[#777F91]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem onClick={() => navigate(`/events/${evt.id}/registrations`)}>
          <Users className="h-4 w-4 text-[#6758E8]" />
          <span>View Registrations</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate(`/events/${evt.id}/builder`)}>
          <LayoutTemplate className="h-4 w-4 text-[#6758E8]" />
          <span>Landing Page Builder</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate(`/events/${evt.id}/form-builder`)}>
          <ClipboardList className="h-4 w-4 text-[#6758E8]" />
          <span>Registration Form</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate(`/events/${evt.id}/tickets`)}>
          <Ticket className="h-4 w-4 text-[#6758E8]" />
          <span>Ticket Categories</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate(`/events/${evt.id}/edit`)}>
          <Edit3 className="h-4 w-4 text-[#777F91]" />
          <span>Edit Event Details</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleTogglePublish(evt)}>
          <Globe className="h-4 w-4 text-[#16A34A]" />
          <span>{evt.status === 'published' ? 'Unpublish Event' : 'Publish Event'}</span>
        </DropdownMenuItem>
        {evt.status === 'published' && (
          <DropdownMenuItem onClick={() => window.open(`/event/${evt.slug}`, '_blank')}>
            <ExternalLink className="h-4 w-4 text-[#777F91]" />
            <span>Open Public Page</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => setDeleteTarget(evt)}
          className="text-[#EF4444] focus:text-[#EF4444]"
        >
          <Trash2 className="h-4 w-4" />
          <span>Delete Event</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#202438]">My Events</h1>
          <p className="mt-0.5 text-sm text-[#777F91]">
            Manage your event landing pages, forms, tickets, and publishing status.
          </p>
        </div>
        <Button onClick={() => navigate('/events/create')}>
          <CalendarPlus className="h-4 w-4" />
          Create Event
        </Button>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F91]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by event name or venue..."
                className="pl-9"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1 self-end rounded-lg border border-gray-200 bg-[#F5F6FA] p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-[#202438] shadow-2xs'
                  : 'text-[#777F91] hover:text-[#202438]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-[#202438] shadow-2xs'
                  : 'text-[#777F91] hover:text-[#202438]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-80 rounded-xl" />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={events.length === 0 ? 'No events created yet' : 'No matching events'}
          description={
            events.length === 0
              ? 'Launch your first event with our step-by-step creation wizard.'
              : 'Try clearing or adjusting your search query and filters.'
          }
          action={
            events.length === 0 ? (
              <Button onClick={() => navigate('/events/create')}>
                <CalendarPlus className="h-4 w-4" />
                Create Event
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setSearch('')
                  setStatusFilter('all')
                  setCategoryFilter('all')
                }}
              >
                Reset Filters
              </Button>
            )
          }
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredEvents.map((evt) => (
            <Card key={evt.id} className="group overflow-hidden transition-all hover:shadow-md flex flex-col">
              <div className="relative h-44 overflow-hidden bg-[#171C35]">
                <img
                  src={evt.bannerUrl}
                  alt={evt.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div className="absolute left-3 top-3 flex items-center gap-2">
                  <StatusBadge status={evt.status} />
                </div>
                <div className="absolute right-3 top-3">
                  <Badge variant="secondary" className="bg-white/90 text-[#202438] backdrop-blur-xs">
                    {evt.category}
                  </Badge>
                </div>
              </div>

              <CardContent className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/events/${evt.id}/registrations`}
                      className="text-base font-bold text-[#202438] hover:text-[#6758E8] line-clamp-1"
                    >
                      {evt.name}
                    </Link>
                    {renderEventActions(evt)}
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-[#777F91]">
                    <p className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#6758E8]" />
                      <span>
                        {formatDate(evt.date)} • {evt.startTime}
                      </span>
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#6758E8]" />
                      <span className="truncate">{evt.venue}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Users className="h-3.5 w-3.5 shrink-0 text-[#6758E8]" />
                      <span>
                        <strong className="text-[#202438]">{regCounts[evt.id] || 0}</strong>{' '}
                        registrations
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3.5">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 flex-1 text-xs"
                    onClick={() => navigate(`/events/${evt.id}/builder`)}
                  >
                    <LayoutTemplate className="h-3.5 w-3.5" />
                    Builder
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 flex-1 text-xs"
                    onClick={() => navigate(`/events/${evt.id}/registrations`)}
                  >
                    <Users className="h-3.5 w-3.5" />
                    Manage
                  </Button>
                  <Button
                    size="sm"
                    variant={evt.status === 'published' ? 'secondary' : 'default'}
                    className="h-8 text-xs px-3"
                    onClick={() => handleTogglePublish(evt)}
                  >
                    {evt.status === 'published' ? 'Unpublish' : 'Publish'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Venue</TableHead>
                <TableHead>Registrations</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEvents.map((evt) => (
                <TableRow key={evt.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img
                        src={evt.bannerUrl}
                        alt={evt.name}
                        className="h-10 w-14 rounded-md object-cover shrink-0"
                      />
                      <div>
                        <Link
                          to={`/events/${evt.id}/registrations`}
                          className="font-semibold text-[#202438] hover:text-[#6758E8]"
                        >
                          {evt.name}
                        </Link>
                        <p className="text-xs text-[#777F91]">{evt.category}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-[#777F91]">{formatDate(evt.date)}</TableCell>
                  <TableCell className="max-w-[200px] truncate text-xs text-[#777F91]">
                    {evt.venue}
                  </TableCell>
                  <TableCell className="font-semibold text-[#202438]">
                    {regCounts[evt.id] || 0}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={evt.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs"
                        onClick={() => handleTogglePublish(evt)}
                      >
                        {evt.status === 'published' ? 'Unpublish' : 'Publish'}
                      </Button>
                      {renderEventActions(evt)}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete event permanently?"
        description={`This will delete "${deleteTarget?.name}", its landing page, registration form, tickets, and participant records.`}
        confirmLabel="Delete Event"
        isLoading={deleting}
        onConfirm={handleDelete}
      />
    </div>
  )
}
