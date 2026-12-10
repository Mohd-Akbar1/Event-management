import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  ArrowUpRight,
  Calendar,
  CalendarCheck,
  CalendarPlus,
  Clock,
  ExternalLink,
  Layers,
  TrendingUp,
  Users,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { eventService } from '@/services/eventService'
import { registrationService } from '@/services/registrationService'
import { formatDate, isUpcomingEvent } from '@/utils/formatters'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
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
import { DashboardSkeleton } from '@/components/common/PageSkeleton'

export function DashboardPage() {
  const { organization } = useAuth()
  const navigate = useNavigate()
  const [events, setEvents] = useState([])
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    async function load() {
      if (!organization) return
      setLoading(true)
      const [evts, regs] = await Promise.all([
        eventService.listByOrganization(organization.id),
        registrationService.listByOrganization(organization.id),
      ])
      if (active) {
        setEvents(evts)
        setRegistrations(regs)
        setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [organization])

  const eventMap = useMemo(() => new Map(events.map((e) => [e.id, e])), [events])

  const regCountByEvent = useMemo(() => {
    const counts = {}
    for (const r of registrations) {
      if (r.status === 'confirmed') {
        counts[r.eventId] = (counts[r.eventId] || 0) + 1
      }
    }
    return counts
  }, [registrations])

  const upcomingEvents = useMemo(
    () => events.filter((e) => isUpcomingEvent(e.date)),
    [events]
  )
  const pastEvents = useMemo(
    () => events.filter((e) => !isUpcomingEvent(e.date)),
    [events]
  )
  const activeEventsCount = useMemo(
    () => events.filter((e) => e.status === 'published').length,
    [events]
  )

  const chartData = useMemo(() => {
    const grouped = {}
    for (const r of registrations) {
      const d = new Date(r.registeredAt)
      const sortKey = d.toISOString().slice(0, 10)
      const label = formatDate(r.registeredAt, 'MMM d')
      if (!grouped[sortKey]) {
        grouped[sortKey] = { label, sortKey, registrations: 0 }
      }
      grouped[sortKey].registrations += 1
    }
    const sorted = Object.values(grouped).sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    if (sorted.length === 0) {
      return [
        { label: 'Dec 1', registrations: 0 },
        { label: 'Dec 4', registrations: 0 },
        { label: 'Dec 8', registrations: 0 },
      ]
    }
    return sorted.slice(-10)
  }, [registrations])

  if (loading) {
    return <DashboardSkeleton />
  }

  const statCards = [
    {
      label: 'Total Events',
      value: events.length,
      helper: `${upcomingEvents.length} upcoming • ${pastEvents.length} past`,
      icon: Layers,
      iconBg: 'bg-[#6758E8]/10 text-[#6758E8]',
    },
    {
      label: 'Active Events',
      value: activeEventsCount,
      helper: 'Published & accepting visitors',
      icon: CalendarCheck,
      iconBg: 'bg-[#16A34A]/10 text-[#16A34A]',
    },
    {
      label: 'Total Registrations',
      value: registrations.length,
      helper: 'Across all organization events',
      icon: Users,
      iconBg: 'bg-[#F59E0B]/12 text-[#D97706]',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#202438]">Dashboard</h1>
          <p className="mt-0.5 text-sm text-[#777F91]">
            Welcome back, <span className="font-medium text-[#202438]">{organization?.name}</span>.
            Here&apos;s your event performance overview.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="outline" onClick={() => navigate('/events')}>
            View All Events
          </Button>
          <Button onClick={() => navigate('/events/create')}>
            <CalendarPlus className="h-4 w-4" />
            Create New Event
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statCards.map((stat) => (
          <Card key={stat.label} className="transition-shadow hover:shadow-md">
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#777F91]">
                  {stat.label}
                </p>
                <p className="mt-2 text-3xl font-bold text-[#202438]">{stat.value}</p>
                <p className="mt-1 text-xs text-[#777F91]">{stat.helper}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.iconBg}`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle>Registrations Over Time</CardTitle>
              <CardDescription>Daily participant signups across your events</CardDescription>
            </div>
            <Badge variant="default" className="gap-1">
              <TrendingUp className="h-3 w-3" />
              Live Trend
            </Badge>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6758E8" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#6758E8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F6" vertical={false} />
                  <XAxis
                    dataKey="label"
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
                  <RechartsTooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #E5E7EB',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="registrations"
                    name="Registrations"
                    stroke="#6758E8"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#regGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4 flex flex-col justify-between">
          <CardHeader>
            <CardTitle>Quick Launch</CardTitle>
            <CardDescription>Jump right into building your next event</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="rounded-xl bg-[#171C35] p-4 text-white">
              <p className="text-xs font-medium text-slate-300">Event Creation Wizard</p>
              <p className="mt-1 text-sm font-semibold">
                Set up landing page, form fields &amp; free tickets in 6 steps.
              </p>
              <Button
                size="sm"
                className="mt-3 w-full bg-[#6758E8] hover:bg-[#5747D6]"
                onClick={() => navigate('/events/create')}
              >
                <CalendarPlus className="h-4 w-4" />
                Create New Event
              </Button>
            </div>

            {events[0] && (
              <div className="rounded-xl border border-gray-200 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#777F91] uppercase">
                    Featured Event
                  </span>
                  <StatusBadge status={events[0].status} />
                </div>
                <p className="text-sm font-semibold text-[#202438] truncate">{events[0].name}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => navigate(`/events/${events[0].id}/builder`)}
                  >
                    Page Builder
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => navigate(`/events/${events[0].id}/registrations`)}
                  >
                    Manage
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Upcoming Events</CardTitle>
              <CardDescription>Events scheduled from today onwards</CardDescription>
            </div>
            <Link
              to="/events"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#6758E8] hover:underline"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent>
            {upcomingEvents.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No upcoming events"
                description="Create your first event to start building a landing page and collecting registrations."
                action={
                  <Button size="sm" onClick={() => navigate('/events/create')}>
                    <CalendarPlus className="h-4 w-4" />
                    Create Event
                  </Button>
                }
              />
            ) : (
              <div className="space-y-3">
                {upcomingEvents.slice(0, 4).map((evt) => (
                  <div
                    key={evt.id}
                    className="flex flex-col gap-3 rounded-xl border border-gray-100 bg-[#F9FAFC] p-3 transition-colors hover:border-[#6758E8]/30 hover:bg-white sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={evt.bannerUrl}
                        alt={evt.name}
                        className="h-14 w-20 shrink-0 rounded-lg object-cover border border-gray-200/70"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/events/${evt.id}/registrations`}
                            className="truncate text-sm font-semibold text-[#202438] hover:text-[#6758E8]"
                          >
                            {evt.name}
                          </Link>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#777F91]">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5" />
                            {formatDate(evt.date)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            {regCountByEvent[evt.id] || 0} registered
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <StatusBadge status={evt.status} />
                      {evt.status === 'published' && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          asChild
                          title="Open Public Event Page"
                        >
                          <Link to={`/event/${evt.slug}`} target="_blank">
                            <ExternalLink className="h-3.5 w-3.5 text-[#777F91]" />
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Past Events</CardTitle>
            <CardDescription>Completed or archived events</CardDescription>
          </CardHeader>
          <CardContent>
            {pastEvents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-gray-200 py-10 text-center text-xs text-[#777F91]">
                No past events recorded yet.
              </div>
            ) : (
              <div className="space-y-3">
                {pastEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-3 hover:bg-gray-50/70 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={evt.bannerUrl}
                        alt={evt.name}
                        className="h-11 w-14 shrink-0 rounded-lg object-cover grayscale-[20%]"
                      />
                      <div className="min-w-0">
                        <Link
                          to={`/events/${evt.id}/registrations`}
                          className="block truncate text-sm font-semibold text-[#202438] hover:text-[#6758E8]"
                        >
                          {evt.name}
                        </Link>
                        <p className="mt-0.5 flex items-center gap-2 text-xs text-[#777F91]">
                          <Clock className="h-3 w-3" />
                          {formatDate(evt.date)} • {regCountByEvent[evt.id] || 0} attendees
                        </p>
                      </div>
                    </div>
                    <StatusBadge status={evt.status} />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Registrations</CardTitle>
            <CardDescription>Latest participants who reserved seats</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/registrations')}>
            All Registrations
          </Button>
        </CardHeader>
        <CardContent>
          {registrations.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No registrations yet"
              description="Once you publish an event, participant registrations will appear here in real time."
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Participant Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Ticket Category</TableHead>
                  <TableHead>Registration Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrations.slice(0, 6).map((reg) => {
                  const evt = eventMap.get(reg.eventId)
                  return (
                    <TableRow key={reg.id}>
                      <TableCell className="font-medium text-[#202438]">
                        {reg.participantName}
                      </TableCell>
                      <TableCell className="text-[#777F91]">{reg.participantEmail}</TableCell>
                      <TableCell>
                        {evt ? (
                          <Link
                            to={`/events/${evt.id}/registrations`}
                            className="font-medium text-[#6758E8] hover:underline"
                          >
                            {evt.name}
                          </Link>
                        ) : (
                          'Event'
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{reg.ticketCategoryName}</Badge>
                      </TableCell>
                      <TableCell className="text-[#777F91]">
                        {formatDate(reg.registeredAt, 'MMM d, yyyy')}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
