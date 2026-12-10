import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

import { AuthLayout } from '@/components/layout/AuthLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'

import { PublicLayout } from '@/components/layout/PublicLayout'

import { LoginPage } from '@/features/auth/LoginPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { SettingsPage } from '@/features/auth/SettingsPage'

import { DashboardPage } from '@/features/dashboard/DashboardPage'
import { EventsListPage } from '@/features/events/EventsListPage'
import { EventWizardPage } from '@/features/events/EventWizardPage'
import { LandingPageBuilderPage } from '@/features/landing-page-builder/LandingPageBuilderPage'
import { FormBuilderPage } from '@/features/form-builder/FormBuilderPage'
import { TicketManagementPage } from '@/features/tickets/TicketManagementPage'
import { EventManagementPage } from '@/features/registrations/EventManagementPage'
import { AllRegistrationsPage } from '@/features/registrations/AllRegistrationsPage'
import { PublicEventPage } from '@/features/public-events/PublicEventPage'
import { PublicRegistrationPage } from '@/features/public-events/PublicRegistrationPage'
import { RegistrationSuccessPage } from '@/features/public-events/RegistrationSuccessPage'
import { NotFoundPage } from '@/components/common/NotFoundPage'

function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

function GuestOnlyRoute() {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }
  return <Outlet />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route element={<GuestOnlyRoute />}>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/events" element={<EventsListPage />} />
          <Route path="/events/create" element={<EventWizardPage />} />
          <Route path="/events/:id/edit" element={<EventWizardPage />} />
          <Route path="/events/:id/builder" element={<LandingPageBuilderPage />} />
          <Route path="/events/:id/form-builder" element={<FormBuilderPage />} />
          <Route path="/events/:id/tickets" element={<TicketManagementPage />} />
          <Route path="/events/:id/registrations" element={<EventManagementPage />} />
          <Route path="/registrations" element={<AllRegistrationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="/event/:slug" element={<PublicEventPage />} />
        <Route path="/event/:slug/register" element={<PublicRegistrationPage />} />
        <Route path="/event/:slug/success" element={<RegistrationSuccessPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
