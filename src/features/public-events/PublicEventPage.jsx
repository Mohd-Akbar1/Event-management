import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CalendarOff } from 'lucide-react'
import { eventService } from '@/services/eventService'
import { builderService } from '@/services/builderService'
import { ticketService } from '@/services/ticketService'
import { LandingPageRenderer } from '@/features/landing-page-builder/LandingPageRenderer'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export function PublicEventPage() {
  const { slug } = useParams()
  const navigate = useNavigate()

  const [event, setEvent] = useState(null)
  const [config, setConfig] = useState(null)
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!slug) return
    async function load() {
      setLoading(true)
      const evt = await eventService.getPublicBySlug(slug)
      if (!evt) {
        setEvent(null)
        setLoading(false)
        return
      }
      const [pageCfg, tktList] = await Promise.all([
        builderService.getConfig(evt.id, evt),
        ticketService.listByEvent(evt.id),
      ])
      setEvent(evt)
      setConfig(pageCfg)
      setTickets(tktList)
      setLoading(false)
    }
    load()
  }, [slug])

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 p-6">
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    )
  }

  if (!event || !config || event.status === 'draft' || event.status === 'cancelled') {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#6758E8]/10 text-[#6758E8]">
          <CalendarOff className="h-7 w-7" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-[#202438]">
          {!event ? 'Event not found' : 'This event is not publicly active'}
        </h1>
        <p className="mt-2 text-sm text-[#777F91]">
          {!event
            ? 'The public event link may be incorrect or has been removed.'
            : 'The organizer has not published this event yet or has cancelled it.'}
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Button asChild>
            <Link to="/login">Organizer Login</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/event/techfest-2027">Explore Featured Event</Link>
          </Button>
        </div>
      </div>
    )
  }

  const handleRegisterClick = (ticketId) => {
    if (event.status === 'closed') return
    const query = ticketId ? `?ticket=${encodeURIComponent(ticketId)}` : ''
    navigate(`/event/${event.slug}/register${query}`)
  }

  return (
    <div>
      {event.status === 'closed' && (
        <div className="bg-amber-500 px-4 py-2.5 text-center text-xs font-semibold text-white">
          Registrations for this event are currently closed.
        </div>
      )}
      <LandingPageRenderer
        event={event}
        config={config}
        tickets={tickets}
        onRegisterClick={handleRegisterClick}
      />
    </div>
  )
}
