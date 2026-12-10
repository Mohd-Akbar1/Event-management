import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Calendar, CheckCircle2, Mail, MapPin, Ticket } from 'lucide-react'
import { eventService } from '@/services/eventService'
import { registrationService } from '@/services/registrationService'
import { formatDate, formatTimeRange } from '@/utils/formatters'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function RegistrationSuccessPage() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  const regCode = searchParams.get('reg') || ''

  const [event, setEvent] = useState(null)
  const [registration, setRegistration] = useState(null)

  useEffect(() => {
    async function load() {
      const [evt, reg] = await Promise.all([
        slug ? eventService.getPublicBySlug(slug) : Promise.resolve(null),
        regCode ? registrationService.getByRegistrationCode(regCode) : Promise.resolve(null),
      ])
      setEvent(evt)
      setRegistration(reg)
    }
    load()
  }, [slug, regCode])

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <Card className="overflow-hidden border-gray-200 shadow-lg">
        <div className="bg-[#171C35] px-6 py-8 text-center text-white">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-md">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Registration Successful!</h1>
          <p className="mt-1.5 text-sm text-slate-300">
            Your free seat has been reserved. Keep your Registration ID handy for check-in.
          </p>
        </div>

        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="rounded-xl border border-[#6758E8]/25 bg-[#6758E8]/6 p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#777F91]">
              Unique Registration ID
            </p>
            <p className="mt-1 font-mono text-2xl font-extrabold tracking-wider text-[#6758E8]">
              {registration?.registrationId || regCode || 'EF-CONFIRMED'}
            </p>
          </div>

          <div className="space-y-3 rounded-xl border border-gray-200 p-4 text-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#777F91]">Event</p>
                <p className="font-bold text-[#202438]">{event?.name || 'EventFlow Event'}</p>
              </div>
              {registration && (
                <Badge variant="default" className="gap-1">
                  <Ticket className="h-3 w-3" />
                  {registration.ticketCategoryName}
                </Badge>
              )}
            </div>

            {event && (
              <div className="flex flex-wrap gap-4 border-t border-gray-100 pt-3 text-xs text-[#777F91]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#6758E8]" />
                  {formatDate(event.date)} • {formatTimeRange(event.startTime, event.endTime)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#6758E8]" />
                  {event.venue}
                </span>
              </div>
            )}
          </div>

          {registration && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#777F91]">
                Participant Details
              </p>
              <div className="grid grid-cols-1 gap-2 rounded-xl bg-[#F5F6FA] p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[#777F91]">Full Name</span>
                  <p className="mt-0.5 font-semibold text-[#202438]">
                    {registration.participantName}
                  </p>
                </div>
                <div>
                  <span className="text-[#777F91]">Email Address</span>
                  <p className="mt-0.5 font-semibold text-[#202438]">
                    {registration.participantEmail}
                  </p>
                </div>
                <div>
                  <span className="text-[#777F91]">Phone Number</span>
                  <p className="mt-0.5 font-semibold text-[#202438]">
                    {registration.participantPhone}
                  </p>
                </div>
                <div>
                  <span className="text-[#777F91]">Registered On</span>
                  <p className="mt-0.5 font-semibold text-[#202438]">
                    {formatDate(registration.registeredAt, 'MMM dd, yyyy • h:mm a')}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            <Mail className="h-4 w-4 shrink-0" />
            <span>
              A confirmation summary has been recorded for{' '}
              <strong>{registration?.participantEmail || 'your email'}</strong>.
            </span>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-between pt-2">
            <Button variant="outline" asChild>
              <Link to={slug ? `/event/${slug}` : '/'}>
                <ArrowLeft className="h-4 w-4" />
                Back to Event
              </Link>
            </Button>
            <Button asChild>
              <Link to={slug ? `/event/${slug}/register` : '/'}>
                Register Another Attendee
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
