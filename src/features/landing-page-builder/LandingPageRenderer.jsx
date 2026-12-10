import React, { useMemo, useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Globe,
  Mail,
  MapPin,
  Phone,
  Ticket,
  Users,
} from 'lucide-react'
import { formatDate, formatTimeRange } from '@/utils/formatters'
import { cn } from '@/utils/cn'

function getFontStack(font) {
  switch (font) {
    case 'Georgia':
      return 'Georgia, Cambria, "Times New Roman", serif'
    case 'Space Grotesk':
      return '"Space Grotesk", "Inter", sans-serif'
    case 'Inter':
      return '"Inter", sans-serif'
    default:
      return '"Plus Jakarta Sans", "Inter", sans-serif'
  }
}

function CountdownWidget({ eventDate }) {
  const [now, setNow] = useState(() => Date.now())

  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  const parts = useMemo(() => {
    const diffMs = Math.max(0, new Date(eventDate).getTime() - now)
    const totalHours = Math.floor(diffMs / 3600000)
    const days = Math.min(999, Math.floor(totalHours / 24))
    const hours = totalHours % 24
    const mins = Math.floor((diffMs % 3600000) / 60000)
    return {
      days: String(days).padStart(2, '0'),
      hours: String(hours).padStart(2, '0'),
      mins: String(mins).padStart(2, '0'),
    }
  }, [eventDate, now])

  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-md">
      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
        Time Remaining
      </p>
      <div className="mt-2 flex items-center gap-4 text-center">
        {[
          { val: parts.days, label: 'Days' },
          { val: parts.hours, label: 'Hours' },
          { val: parts.mins, label: 'Min' },
        ].map((item) => (
          <div key={item.label} className="min-w-[44px]">
            <p className="text-2xl font-bold leading-none text-white">{item.val}</p>
            <p className="mt-1 text-[10px] text-white/70">{item.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function ScheduleSectionBlock({ section, accent, isMobile }) {
  const items = useMemo(() => section.scheduleItems || [], [section.scheduleItems])
  const days = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.day)))
    return unique.length > 0 ? unique : ['Day 01']
  }, [items])

  const [activeDay, setActiveDay] = useState(days[0])
  const currentDay = days.includes(activeDay) ? activeDay : days[0]
  const visibleItems = items.filter((i) => i.day === currentDay)

  return (
    <div className={cn('grid gap-8', isMobile ? 'grid-cols-1' : 'md:grid-cols-12')}>
      <div className={cn(isMobile ? '' : 'md:col-span-4')}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
          {section.subtitle || 'SCHEDULE'}
        </p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-bold leading-tight">{section.title}</h2>
        <p className="mt-3 text-sm opacity-75 leading-relaxed">{section.description}</p>
      </div>

      <div className={cn(isMobile ? '' : 'md:col-span-8')}>
        <div className="flex flex-wrap gap-4 border-b border-current/15 pb-3">
          {days.map((day) => {
            const active = day === currentDay
            return (
              <button
                key={day}
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setActiveDay(day)
                }}
                className={cn(
                  'pb-1 text-sm font-semibold transition-colors cursor-pointer border-b-2 -mb-[13px]',
                  active ? 'opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
                )}
                style={active ? { borderColor: accent, color: accent } : undefined}
              >
                {day}
              </button>
            )
          })}
        </div>

        <div className="mt-6 space-y-4">
          {visibleItems.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-2 rounded-xl border border-current/10 bg-white/70 p-4 sm:flex-row sm:items-start sm:gap-6 text-[#202438]"
            >
              <div className="w-40 shrink-0 text-xs font-semibold uppercase tracking-wide text-[#777F91]">
                {item.time}
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-[#202438]">{item.title}</h4>
                <p className="mt-0.5 text-xs font-medium" style={{ color: accent }}>
                  {item.speaker}
                </p>
                {item.description && (
                  <p className="mt-1.5 text-xs text-[#777F91] leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function FaqsSectionBlock({ section, accent }) {
  const [openId, setOpenId] = useState(section.faqs?.[0]?.id || null)
  const faqs = section.faqs || []

  return (
    <div className="mx-auto max-w-3xl">
      <div className={cn(section.style.alignment === 'center' ? 'text-center' : 'text-left')}>
        <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
          {section.subtitle || 'FAQS'}
        </p>
        <h2 className="mt-2 text-2xl sm:text-3xl font-bold">{section.title}</h2>
        <p className="mt-2 text-sm opacity-75">{section.description}</p>
      </div>
      <div className="mt-6 space-y-3">
        {faqs.map((faq) => {
          const isOpen = openId === faq.id
          return (
            <div
              key={faq.id}
              className="rounded-xl border border-current/10 bg-white p-4 text-[#202438]"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setOpenId(isOpen ? null : faq.id)
                }}
                className="flex w-full items-center justify-between gap-3 text-left text-sm font-semibold cursor-pointer"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 shrink-0 text-[#777F91] transition-transform',
                    isOpen && 'rotate-180'
                  )}
                />
              </button>
              {isOpen && (
                <p className="mt-2.5 text-xs leading-relaxed text-[#777F91]">{faq.answer}</p>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function LandingPageRenderer({
  event,
  config,
  tickets = [],
  isBuilderPreview = false,
  isMobilePreview = false,
  selectedSectionId,
  onSelectSection,
  onRegisterClick,
}) {
  const enabledSections = useMemo(
    () =>
      [...config.sections]
        .filter((s) => s.enabled)
        .sort((a, b) => a.order - b.order),
    [config.sections]
  )

  const paddingClass = (pad) => {
    if (pad === 'compact') return 'py-8'
    if (pad === 'spacious') return 'py-14 sm:py-20'
    return 'py-10 sm:py-14'
  }

  const renderSection = (section) => {
    const accent = section.style.accentColor || config.primaryColor || '#6758E8'
    const isCenter = section.style.alignment === 'center'
    const fontFamily = getFontStack(section.style.fontFamily || config.fontFamily)

    const wrapSection = (content) => {
      const isSelected = isBuilderPreview && selectedSectionId === section.id
      return (
        <section
          key={section.id}
          onClick={
            isBuilderPreview && onSelectSection
              ? (e) => {
                  e.stopPropagation()
                  onSelectSection(section.id)
                }
              : undefined
          }
          style={{
            backgroundColor: section.style.backgroundColor,
            color: section.style.textColor,
            fontFamily,
          }}
          className={cn(
            'relative transition-all',
            paddingClass(section.style.paddingY),
            isBuilderPreview &&
              'cursor-pointer hover:outline-2 hover:outline-dashed hover:outline-[#6758E8]/50',
            isSelected && 'outline-2 outline-[#6758E8] -outline-offset-2'
          )}
        >
          {isSelected && (
            <span className="absolute right-3 top-3 z-20 rounded-md bg-[#6758E8] px-2 py-0.5 text-[10px] font-semibold text-white shadow">
              Editing: {section.type.toUpperCase()}
            </span>
          )}
          <div className="mx-auto max-w-6xl px-5 sm:px-8">{content}</div>
        </section>
      )
    }

    switch (section.type) {
      case 'hero': {
        const isSelected = isBuilderPreview && selectedSectionId === section.id
        return (
          <section
            key={section.id}
            onClick={
              isBuilderPreview && onSelectSection
                ? (e) => {
                    e.stopPropagation()
                    onSelectSection(section.id)
                  }
                : undefined
            }
            style={{
              backgroundColor: section.style.backgroundColor,
              color: section.style.textColor,
              fontFamily,
            }}
            className={cn(
              'relative overflow-hidden',
              paddingClass(section.style.paddingY),
              isBuilderPreview && 'cursor-pointer',
              isSelected && 'outline-2 outline-[#6758E8] -outline-offset-2'
            )}
          >
            {section.bannerImage && (
              <img
                src={section.bannerImage}
                alt={section.title}
                className="absolute inset-0 h-full w-full object-cover opacity-30 pointer-events-none"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-br from-black/45 via-black/25 to-transparent pointer-events-none" />

            {isSelected && (
              <span className="absolute right-3 top-3 z-20 rounded-md bg-[#6758E8] px-2 py-0.5 text-[10px] font-semibold text-white shadow">
                Editing: HERO
              </span>
            )}

            <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
              <div className="mb-10 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  {event.logoUrl && (
                    <img
                      src={event.logoUrl}
                      alt={event.organizerName}
                      className="h-8 w-8 rounded-lg object-cover"
                    />
                  )}
                  <span className="text-sm font-bold tracking-tight">{event.organizerName}</span>
                </div>
                <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium">
                  {event.category}
                </span>
              </div>

              <div
                className={cn(
                  'flex flex-col gap-8',
                  !isMobilePreview && !isCenter && 'md:flex-row md:items-end md:justify-between',
                  isCenter && 'items-center text-center'
                )}
              >
                <div className={cn('max-w-2xl', isCenter && 'mx-auto')}>
                  <p
                    className="text-xs font-bold uppercase tracking-[0.2em]"
                    style={{
                      color: accent === section.style.backgroundColor ? '#A5B4FC' : accent,
                    }}
                  >
                    {section.subtitle || event.category}
                  </p>
                  <h1 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
                    {section.title}
                  </h1>
                  <p className="mt-4 text-sm sm:text-base opacity-85 leading-relaxed max-w-xl">
                    {section.description}
                  </p>

                  <div
                    className={cn(
                      'mt-6 flex flex-wrap items-center gap-4 text-xs sm:text-sm opacity-90',
                      isCenter && 'justify-center'
                    )}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-4 w-4" style={{ color: accent }} />
                      {formatDate(event.date)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4" style={{ color: accent }} />
                      {formatTimeRange(event.startTime, event.endTime)}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" style={{ color: accent }} />
                      {event.venue}
                    </span>
                  </div>

                  <div
                    className={cn(
                      'mt-7 flex flex-wrap items-center gap-3',
                      isCenter && 'justify-center'
                    )}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onRegisterClick?.()
                      }}
                      style={{ backgroundColor: accent }}
                      className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.02] cursor-pointer"
                    >
                      {section.ctaText || 'Register Now'}
                    </button>
                    <span className="rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-medium">
                      Free Entry • {event.mode.toUpperCase()}
                    </span>
                  </div>
                </div>

                {!isCenter && <CountdownWidget eventDate={event.date} />}
              </div>
            </div>
          </section>
        )
      }

      case 'about':
        return wrapSection(
          <div
            className={cn(
              'grid gap-8 items-center',
              isMobilePreview ? 'grid-cols-1' : 'md:grid-cols-12'
            )}
          >
            <div
              className={cn(
                isMobilePreview ? '' : 'md:col-span-7',
                isCenter && 'md:col-span-12 text-center'
              )}
            >
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
                {section.subtitle || 'ABOUT THE EVENT'}
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold">{section.title}</h2>
              <p className="mt-4 text-sm sm:text-base opacity-80 leading-relaxed">
                {section.description}
              </p>
            </div>
            {section.highlights && section.highlights.length > 0 && (
              <div
                className={cn(
                  'rounded-2xl border border-current/10 bg-[#F5F6FA] p-6 text-[#202438] space-y-3',
                  isMobilePreview
                    ? ''
                    : isCenter
                      ? 'md:col-span-12 max-w-2xl mx-auto w-full'
                      : 'md:col-span-5'
                )}
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#777F91]">
                  Event Highlights
                </p>
                {section.highlights.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 mt-0.5"
                      style={{ color: accent }}
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )

      case 'speakers':
        return wrapSection(
          <div>
            <div className={cn('mb-8', isCenter ? 'text-center' : 'text-left')}>
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
                {section.subtitle || 'SPEAKERS'}
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold">{section.title}</h2>
              <p className="mt-2 text-sm opacity-75 max-w-2xl">{section.description}</p>
            </div>
            <div
              className={cn(
                'grid gap-5',
                isMobilePreview ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-4'
              )}
            >
              {(section.speakers || []).map((spk) => (
                <div
                  key={spk.id}
                  className="overflow-hidden rounded-2xl bg-[#171C35] text-white shadow-sm transition-transform hover:-translate-y-0.5"
                >
                  <div className="p-5 pb-2">
                    <h4 className="text-base font-bold">{spk.name}</h4>
                    <p className="text-xs text-slate-300 mt-0.5">{spk.role}</p>
                    <p className="text-[11px] font-medium mt-0.5" style={{ color: accent }}>
                      {spk.company}
                    </p>
                  </div>
                  <div className="px-5 pt-2 pb-5">
                    <img
                      src={spk.avatarUrl}
                      alt={spk.name}
                      className="h-44 w-full rounded-xl object-cover"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )

      case 'schedule':
        return wrapSection(
          <ScheduleSectionBlock
            section={section}
            accent={accent}
            isMobile={isMobilePreview}
          />
        )

      case 'sponsors':
        return wrapSection(
          <div className={cn(isCenter ? 'text-center' : 'text-left')}>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
              {section.subtitle || 'SPONSORS'}
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold">{section.title}</h2>
            <p className="mt-2 text-sm opacity-75">{section.description}</p>
            <div
              className={cn(
                'mt-7 grid gap-4',
                isMobilePreview ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
              )}
            >
              {(section.sponsors || []).map((sp) => (
                <div
                  key={sp.id}
                  className="flex flex-col items-center justify-center rounded-xl border border-current/10 bg-white px-4 py-6 text-[#202438] shadow-2xs"
                >
                  <span className="text-base font-bold tracking-tight">{sp.name}</span>
                  <span
                    className="mt-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                    style={{ backgroundColor: `${accent}18`, color: accent }}
                  >
                    {sp.tier}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )

      case 'venue':
        return wrapSection(
          <div
            className={cn(
              'grid gap-6 items-center',
              isMobilePreview ? 'grid-cols-1' : 'md:grid-cols-12'
            )}
          >
            <div className={cn(isMobilePreview ? '' : 'md:col-span-6')}>
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
                {section.subtitle || 'VENUE DETAILS'}
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold">{section.title}</h2>
              <p className="mt-3 text-sm opacity-75 leading-relaxed">{section.description}</p>
            </div>
            <div
              className={cn(
                'rounded-2xl border border-current/10 bg-[#F5F6FA] p-6 text-[#202438] space-y-3',
                isMobilePreview ? '' : 'md:col-span-6'
              )}
            >
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 mt-0.5" style={{ color: accent }} />
                <div>
                  <p className="text-sm font-bold">
                    {section.venueDetails?.address || event.venue}
                  </p>
                  {section.venueDetails?.city && (
                    <p className="text-xs text-[#777F91]">{section.venueDetails.city}</p>
                  )}
                </div>
              </div>
              {section.venueDetails?.directions && (
                <p className="text-xs leading-relaxed text-[#777F91] border-t border-gray-200 pt-3">
                  {section.venueDetails.directions}
                </p>
              )}
              <div className="flex items-center gap-2 text-xs font-medium" style={{ color: accent }}>
                <Globe className="h-3.5 w-3.5" />
                <span>Event format: {event.mode.toUpperCase()}</span>
              </div>
            </div>
          </div>
        )

      case 'faqs':
        return wrapSection(<FaqsSectionBlock section={section} accent={accent} />)

      case 'contact':
        return wrapSection(
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-lg">
              <p className="text-xs font-bold uppercase tracking-widest" style={{ color: accent }}>
                {section.subtitle || 'CONTACT'}
              </p>
              <h2 className="mt-2 text-2xl font-bold">{section.title}</h2>
              <p className="mt-2 text-sm opacity-80">{section.description}</p>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4" style={{ color: accent }} />
                <span>{section.contactInfo?.email || event.contactEmail}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4" style={{ color: accent }} />
                <span>{section.contactInfo?.phone || event.contactPhone}</span>
              </div>
              {section.contactInfo?.website && (
                <div className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4" style={{ color: accent }} />
                  <span>{section.contactInfo.website}</span>
                </div>
              )}
            </div>
          </div>
        )
    }
  }

  return (
    <div className="w-full overflow-hidden">
      {enabledSections.map((sec) => renderSection(sec))}

      {tickets.length > 0 && (
        <section id="tickets-section" className="bg-white py-14 border-t border-gray-100">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-8">
              <div>
                <p
                  className="text-xs font-bold uppercase tracking-widest"
                  style={{ color: config.primaryColor }}
                >
                  FREE ADMISSION PASSES
                </p>
                <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#202438]">
                  Available Ticket Categories
                </h2>
              </div>
              <p className="text-xs text-[#777F91] flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#6758E8]" />
                All tickets are 100% free — reserve early while seats last.
              </p>
            </div>

            <div
              className={cn(
                'grid gap-4',
                isMobilePreview ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-3'
              )}
            >
              {tickets.map((t) => {
                const remaining = Math.max(0, t.quantity - t.registeredCount)
                const soldOut = remaining === 0 || !t.isActive
                return (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-[#F9FAFC] p-5 transition-all hover:border-[#6758E8]/50 hover:bg-white"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#6758E8]">
                          <Ticket className="h-3.5 w-3.5" />
                          Free Pass
                        </span>
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                            soldOut
                              ? 'bg-red-100 text-red-600'
                              : 'bg-emerald-100 text-emerald-700'
                          )}
                        >
                          {soldOut ? 'Unavailable' : `${remaining} seats left`}
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-[#202438]">{t.name}</h3>
                      <p className="mt-1.5 text-xs text-[#777F91] leading-relaxed">
                        {t.description}
                      </p>
                    </div>
                    <div className="mt-5 border-t border-gray-200/80 pt-4 flex items-center justify-between">
                      <span className="text-xs text-[#777F91]">
                        Ends {formatDate(t.registrationEndDate)}
                      </span>
                      <button
                        type="button"
                        disabled={soldOut}
                        onClick={() => onRegisterClick?.(t.id)}
                        style={{ backgroundColor: soldOut ? '#CBD5E1' : config.primaryColor }}
                        className="rounded-lg px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {soldOut ? 'Sold Out' : 'Select Ticket'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
