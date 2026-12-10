import { Outlet, Link } from 'react-router-dom'
import { EventFlowLogo } from '@/components/common/EventFlowLogo'

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F6FA] text-[#202438]">
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-gray-200 bg-white py-6 px-4">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="flex items-center gap-2 text-xs text-[#777F91]">
            <span>Powered by</span>
            <EventFlowLogo variant="dark" size="sm" />
          </div>
          <div className="flex items-center gap-4 text-xs text-[#777F91]">
            <Link to="/login" className="hover:text-[#6758E8] transition-colors">
              Organizer Portal
            </Link>
            <span>•</span>
            <span>Free Event Ticketing &amp; Registration</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
