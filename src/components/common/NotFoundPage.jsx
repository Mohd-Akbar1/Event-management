import { Link } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EventFlowLogo } from './EventFlowLogo'

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5F6FA] px-4 text-center">
      <EventFlowLogo variant="dark" size="lg" className="mb-8" />
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#6758E8]/10 text-[#6758E8]">
        <Compass className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-3xl font-bold text-[#202438]">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[#777F91]">
        The event or dashboard page you are looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Button asChild>
          <Link to="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/event/techfest-2027">View Sample Public Event</Link>
        </Button>
      </div>
    </div>
  )
}
