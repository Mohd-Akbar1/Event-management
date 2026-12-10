import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  Eye,
  Globe,
  ImagePlus,
  LayoutTemplate,
  MapPin,
  Plus,
  Save,
  Sparkles,
  Ticket,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { eventService } from '@/services/eventService'
import { builderService } from '@/services/builderService'
import { formBuilderService } from '@/services/formBuilderService'
import { ticketService } from '@/services/ticketService'
import { formatDate, generateId, readFileAsDataUrl } from '@/utils/formatters'
import {
  createBannerPlaceholder,
  createLogoPlaceholder,
  DEFAULT_BANNER_PRESETS,
} from '@/utils/placeholderImages'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { cn } from '@/utils/cn'

const WIZARD_STEPS = [
  { id: 1, title: 'Basic Info', desc: 'Name, date & category' },
  { id: 2, title: 'Location & Media', desc: 'Venue, contact & images' },
  { id: 3, title: 'Landing Page', desc: 'Template & theme' },
  { id: 4, title: 'Registration Form', desc: 'Participant fields' },
  { id: 5, title: 'Ticket Categories', desc: 'Free seats & dates' },
  { id: 6, title: 'Review & Publish', desc: 'Verify & launch' },
]

const CATEGORIES = [
  'Conference',
  'Workshop',
  'Hackathon',
  'Webinar',
  'Cultural',
  'Networking',
  'Meetup',
]

const TEMPLATES = [
  {
    id: 'modern-tech',
    name: 'Modern Tech Summit',
    tagline: 'Bold dark hero with crisp speaker cards & interactive agenda.',
    previewBg: 'from-[#171C35] to-[#312E81]',
    accent: '#6758E8',
  },
  {
    id: 'editorial-summit',
    name: 'Editorial Conference',
    tagline: 'Balanced executive typography with structured multi-track highlights.',
    previewBg: 'from-[#1E1B4B] to-[#4338CA]',
    accent: '#4F46E5',
  },
  {
    id: 'minimal-clean',
    name: 'Minimal Clean',
    tagline: 'Streamlined high-contrast layout focused on fast registration.',
    previewBg: 'from-[#0F172A] to-[#334155]',
    accent: '#0F172A',
  },
]

export function EventWizardPage() {
  const { id } = useParams()
  const isEditMode = Boolean(id)
  const { organization } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [maxReachedStep, setMaxReachedStep] = useState(isEditMode ? 6 : 1)
  const [saving, setSaving] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('Conference')
  const [date, setDate] = useState('2027-03-20')
  const [startTime, setStartTime] = useState('09:30')
  const [endTime, setEndTime] = useState('17:00')

  const [mode, setMode] = useState('offline')
  const [venue, setVenue] = useState('')
  const [meetingLink, setMeetingLink] = useState('')
  const [organizerName, setOrganizerName] = useState(organization?.name || '')
  const [contactEmail, setContactEmail] = useState(organization?.email || '')
  const [contactPhone, setContactPhone] = useState(organization?.phone || '')
  const [bannerUrl, setBannerUrl] = useState(DEFAULT_BANNER_PRESETS[0].url)
  const [logoUrl, setLogoUrl] = useState(organization?.logoUrl || '')

  const [template, setTemplate] = useState('modern-tech')
  const [primaryColor, setPrimaryColor] = useState('#6758E8')

  const [fields, setFields] = useState([
    {
      id: generateId('fld'),
      type: 'short_text',
      label: 'Full Name',
      name: 'fullName',
      placeholder: 'Enter your full name',
      required: true,
      order: 0,
    },
    {
      id: generateId('fld'),
      type: 'email',
      label: 'Email Address',
      name: 'email',
      placeholder: 'you@example.com',
      required: true,
      order: 1,
    },
    {
      id: generateId('fld'),
      type: 'phone',
      label: 'Phone Number',
      name: 'phone',
      placeholder: '+1 (555) 000-0000',
      required: true,
      order: 2,
    },
    {
      id: generateId('fld'),
      type: 'short_text',
      label: 'Organization / College',
      name: 'organization',
      placeholder: 'Company or University',
      required: false,
      order: 3,
    },
  ])
  const [newFieldLabel, setNewFieldLabel] = useState('')
  const [newFieldType, setNewFieldType] = useState('short_text')

  const [tickets, setTickets] = useState([
    {
      name: 'General Admission',
      description: 'Standard free entry to all sessions.',
      quantity: 200,
      registrationStartDate: '2026-12-08',
      registrationEndDate: '2027-03-19',
      isActive: true,
    },
    {
      name: 'Student Pass',
      description: 'Complimentary seat for students & researchers.',
      quantity: 100,
      registrationStartDate: '2026-12-08',
      registrationEndDate: '2027-03-19',
      isActive: true,
    },
    {
      name: 'VIP Pass',
      description: 'Priority seating & speaker lounge access.',
      quantity: 40,
      registrationStartDate: '2026-12-08',
      registrationEndDate: '2027-03-19',
      isActive: true,
    },
  ])

  useEffect(() => {
    if (!id || !organization) return
    async function loadExisting() {
      const existing = await eventService.getById(id, organization.id)
      if (!existing) {
        toast.error('Event not found')
        navigate('/events')
        return
      }
      setName(existing.name)
      setDescription(existing.description)
      setCategory(existing.category)
      setDate(existing.date)
      setStartTime(existing.startTime)
      setEndTime(existing.endTime)
      setMode(existing.mode)
      setVenue(existing.venue)
      setMeetingLink(existing.meetingLink || '')
      setOrganizerName(existing.organizerName)
      setContactEmail(existing.contactEmail)
      setContactPhone(existing.contactPhone)
      setBannerUrl(existing.bannerUrl)
      setLogoUrl(existing.logoUrl)

      const [pageCfg, formCfg, existingTickets] = await Promise.all([
        builderService.getConfig(existing.id, existing),
        formBuilderService.getForm(existing.id),
        ticketService.listByEvent(existing.id),
      ])
      setTemplate(pageCfg.template)
      setPrimaryColor(pageCfg.primaryColor)
      setFields(formCfg.fields)
      setTickets(
        existingTickets.map((t) => ({
          id: t.id,
          name: t.name,
          description: t.description,
          quantity: t.quantity,
          registrationStartDate: t.registrationStartDate,
          registrationEndDate: t.registrationEndDate,
          isActive: t.isActive,
        }))
      )
    }
    loadExisting()
  }, [id, organization, navigate])

  const validateStep = (targetStep) => {
    if (targetStep === 1) {
      if (name.trim().length < 3) {
        toast.error('Please enter an event name (at least 3 characters).')
        return false
      }
      if (description.trim().length < 10) {
        toast.error('Please enter an event description (at least 10 characters).')
        return false
      }
      if (!date || !startTime || !endTime) {
        toast.error('Please specify event date, start time, and end time.')
        return false
      }
    }
    if (targetStep === 2) {
      if (!venue.trim()) {
        toast.error('Please provide a venue or online platform location.')
        return false
      }
      if (!contactEmail.includes('@')) {
        toast.error('Please provide a valid contact email.')
        return false
      }
    }
    if (targetStep === 4) {
      if (fields.length === 0) {
        toast.error('Add at least one registration form field.')
        return false
      }
    }
    if (targetStep === 5) {
      if (tickets.length === 0) {
        toast.error('Add at least one ticket category.')
        return false
      }
      if (tickets.some((t) => !t.name.trim() || t.quantity < 1)) {
        toast.error('Every ticket category needs a name and capacity of at least 1.')
        return false
      }
    }
    return true
  }

  const handleNext = () => {
    if (!validateStep(step)) return
    const next = Math.min(6, step + 1)
    setStep(next)
    setMaxReachedStep((prev) => Math.max(prev, next))
  }

  const handleStepClick = (target) => {
    if (target <= maxReachedStep || target < step) {
      setStep(target)
    }
  }

  const handleImageUpload = async (e, setter) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = await readFileAsDataUrl(file)
    setter(url)
  }

  const handleAddField = () => {
    if (!newFieldLabel.trim()) {
      toast.error('Enter a field label first')
      return
    }
    const cleanName = newFieldLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
    const needsOptions = ['dropdown', 'radio', 'checkbox'].includes(newFieldType)
    setFields((prev) => [
      ...prev,
      {
        id: generateId('fld'),
        type: newFieldType,
        label: newFieldLabel.trim(),
        name: cleanName || `field_${prev.length + 1}`,
        placeholder: `Enter ${newFieldLabel.trim().toLowerCase()}`,
        required: false,
        options: needsOptions ? ['Option 1', 'Option 2'] : undefined,
        order: prev.length,
      },
    ])
    setNewFieldLabel('')
  }

  const handleAddTicket = () => {
    setTickets((prev) => [
      ...prev,
      {
        name: 'Early Bird Pass',
        description: 'Free priority registration tier.',
        quantity: 50,
        registrationStartDate: '2026-12-08',
        registrationEndDate: date || '2027-03-19',
        isActive: true,
      },
    ])
  }

  const handleSave = async (status) => {
    if (!organization) return
    if (!validateStep(1) || !validateStep(2) || !validateStep(5)) return
    setSaving(true)

    try {
      if (isEditMode && id) {
        const updated = await eventService.updateEvent(id, {
          name,
          description,
          category,
          date,
          startTime,
          endTime,
          mode,
          venue,
          meetingLink,
          organizerName,
          contactEmail,
          contactPhone,
          bannerUrl: bannerUrl || createBannerPlaceholder(name),
          logoUrl: logoUrl || createLogoPlaceholder(name.slice(0, 2)),
          status,
        })

        const existingPage = await builderService.getConfig(updated.id, updated)
        await builderService.saveConfig(updated.id, {
          ...existingPage,
          template,
          primaryColor,
        })

        const existingForm = await formBuilderService.getForm(updated.id)
        await formBuilderService.saveForm(updated.id, {
          ...existingForm,
          fields,
        })

        const currentTickets = await ticketService.listByEvent(updated.id)
        const currentIds = new Set(currentTickets.map((t) => t.id))
        for (const t of tickets) {
          if (t.id && currentIds.has(t.id)) {
            await ticketService.update(t.id, {
              name: t.name,
              description: t.description,
              quantity: Number(t.quantity),
              registrationStartDate: t.registrationStartDate,
              registrationEndDate: t.registrationEndDate,
              isActive: t.isActive,
            })
          } else {
            await ticketService.create(updated.id, {
              name: t.name,
              description: t.description,
              quantity: Number(t.quantity),
              registrationStartDate: t.registrationStartDate,
              registrationEndDate: t.registrationEndDate,
              isActive: t.isActive,
            })
          }
        }

        toast.success(
          status === 'published' ? 'Event updated and published!' : 'Event changes saved.'
        )
        navigate(`/events/${updated.id}/registrations`)
      } else {
        const created = await eventService.createFromWizard({
          organizationId: organization.id,
          name,
          description,
          category,
          date,
          startTime,
          endTime,
          mode,
          venue,
          meetingLink,
          organizerName,
          contactEmail,
          contactPhone,
          bannerUrl,
          logoUrl,
          template,
          primaryColor,
          customFields: fields,
          tickets,
          status,
        })
        toast.success(
          status === 'published'
            ? `Event published! Live at /event/${created.slug}`
            : 'Event saved as draft!'
        )
        navigate(`/events/${created.id}/builder`)
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save event')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#202438]">
            {isEditMode ? 'Edit Event' : 'Create New Event'}
          </h1>
          <p className="text-sm text-[#777F91]">
            Step {step} of {WIZARD_STEPS.length} — {WIZARD_STEPS[step - 1].title}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate('/events')}>
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {WIZARD_STEPS.map((s) => {
              const isCurrent = step === s.id
              const isCompleted = s.id < step || (isEditMode && s.id !== step)
              const canClick = s.id <= maxReachedStep || s.id < step
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!canClick}
                  onClick={() => handleStepClick(s.id)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg border p-2.5 text-left transition-all',
                    isCurrent
                      ? 'border-[#6758E8] bg-[#6758E8]/8 text-[#202438]'
                      : isCompleted
                        ? 'border-gray-200 bg-white hover:border-[#6758E8]/40 cursor-pointer'
                        : 'border-gray-100 bg-gray-50/70 text-[#777F91] opacity-65 cursor-not-allowed'
                  )}
                >
                  <span
                    className={cn(
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                      isCurrent
                        ? 'bg-[#6758E8] text-white'
                        : isCompleted
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-gray-200 text-[#777F91]'
                    )}
                  >
                    {isCompleted && !isCurrent ? <Check className="h-3.5 w-3.5" /> : s.id}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold">{s.title}</p>
                    <p className="truncate text-[10px] text-[#777F91]">{s.desc}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{WIZARD_STEPS[step - 1].title}</CardTitle>
          <CardDescription>{WIZARD_STEPS[step - 1].desc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="evt-name">Event Name *</Label>
                  <Input
                    id="evt-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Global Developer Summit 2027"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Category *</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Event Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button type="button" variant="outline" className="w-full justify-start font-normal">
                        <CalendarIcon className="h-4 w-4 text-[#6758E8]" />
                        {date ? formatDate(date, 'MMMM dd, yyyy') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-2" align="start">
                      <Calendar
                        mode="single"
                        selected={date ? new Date(date) : undefined}
                        onSelect={(d) => {
                          if (d) {
                            const iso = d.toISOString().slice(0, 10)
                            setDate(iso)
                          }
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="start-time">Start Time *</Label>
                  <Input
                    id="start-time"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="end-time">End Time *</Label>
                  <Input
                    id="end-time"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="evt-desc">Event Description *</Label>
                  <Textarea
                    id="evt-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe who should attend, key themes, and what participants will gain..."
                    className="min-h-[110px]"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <Label>Event Mode *</Label>
                <div className="grid grid-cols-3 gap-3">
                  {['offline', 'online', 'hybrid'].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMode(m)}
                      className={cn(
                        'rounded-xl border px-4 py-3 text-left transition-all cursor-pointer',
                        mode === m
                          ? 'border-[#6758E8] bg-[#6758E8]/8 text-[#202438]'
                          : 'border-gray-200 hover:bg-gray-50'
                      )}
                    >
                      <p className="text-sm font-semibold capitalize">{m}</p>
                      <p className="text-xs text-[#777F91]">
                        {m === 'offline'
                          ? 'In-person venue'
                          : m === 'online'
                            ? 'Virtual livestream'
                            : 'Venue + livestream'}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="venue">
                    {mode === 'online' ? 'Streaming Platform / Location *' : 'Venue Address *'}
                  </Label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F91]" />
                    <Input
                      id="venue"
                      value={venue}
                      onChange={(e) => setVenue(e.target.value)}
                      placeholder={
                        mode === 'online'
                          ? 'e.g., Zoom Live Webinar'
                          : 'e.g., Moscone West Convention Center, San Francisco'
                      }
                      className="pl-9"
                    />
                  </div>
                </div>

                {(mode === 'online' || mode === 'hybrid') && (
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="meeting-link">Meeting / Stream URL (Optional)</Label>
                    <Input
                      id="meeting-link"
                      value={meetingLink}
                      onChange={(e) => setMeetingLink(e.target.value)}
                      placeholder="https://stream.eventflow.io/your-event"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="org-name">Organizer Name</Label>
                  <Input
                    id="org-name"
                    value={organizerName}
                    onChange={(e) => setOrganizerName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-email">Contact Email *</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-phone">Contact Phone</Label>
                  <Input
                    id="contact-phone"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 pt-2 md:grid-cols-2">
                <div className="space-y-2.5 rounded-xl border border-gray-200 p-4">
                  <Label>Event Banner</Label>
                  <img
                    src={bannerUrl}
                    alt="Event banner preview"
                    className="h-32 w-full rounded-lg object-cover border border-gray-100"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-gray-50">
                      <ImagePlus className="h-3.5 w-3.5 text-[#6758E8]" />
                      Upload Banner
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload(e, setBannerUrl)}
                      />
                    </label>
                    {DEFAULT_BANNER_PRESETS.slice(0, 3).map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setBannerUrl(preset.url)}
                        className="rounded-md border border-gray-200 px-2 py-1 text-[11px] text-[#777F91] hover:border-[#6758E8] hover:text-[#6758E8] cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 rounded-xl border border-gray-200 p-4">
                  <Label>Event Logo</Label>
                  <div className="flex items-center gap-4">
                    <img
                      src={logoUrl || createLogoPlaceholder(name.slice(0, 2) || 'EF')}
                      alt="Event logo"
                      className="h-20 w-20 rounded-xl object-cover border border-gray-100"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium hover:bg-gray-50">
                      <ImagePlus className="h-3.5 w-3.5 text-[#6758E8]" />
                      Upload Logo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageUpload(e, setLogoUrl)}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {TEMPLATES.map((tpl) => {
                  const selected = template === tpl.id
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setTemplate(tpl.id)
                        setPrimaryColor(tpl.accent)
                      }}
                      className={cn(
                        'overflow-hidden rounded-xl border text-left transition-all cursor-pointer',
                        selected
                          ? 'border-[#6758E8] ring-2 ring-[#6758E8]/25'
                          : 'border-gray-200 hover:border-gray-300'
                      )}
                    >
                      <div
                        className={`h-28 bg-gradient-to-br ${tpl.previewBg} p-4 text-white flex flex-col justify-between`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="rounded bg-white/15 px-2 py-0.5 text-[10px] font-medium">
                            Template
                          </span>
                          {selected && <Check className="h-4 w-4 text-white" />}
                        </div>
                        <p className="text-sm font-bold truncate">{name || 'Event Title'}</p>
                      </div>
                      <div className="p-3.5 bg-white">
                        <p className="text-sm font-semibold text-[#202438]">{tpl.name}</p>
                        <p className="mt-1 text-xs text-[#777F91]">{tpl.tagline}</p>
                      </div>
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-[#F9FAFC] p-4">
                <div>
                  <Label className="text-xs font-semibold">Primary Accent Color</Label>
                  <p className="text-xs text-[#777F91]">
                    Customize your buttons and highlights (editable anytime in Landing Page Builder)
                  </p>
                </div>
                <div className="ml-auto flex items-center gap-2">
                  {['#6758E8', '#4F46E5', '#0284C7', '#16A34A', '#E11D48'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setPrimaryColor(hex)}
                      className={cn(
                        'h-7 w-7 rounded-full border-2 cursor-pointer transition-transform',
                        primaryColor === hex ? 'scale-110 border-[#202438]' : 'border-white'
                      )}
                      style={{ backgroundColor: hex }}
                      aria-label={`Select color ${hex}`}
                    />
                  ))}
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => setPrimaryColor(e.target.value)}
                    className="h-8 w-10 cursor-pointer rounded border border-gray-200 bg-white p-0.5"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end rounded-xl border border-gray-200 bg-[#F9FAFC] p-4">
                <div className="flex-1 space-y-1">
                  <Label className="text-xs">New Field Label</Label>
                  <Input
                    value={newFieldLabel}
                    onChange={(e) => setNewFieldLabel(e.target.value)}
                    placeholder="e.g., T-Shirt Size, LinkedIn URL, Years of Experience"
                  />
                </div>
                <div className="w-full sm:w-44 space-y-1">
                  <Label className="text-xs">Field Type</Label>
                  <Select value={newFieldType} onValueChange={setNewFieldType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="short_text">Short Text</SelectItem>
                      <SelectItem value="long_text">Long Text</SelectItem>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="phone">Phone</SelectItem>
                      <SelectItem value="number">Number</SelectItem>
                      <SelectItem value="dropdown">Dropdown</SelectItem>
                      <SelectItem value="radio">Radio</SelectItem>
                      <SelectItem value="checkbox">Checkbox</SelectItem>
                      <SelectItem value="date">Date</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button type="button" onClick={handleAddField}>
                  <Plus className="h-4 w-4" />
                  Add Field
                </Button>
              </div>

              <div className="space-y-2.5">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-6 w-6 items-center justify-center rounded bg-[#EEF0F6] text-xs font-semibold text-[#777F91]">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#202438]">{field.label}</p>
                        <p className="text-xs text-[#777F91] capitalize">
                          {field.type.replace('_', ' ')}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-2 text-xs font-medium text-[#777F91]">
                        <Switch
                          checked={field.required}
                          onCheckedChange={(checked) =>
                            setFields((prev) =>
                              prev.map((f) =>
                                f.id === field.id ? { ...f, required: checked } : f
                              )
                            )
                          }
                        />
                        Required
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-[#EF4444]"
                        onClick={() => setFields((prev) => prev.filter((f) => f.id !== field.id))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#777F91]">
                Need advanced custom options for dropdowns, radio buttons, or field reordering? You
                can fine-tune every field anytime in the Dynamic Form Builder.
              </p>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-[#777F91]">
                  All tickets on EventFlow are free. Define seat limits and registration windows.
                </p>
                <Button type="button" size="sm" variant="outline" onClick={handleAddTicket}>
                  <Plus className="h-4 w-4" />
                  Add Ticket Tier
                </Button>
              </div>

              <div className="space-y-3">
                {tickets.map((tkt, idx) => (
                  <div
                    key={tkt.id || idx}
                    className="rounded-xl border border-gray-200 bg-[#F9FAFC] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="default" className="gap-1">
                        <Ticket className="h-3 w-3" />
                        Free Ticket Tier #{idx + 1}
                      </Badge>
                      {tickets.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs text-[#EF4444]"
                          onClick={() => setTickets((prev) => prev.filter((_, i) => i !== idx))}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                      <div className="sm:col-span-2 space-y-1">
                        <Label className="text-xs">Ticket Name</Label>
                        <Input
                          value={tkt.name}
                          onChange={(e) =>
                            setTickets((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, name: e.target.value } : item
                              )
                            )
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Quantity (Seats)</Label>
                        <Input
                          type="number"
                          min={1}
                          value={tkt.quantity}
                          onChange={(e) =>
                            setTickets((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, quantity: Number(e.target.value) || 1 }
                                  : item
                              )
                            )
                          }
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">End Date</Label>
                        <Input
                          type="date"
                          value={tkt.registrationEndDate}
                          onChange={(e) =>
                            setTickets((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, registrationEndDate: e.target.value }
                                  : item
                              )
                            )
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-xs">Description</Label>
                      <Input
                        value={tkt.description}
                        onChange={(e) =>
                          setTickets((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, description: e.target.value } : item
                            )
                          )
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-5">
              <div className="overflow-hidden rounded-xl border border-gray-200">
                <div className="relative h-40 bg-[#171C35]">
                  <img
                    src={bannerUrl}
                    alt={name}
                    className="h-full w-full object-cover opacity-85"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#171C35] via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-white">
                    <div>
                      <Badge className="mb-1.5 bg-white/15 text-white border-none">
                        {category} • {mode.toUpperCase()}
                      </Badge>
                      <h3 className="text-xl font-bold">{name}</h3>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setPreviewOpen(true)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview Summary
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 bg-white p-5 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#777F91]">Schedule</p>
                    <p className="mt-1 text-sm font-medium text-[#202438]">
                      {formatDate(date)} • {startTime} – {endTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#777F91]">Location</p>
                    <p className="mt-1 text-sm font-medium text-[#202438]">{venue}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#777F91]">Template</p>
                    <p className="mt-1 text-sm font-medium text-[#202438] capitalize">
                      {template.replace('-', ' ')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-gray-200 p-4">
                  <h4 className="text-sm font-semibold text-[#202438] flex items-center gap-2">
                    <LayoutTemplate className="h-4 w-4 text-[#6758E8]" />
                    Registration Form ({fields.length} fields)
                  </h4>
                  <ul className="mt-2.5 space-y-1 text-xs text-[#777F91]">
                    {fields.map((f) => (
                      <li key={f.id}>
                        • {f.label} ({f.type.replace('_', ' ')})
                        {f.required ? ' — Required' : ''}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-gray-200 p-4">
                  <h4 className="text-sm font-semibold text-[#202438] flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-[#6758E8]" />
                    Free Ticket Categories ({tickets.length})
                  </h4>
                  <ul className="mt-2.5 space-y-1 text-xs text-[#777F91]">
                    {tickets.map((t, i) => (
                      <li key={i}>
                        • {t.name}: <strong className="text-[#202438]">{t.quantity}</strong> seats
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
            <Button
              type="button"
              variant="outline"
              disabled={step === 1 || saving}
              onClick={() => setStep((prev) => Math.max(1, prev - 1))}
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </Button>

            {step < 6 ? (
              <Button type="button" onClick={handleNext}>
                Next Step
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  disabled={saving}
                  onClick={() => handleSave('draft')}
                >
                  <Save className="h-4 w-4" />
                  Save as Draft
                </Button>
                <Button type="button" disabled={saving} onClick={() => handleSave('published')}>
                  <Globe className="h-4 w-4" />
                  {isEditMode ? 'Update & Publish' : 'Publish Event'}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#6758E8]" />
              Event Preview Snapshot
            </DialogTitle>
          </DialogHeader>
          <div className="overflow-hidden rounded-xl border border-gray-200">
            <div className="p-6 text-white" style={{ backgroundColor: '#171C35' }}>
              <span
                className="inline-block rounded-full px-2.5 py-0.5 text-xs font-medium"
                style={{ backgroundColor: primaryColor }}
              >
                {category}
              </span>
              <h2 className="mt-3 text-2xl font-bold">{name || 'Untitled Event'}</h2>
              <p className="mt-2 text-sm text-slate-300">{description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-300">
                <span>{formatDate(date)}</span>
                <span>•</span>
                <span>{venue}</span>
              </div>
              <button
                type="button"
                className="mt-5 rounded-lg px-4 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                Register Now
              </button>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-semibold uppercase text-[#777F91]">
                Available Free Tickets
              </p>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {tickets.map((t, idx) => (
                  <div key={idx} className="rounded-lg border border-gray-200 p-3">
                    <p className="text-xs font-bold text-[#202438]">{t.name}</p>
                    <p className="mt-0.5 text-[11px] text-[#777F91]">{t.quantity} seats</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
