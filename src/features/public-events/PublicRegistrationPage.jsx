import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Calendar, CheckCircle2, MapPin, Ticket } from 'lucide-react'
import { toast } from 'sonner'
import { eventService } from '@/services/eventService'
import { formBuilderService } from '@/services/formBuilderService'
import { ticketService } from '@/services/ticketService'
import { registrationService } from '@/services/registrationService'
import { formatDate, formatTimeRange } from '@/utils/formatters'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/utils/cn'

export function PublicRegistrationPage() {
  const { slug } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const [event, setEvent] = useState(null)
  const [formConfig, setFormConfig] = useState(null)
  const [tickets, setTickets] = useState([])
  const [selectedTicketId, setSelectedTicketId] = useState('')
  const [answers, setAnswers] = useState({})
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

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
      const [form, tktList] = await Promise.all([
        formBuilderService.getForm(evt.id),
        ticketService.listByEvent(evt.id),
      ])
      setEvent(evt)
      setFormConfig(form)
      setTickets(tktList)

      const preselected = searchParams.get('ticket')
      const validPre = tktList.find(
        (t) => t.id === preselected && ticketService.isTicketAvailable(t).available
      )
      const firstAvailable = tktList.find((t) => ticketService.isTicketAvailable(t).available)
      setSelectedTicketId(validPre?.id || firstAvailable?.id || '')

      const initialAnswers = {}
      for (const field of form.fields) {
        initialAnswers[field.name] = field.type === 'checkbox' ? [] : ''
      }
      setAnswers(initialAnswers)
      setLoading(false)
    }
    load()
  }, [slug, searchParams])

  const anyTicketAvailable = useMemo(
    () => tickets.some((t) => ticketService.isTicketAvailable(t).available),
    [tickets]
  )

  const setFieldValue = (name, value) => {
    setAnswers((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev }
        delete copy[name]
        return copy
      })
    }
  }

  const toggleCheckboxOption = (fieldName, option, checked) => {
    const current = Array.isArray(answers[fieldName]) ? answers[fieldName] : []
    const next = checked ? [...current, option] : current.filter((item) => item !== option)
    setFieldValue(fieldName, next)
  }

  const validateForm = () => {
    if (!formConfig) return false
    const nextErrors = {}

    if (!selectedTicketId) {
      nextErrors._ticket = 'Please select an available ticket category.'
    }

    for (const field of formConfig.fields) {
      const val = answers[field.name]
      const isEmpty = Array.isArray(val)
        ? val.length === 0
        : String(val ?? '').trim() === ''

      if (field.required && isEmpty) {
        nextErrors[field.name] = `${field.label} is required.`
        continue
      }

      if (!isEmpty && field.type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!emailRegex.test(String(val))) {
          nextErrors[field.name] = 'Please enter a valid email address.'
        }
      }

      if (!isEmpty && field.type === 'phone') {
        const phoneRegex = /^[+\d\s()-]{7,20}$/
        if (!phoneRegex.test(String(val))) {
          nextErrors[field.name] = 'Please enter a valid phone number.'
        }
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const extractParticipantIdentity = (fields) => {
    const findBy = (predicate) => {
      const match = fields.find(predicate)
      return match ? String(answers[match.name] || '').trim() : ''
    }

    const name =
      findBy((f) => f.name.toLowerCase().includes('name') || f.label.toLowerCase().includes('name')) ||
      findBy((f) => f.type === 'short_text') ||
      'Event Participant'

    const email =
      findBy((f) => f.type === 'email') ||
      findBy((f) => f.label.toLowerCase().includes('email')) ||
      'participant@example.com'

    const phone =
      findBy((f) => f.type === 'phone') ||
      findBy((f) => f.label.toLowerCase().includes('phone')) ||
      'N/A'

    return { name, email, phone }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!event || !formConfig) return
    if (!validateForm()) {
      toast.error('Please fix the highlighted form errors before submitting.')
      return
    }

    setSubmitting(true)
    try {
      const { name, email, phone } = extractParticipantIdentity(formConfig.fields)
      const registration = await registrationService.submitPublicRegistration({
        eventId: event.id,
        ticketCategoryId: selectedTicketId,
        participantName: name,
        participantEmail: email,
        participantPhone: phone,
        answers,
      })

      toast.success('Registration confirmed!')
      navigate(`/event/${event.slug}/success?reg=${encodeURIComponent(registration.registrationId)}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to complete registration')
    } finally {
      setSubmitting(false)
    }
  }

  const renderField = (field) => {
    const val = answers[field.name]
    const err = errors[field.name]

    return (
      <div key={field.id} className="space-y-1.5">
        <Label htmlFor={field.id} className="text-sm font-medium text-[#202438]">
          {field.label}
          {field.required && <span className="ml-1 text-[#EF4444]">*</span>}
        </Label>

        {field.type === 'long_text' && (
          <Textarea
            id={field.id}
            value={String(val ?? '')}
            onChange={(e) => setFieldValue(field.name, e.target.value)}
            placeholder={field.placeholder}
          />
        )}

        {field.type === 'dropdown' && (
          <Select value={String(val ?? '')} onValueChange={(v) => setFieldValue(field.name, v)}>
            <SelectTrigger id={field.id}>
              <SelectValue placeholder={field.placeholder || 'Select an option'} />
            </SelectTrigger>
            <SelectContent>
              {(field.options || []).map((opt, idx) => (
                <SelectItem key={idx} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}

        {field.type === 'radio' && (
          <RadioGroup
            value={String(val ?? '')}
            onValueChange={(v) => setFieldValue(field.name, v)}
            className="space-y-2 pt-1"
          >
            {(field.options || []).map((opt, idx) => (
              <label key={idx} className="flex items-center gap-2 text-sm cursor-pointer">
                <RadioGroupItem value={opt} />
                <span>{opt}</span>
              </label>
            ))}
          </RadioGroup>
        )}

        {field.type === 'checkbox' && (
          <div className="space-y-2 pt-1">
            {(field.options || []).map((opt, idx) => {
              const selectedArr = Array.isArray(val) ? val : []
              const checked = selectedArr.includes(opt)
              return (
                <label key={idx} className="flex items-center gap-2 text-sm cursor-pointer">
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(c) => toggleCheckboxOption(field.name, opt, Boolean(c))}
                  />
                  <span>{opt}</span>
                </label>
              )
            })}
          </div>
        )}

        {['short_text', 'email', 'phone', 'number', 'date'].includes(field.type) && (
          <Input
            id={field.id}
            type={
              field.type === 'email'
                ? 'email'
                : field.type === 'phone'
                  ? 'tel'
                  : field.type === 'number'
                    ? 'number'
                    : field.type === 'date'
                      ? 'date'
                      : 'text'
            }
            value={String(val ?? '')}
            onChange={(e) => setFieldValue(field.name, e.target.value)}
            placeholder={field.placeholder}
          />
        )}

        {err && <p className="text-xs text-[#EF4444]">{err}</p>}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 p-6">
        <Skeleton className="h-32 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    )
  }

  if (!event || !formConfig || event.status !== 'published') {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#202438]">Registrations Unavailable</h1>
        <p className="mt-2 text-sm text-[#777F91]">
          This event is currently not accepting public registrations.
        </p>
        <Button asChild className="mt-5">
          <Link to={event ? `/event/${event.slug}` : '/login'}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12 space-y-6">
      <Link
        to={`/event/${event.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#777F91] hover:text-[#6758E8]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {event.name}
      </Link>

      <Card className="overflow-hidden">
        <div className="bg-[#171C35] p-6 text-white">
          <Badge className="bg-[#6758E8] text-white border-none mb-2">
            {event.category} • Free Registration
          </Badge>
          <h1 className="text-2xl font-bold">{event.name}</h1>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#9B90FF]" />
              {formatDate(event.date)} • {formatTimeRange(event.startTime, event.endTime)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#9B90FF]" />
              {event.venue}
            </span>
          </div>
        </div>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Ticket className="h-4 w-4 text-[#6758E8]" />
              1. Select Ticket Category
            </CardTitle>
            <CardDescription>
              All tickets are free. Choose one tier to reserve your seat.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!anyTicketAvailable && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                All ticket categories are currently sold out or past their registration deadline.
              </div>
            )}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {tickets.map((tkt) => {
                const avail = ticketService.isTicketAvailable(tkt)
                const remaining = ticketService.getRemainingSeats(tkt)
                const selected = selectedTicketId === tkt.id
                return (
                  <button
                    key={tkt.id}
                    type="button"
                    disabled={!avail.available}
                    onClick={() => setSelectedTicketId(tkt.id)}
                    className={cn(
                      'flex flex-col justify-between rounded-xl border p-4 text-left transition-all',
                      selected
                        ? 'border-[#6758E8] bg-[#6758E8]/6 ring-2 ring-[#6758E8]/20 cursor-pointer'
                        : avail.available
                          ? 'border-gray-200 hover:border-[#6758E8]/50 cursor-pointer'
                          : 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#202438]">{tkt.name}</p>
                        <p className="mt-1 text-xs text-[#777F91]">{tkt.description}</p>
                      </div>
                      {selected && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6758E8]" />}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2.5 text-xs">
                      <span className="font-semibold text-[#6758E8]">FREE</span>
                      <span
                        className={cn(
                          'font-medium',
                          avail.available ? 'text-[#16A34A]' : 'text-[#EF4444]'
                        )}
                      >
                        {avail.available ? `${remaining} seats remaining` : avail.reason}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
            {errors._ticket && <p className="text-xs text-[#EF4444]">{errors._ticket}</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">2. {formConfig.title}</CardTitle>
            <CardDescription>{formConfig.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {formConfig.fields.map((field) => renderField(field))}

            <div className="pt-3">
              <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={submitting || !anyTicketAvailable}
              >
                {submitting ? 'Confirming Registration...' : 'Complete Free Registration'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
