import { Outlet, Link } from 'react-router-dom'
import { CheckCircle2, CalendarDays, Sparkles, Users } from 'lucide-react'
import { EventFlowLogo } from '@/components/common/EventFlowLogo'

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: 'Visual Landing Page Builder',
    desc: 'Compose, style, and preview high-converting event websites with zero code.',
  },
  {
    icon: CalendarDays,
    title: 'Dynamic Forms & Free Ticketing',
    desc: 'Custom participant fields with instant seat capacity tracking.',
  },
  {
    icon: Users,
    title: 'Real-Time Attendee Operations',
    desc: 'Track signups, filter attendees, and export clean CSV reports in one click.',
  },
]

export function AuthLayout() {
  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[#F5F6FA]">
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#171C35] p-10 text-white relative overflow-hidden">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#6758E8]/20 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 bottom-12 h-64 w-64 rounded-full bg-[#6758E8]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <Link to="/login" className="inline-block">
            <EventFlowLogo variant="light" size="lg" />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
            The modern event operations suite for organizations to design landing pages, collect
            registrations, and run memorable experiences.
          </p>
        </div>

        <div className="relative z-10 space-y-6 my-10">
          {HIGHLIGHTS.map((item) => (
            <div key={item.title} className="flex items-start gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#6758E8]/20 text-[#9B90FF] border border-[#6758E8]/30">
                <item.icon className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-300">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
            100% Free Event Registration Workflows
          </span>
          <span>EventFlow SaaS</span>
        </div>
      </div>

      <div className="lg:col-span-7 flex flex-col justify-center px-4 py-10 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex justify-center lg:hidden">
            <EventFlowLogo variant="dark" size="lg" />
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
