# EventFlow — Event Management & Registration Platform (Frontend)

The React + Vite frontend for **EventFlow**, an event management, visual landing-page builder, and participant registration platform. It provides an authenticated workspace for event organizers alongside public, login-free event landing pages and registration flows for attendees.

---

## Project Overview

EventFlow enables organizations to manage the complete lifecycle of free events from a single workspace:

- **Organizer Portal (Protected Routes):** Manage organization authentication and profile settings, monitor live event and registration metrics, create multi-step events, design custom event landing pages, configure dynamic participant registration forms, manage free ticket categories with seat capacities, and inspect or export registered attendees.
- **Public Attendee Experience (Public Routes):** Shareable slug-based event pages (`/event/:slug`) displaying customized landing sections, live countdowns, available ticket categories with remaining seat counts, dynamic registration forms, and instant confirmation pages with unique registration codes (`EF-YYYY-XXXXXX`).

---

## Tech Stack & Why Each Was Chosen

| Technology | Version | Reason for Choice |
| --- | --- | --- |
| **React** | `^19.3.1` | Component-driven UI ideal for modular multi-step wizards, split-pane builders (landing page & form builders), and reusable form controls. |
| **Vite** | `^8.4.0` | Fast HMR during development and optimized production bundling (`@vitejs/plugin-react` + `@tailwindcss/vite`). |
| **JavaScript (ES Modules)** | `type: "module"` | Keeps frontend development lightweight and straightforward without a compilation step on top of React JSX. |
| **React Router DOM** | `^7.18.7` | Declarative nested routing with clean `ProtectedRoute`, `GuestOnlyRoute`, and `PublicLayout` boundaries. |
| **Tailwind CSS** | `^4.3.5` | Utility-first styling for fast, consistent UI building and responsive layouts across desktop/mobile builder previews. |
| **Radix UI Primitives** | `@radix-ui/*` | Accessible, unstyled primitives (Dialog, Dropdown Menu, Select, Switch, Tabs, Radio Group, Checkbox, Popover, Tooltip) styled cleanly via `class-variance-authority`, `clsx`, and `tailwind-merge`. |
| **Axios** | `^1.22.0` | Centralized HTTP client (`apiClient.js`) with request interceptors (automatic `Bearer` JWT attachment) and response interceptors (401 session cleanup and normalized error messages). |
| **React Hook Form + Zod** | `^7.93.0` / `^4.6.7` | Performant controlled/uncontrolled form handling paired with schema-based validation (`@hookform/resolvers`) for authentication and organization settings. |
| **Recharts** | `^3.11.3` | Composable React charts (`AreaChart`, `BarChart`) for dashboard registration trends and per-ticket breakdown visualizations. |
| **Lucide React** | `^1.89.0` | Consistent, lightweight SVG icon set across the dashboard, page builder, form builder, and public event pages. |
| **Sonner** | `^2.0.8` | Non-intrusive toast notifications for save confirmations, uploads, status changes, and API error feedback. |
| **date-fns + react-day-picker** | `^4.4.0` / `^10.0.2` | Reliable date formatting, time-range presentation, and calendar/date selection components. |
| **Oxlint** | `^1.94.0` | High-speed linting across React source files via `npm run lint`. |

---

## Folder Structure

```text
client/
├── .env.example                 # Environment variable template
├── index.html                   # App HTML entry point
├── package.json                 # Dependencies and scripts
├── vite.config.js               # Vite + Tailwind v4 + '@' path alias config
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── context/
    │   └── AuthContext.jsx      # JWT session persistence, login/register/profile state
    ├── routes/
    │   └── AppRoutes.jsx        # Guest, Protected, and Public route definitions
    ├── components/
    │   ├── common/              # ConfirmDialog, EmptyState, EventFlowLogo, StatusBadge, Skeletons
    │   ├── layout/              # AuthLayout, DashboardLayout, PublicLayout
    │   └── ui/                  # Reusable Radix + Tailwind UI primitives
    ├── features/
    │   ├── auth/                # LoginPage, RegisterPage, SettingsPage
    │   ├── dashboard/           # DashboardPage (KPIs, area chart, recent events/registrations)
    │   ├── events/              # EventsListPage, EventWizardPage (create & edit events)
    │   ├── landing-page-builder/# LandingPageBuilderPage, LandingPageRenderer, SectionPropertiesEditor
    │   ├── form-builder/        # FormBuilderPage (dynamic field palette & live preview)
    │   ├── tickets/             # TicketManagementPage (free ticket CRUD & capacity tracking)
    │   ├── registrations/       # EventManagementPage, AllRegistrationsPage (search, filters, CSV)
    │   └── public-events/       # PublicEventPage, PublicRegistrationPage, RegistrationSuccessPage
    ├── services/                # Axios API wrappers (auth, dashboard, events, builder, forms, tickets, registrations)
    └── utils/                   # cn, csvExport, formatters, placeholderImages
```

---

## Local Setup

### Prerequisites

- **Node.js** and **npm** installed
- Running **EventFlow NestJS backend** (defaults to `http://localhost:5000/api/v1`)

### 1. Install Dependencies

```bash
cd client
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in `client/` by copying `.env.example`:

```bash
cp .env.example .env
```

Or on Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### 3. Run the Development Server

```bash
npm run dev
```

Vite starts on `http://localhost:5173`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server (`http://localhost:5173`) |
| `npm run build` | Build production bundle into `client/dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint checks |

### Demo Organizer Credentials

When the backend seed script has been executed (`npm run seed` in `server/`), the login screen is pre-filled with the demo organization account:

- **Email:** `demo@eventflow.io`
- **Password:** `Password123!`

---

## `.env.example`

```env
VITE_API_URL=http://localhost:5000/api/v1
```

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | Yes | `http://localhost:5000/api/v1` | Base URL for all EventFlow NestJS REST API requests and `/uploads/` asset resolution. |

---

## Frontend Routes

### Guest Routes
- `/login` — Organizer sign in
- `/register` — New organization signup with logo upload

### Protected Organizer Routes (JWT Required)
- `/dashboard` — Organization overview, KPI stats, registration trend chart, recent registrations
- `/events` — Event list with search, status filtering, and lifecycle actions
- `/events/create` — Multi-step event creation wizard
- `/events/:id/edit` — Edit existing event, landing appearance, form fields, and tickets
- `/events/:id/builder` — Visual 3-column Landing Page Builder
- `/events/:id/form-builder` — Dynamic Registration Form Builder
- `/events/:id/tickets` — Free ticket category management
- `/events/:id/registrations` — Event-specific analytics, participant table, filters, and CSV export
- `/registrations` — Cross-event attendee directory and CSV export
- `/settings` — Organization profile & logo updates

### Public Attendee Routes (No Login Required)
- `/event/:slug` — Published event landing page & ticket availability
- `/event/:slug/register` — Dynamic participant registration form
- `/event/:slug/success` — Registration confirmation & unique registration ID view

---

## Features Completed

- **Organization Authentication & Profile Management**
  - Organization signup (name, email, phone, password, description, optional logo upload), login, and JWT session persistence in `localStorage` (`eventflow_session`).
  - Route guards (`ProtectedRoute` and `GuestOnlyRoute`) plus automatic token cleanup on `401 Unauthorized` responses.
  - Organization settings page for updating profile details and logo.

- **Organizer Dashboard**
  - Live summary cards for total events, active events, total registrations, and upcoming/past counts.
  - Interactive registration trend area chart (`Recharts`), upcoming events list, and recent registrations table.

- **Event Management & Multi-Step Event Wizard**
  - Create and edit events with name, category, description, date, start/end time, online/offline/hybrid mode, venue/meeting link, organizer contact info, banner/logo image upload, and max registration capacity.
  - Event lifecycle controls: publish, unpublish (back to draft), close registrations, cancel event, and delete event.

- **Visual Landing Page Builder**
  - 3-column studio workspace with section management (enable/disable toggles, add section, reorder up/down, delete), live interactive canvas, and per-section property/style editor.
  - Supports customizable sections: **Hero**, **About** (key highlights), **Speakers**, **Schedule** (multi-day agenda tabs), **Sponsors**, **Venue Details**, **FAQs** (accordion), and **Contact Information**.
  - Theme templates (`Modern Tech`, `Editorial Summit`, `Minimal Clean`), primary accent color, per-section background/text/accent colors, font family, alignment (`Left` / `Center`), vertical spacing (`Compact` / `Normal` / `Spacious`), desktop/mobile preview toggle, and full modal preview.

- **Dynamic Registration Form Builder**
  - Field palette supporting 9 field types: `short_text`, `long_text`, `email`, `phone`, `number`, `dropdown`, `radio`, `checkbox`, and `date`.
  - Configure field labels, placeholders, required/optional flags, option lists (dropdown/radio/checkbox), and field ordering with live preview.

- **Ticket Categories & Capacity Management**
  - Create, edit, toggle active state, and delete free ticket categories per event.
  - Configure seat quantity, registration start/end windows, and live remaining seat counts.

- **Participant Management & CSV Export**
  - Per-event management dashboard with per-ticket registration bar charts (`Recharts`), attendee search (name, email, phone), ticket category filter, date filter, participant answer modal, and CSV export (`csvExport.js`).
  - Global `/registrations` view to search, inspect, and export attendees across all organization events.

- **Public Event Landing & Registration Flow**
  - Public `/event/:slug` page rendering customized sections, live event countdown timer, ticket availability cards, and closed-registration banners.
  - Dynamic `/event/:slug/register` submission rendering the event's custom form fields with client-side validation and ticket selection, leading to `/event/:slug/success` with the unique `EF-YYYY-XXXXXX` registration ID.
