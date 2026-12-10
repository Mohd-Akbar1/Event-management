import React, { useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  CalendarPlus,
  CalendarRange,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Users,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { EventFlowLogo } from '@/components/common/EventFlowLogo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { eventService } from '@/services/eventService'
import { registrationService } from '@/services/registrationService'
import { formatDate } from '@/utils/formatters'
import { cn } from '@/utils/cn'
import { toast } from 'sonner'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/events', label: 'My Events', icon: CalendarRange, end: true },
  { to: '/events/create', label: 'Create Event', icon: CalendarPlus, end: true },
  { to: '/registrations', label: 'Registrations', icon: Users, end: true },
  { to: '/settings', label: 'Settings', icon: Settings, end: true },
]

function buildBreadcrumbs(pathname) {
  const parts = pathname.split('/').filter(Boolean)
  const labelMap = {
    dashboard: 'Dashboard',
    events: 'My Events',
    create: 'Create Event',
    edit: 'Edit Event',
    builder: 'Landing Page Builder',
    'form-builder': 'Form Builder',
    tickets: 'Ticket Categories',
    registrations: 'Registrations',
    settings: 'Settings',
  }

  return parts.map((segment, index) => {
    const path = '/' + parts.slice(0, index + 1).join('/')
    const isId = segment.startsWith('evt_') || segment.length > 16
    const label = isId ? 'Event Workspace' : labelMap[segment] || segment
    return { label, path, isLast: index === parts.length - 1 }
  })
}

function SidebarContent({
  organizationName,
  organizationEmail,
  organizationLogo,
  onNavigate,
  onLogout,
}) {
  return (
    <div className="flex h-full flex-col bg-[#171C35] text-slate-200">
      <div className="flex h-16 items-center px-5 border-b border-white/10">
        <Link to="/dashboard" onClick={onNavigate}>
          <EventFlowLogo variant="light" />
        </Link>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5 overflow-y-auto">
        <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-[#6758E8] text-white shadow-sm'
                  : 'text-slate-300 hover:bg-white/8 hover:text-white'
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3.5">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-2.5">
          <img
            src={organizationLogo}
            alt={organizationName || 'Organization'}
            className="h-9 w-9 shrink-0 rounded-lg object-cover bg-white/10"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{organizationName}</p>
            <p className="truncate text-xs text-slate-400">{organizationEmail}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-2.5 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/8 hover:text-white cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  )
}

export function DashboardLayout() {
  const { organization, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [notifOpen, setNotifOpen] = useState(false)

  const breadcrumbs = useMemo(() => buildBreadcrumbs(location.pathname), [location.pathname])
  const [recentNotifs, setRecentNotifs] = useState([])

  const handleOpenNotifications = async (open) => {
    setNotifOpen(open)
    if (open && organization) {
      const [regs, events] = await Promise.all([
        registrationService.listByOrganization(organization.id),
        eventService.listByOrganization(organization.id),
      ])
      const eventMap = new Map(events.map((e) => [e.id, e.name]))
      setRecentNotifs(
        regs.slice(0, 4).map((r) => ({
          id: r.id,
          title: `${r.participantName} registered`,
          subtitle: `${r.ticketCategoryName} • ${eventMap.get(r.eventId) || 'Event'}`,
          date: formatDate(r.registeredAt, 'MMM d, h:mm a'),
        }))
      )
    }
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    navigate(`/events?q=${encodeURIComponent(searchQuery.trim())}`)
  }

  const handleLogout = () => {
    logout()
    toast.success('Signed out of EventFlow')
    navigate('/login')
  }

  return (
    <div className="min-h-screen flex bg-[#F5F6FA]">
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        <SidebarContent
          organizationName={organization?.name}
          organizationEmail={organization?.email}
          organizationLogo={organization?.logoUrl}
          onLogout={handleLogout}
        />
      </aside>

      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-gray-200/80 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64 border-r-0 bg-[#171C35]">
                <SidebarContent
                  organizationName={organization?.name}
                  organizationEmail={organization?.email}
                  organizationLogo={organization?.logoUrl}
                  onNavigate={() => setMobileOpen(false)}
                  onLogout={handleLogout}
                />
              </SheetContent>
            </Sheet>

            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1.5 text-sm">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.path}>
                  {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#777F91]" />}
                  {crumb.isLast ? (
                    <span className="font-semibold text-[#202438] truncate">{crumb.label}</span>
                  ) : (
                    <Link
                      to={crumb.path}
                      className="text-[#777F91] hover:text-[#202438] transition-colors truncate"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <form onSubmit={handleSearchSubmit} className="relative hidden md:block w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777F91]" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events..."
                className="pl-9 h-9 bg-[#F5F6FA] border-transparent focus:bg-white"
              />
            </form>

            <DropdownMenu open={notifOpen} onOpenChange={handleOpenNotifications}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="relative h-9 w-9 rounded-lg border-gray-200"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4 text-[#202438]" />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#6758E8]" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="flex items-center justify-between">
                  <span>Recent Activity</span>
                  <span className="text-[11px] font-normal text-[#6758E8]">Live</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {recentNotifs.length === 0 ? (
                  <div className="px-3 py-5 text-center text-xs text-[#777F91]">
                    No new notifications yet.
                  </div>
                ) : (
                  recentNotifs.map((n) => (
                    <DropdownMenuItem
                      key={n.id}
                      onClick={() => navigate('/registrations')}
                      className="flex flex-col items-start gap-0.5 py-2.5"
                    >
                      <span className="text-xs font-semibold text-[#202438]">{n.title}</span>
                      <span className="text-xs text-[#777F91] line-clamp-1">{n.subtitle}</span>
                      <span className="text-[10px] text-[#777F91]/80">{n.date}</span>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-left transition-colors hover:bg-gray-50 cursor-pointer"
                >
                  <img
                    src={organization?.logoUrl}
                    alt={organization?.name || 'Org'}
                    className="h-6 w-6 rounded-md object-cover"
                  />
                  <span className="hidden sm:inline max-w-[130px] truncate text-xs font-semibold text-[#202438]">
                    {organization?.name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#777F91]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-[#202438]">
                      {organization?.name}
                    </span>
                    <span className="text-xs font-normal text-[#777F91] truncate">
                      {organization?.email}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/events/create')}>
                  <CalendarPlus className="h-4 w-4 text-[#6758E8]" />
                  <span>Create Event</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/settings')}>
                  <Settings className="h-4 w-4 text-[#777F91]" />
                  <span>Organization Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-[#EF4444]">
                  <LogOut className="h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
