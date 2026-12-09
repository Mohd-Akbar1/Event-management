import {
  createAvatarPlaceholder,
  createBannerPlaceholder,
  createLogoPlaceholder,
} from '@/utils/placeholderImages'

export const DEMO_ORG_ID = 'org_acme_01'

export function createSectionPreset(type, event, order) {
  const accent = '#6758E8'
  const baseStyle = {
    backgroundColor: '#FFFFFF',
    textColor: '#202438',
    accentColor: accent,
    fontFamily: 'Plus Jakarta Sans',
    alignment: 'left',
    paddingY: 'normal',
  }

  switch (type) {
    case 'hero':
      return {
        id: `sec_hero_${Date.now()}`,
        type: 'hero',
        title: event.name || 'Annual Tech Innovation Summit',
        subtitle: event.category
          ? `${event.category} • ${event.mode?.toUpperCase() || 'OFFLINE'}`
          : 'FEATURED EVENT',
        description:
          event.description ||
          'Join industry leaders, builders, and innovators for a full day of talks, live demos, and curated networking.',
        enabled: true,
        order,
        ctaText: 'Register Now',
        bannerImage: event.bannerUrl || createBannerPlaceholder(event.name || 'EventFlow'),
        style: {
          ...baseStyle,
          backgroundColor: '#111633',
          textColor: '#FFFFFF',
          alignment: 'left',
          paddingY: 'spacious',
        },
      }
    case 'about':
      return {
        id: `sec_about_${Date.now()}`,
        type: 'about',
        title: 'About the Event',
        subtitle: 'WHY ATTEND',
        description:
          event.description ||
          'Designed for engineers, founders, and product thinkers looking to learn practical strategies and connect with peers.',
        enabled: true,
        order,
        highlights: [
          'Keynotes from practitioners and product leaders',
          'Hands-on workshops & interactive Q&A sessions',
          'Dedicated networking lounge and community showcase',
        ],
        style: { ...baseStyle, backgroundColor: '#FFFFFF', textColor: '#202438' },
      }
    case 'schedule':
      return {
        id: `sec_schedule_${Date.now()}`,
        type: 'schedule',
        title: 'Schedule and Agenda',
        subtitle: 'EVENT TIMELINE',
        description: 'Explore our curated sessions, panels, and hands-on workshops across the day.',
        enabled: true,
        order,
        scheduleItems: [
          {
            id: 'sch_1',
            day: 'Day 01',
            time: '09:00 AM – 10:00 AM',
            title: 'Registration & Morning Coffee',
            speaker: 'EventFlow Host Team',
            description: 'Badge pickup, breakfast networking, and welcome remarks.',
          },
          {
            id: 'sch_2',
            day: 'Day 01',
            time: '10:00 AM – 11:15 AM',
            title: 'Opening Keynote: Building Resilient Platforms',
            speaker: 'Dr. Elena Rostova',
            description: 'How high-performing product engineering teams scale architecture and culture.',
          },
          {
            id: 'sch_3',
            day: 'Day 01',
            time: '11:30 AM – 01:00 PM',
            title: 'Interactive Architecture & Design Panel',
            speaker: 'Marcus Vance & Priya Nair',
            description: 'Live teardown of real-world systems, developer workflows, and UX patterns.',
          },
          {
            id: 'sch_4',
            day: 'Day 02',
            time: '02:00 PM – 04:00 PM',
            title: 'Hands-on Builder Lab & Closing Showcase',
            speaker: 'Devon Brooks',
            description: 'Guided collaborative sprint followed by lightning demos and awards.',
          },
        ],
        style: { ...baseStyle, backgroundColor: '#F8F9FC', textColor: '#202438' },
      }
    case 'speakers':
      return {
        id: `sec_speakers_${Date.now()}`,
        type: 'speakers',
        title: 'Featured Speakers & Guests',
        subtitle: 'SPEAKERS',
        description: 'Learn directly from engineers, designers, and founders shaping modern software.',
        enabled: true,
        order,
        speakers: [
          {
            id: 'spk_1',
            name: 'Elena Rostova',
            role: 'VP of Engineering',
            company: 'CloudScale',
            avatarUrl: createAvatarPlaceholder('Elena Rostova', '#1E2448'),
          },
          {
            id: 'spk_2',
            name: 'Marcus Vance',
            role: 'Principal Product Designer',
            company: 'Linearity Studio',
            avatarUrl: createAvatarPlaceholder('Marcus Vance', '#28305A'),
          },
          {
            id: 'spk_3',
            name: 'Priya Nair',
            role: 'Staff AI Architect',
            company: 'NovaLabs',
            avatarUrl: createAvatarPlaceholder('Priya Nair', '#312E81'),
          },
          {
            id: 'spk_4',
            name: 'Devon Brooks',
            role: 'Founder & CTO',
            company: 'StackForge',
            avatarUrl: createAvatarPlaceholder('Devon Brooks', '#171C35'),
          },
        ],
        style: { ...baseStyle, backgroundColor: '#FFFFFF', textColor: '#202438' },
      }
    case 'sponsors':
      return {
        id: `sec_sponsors_${Date.now()}`,
        type: 'sponsors',
        title: 'Sponsors & Community Partners',
        subtitle: 'PARTNERS',
        description: 'Proudly supported by forward-thinking technology organizations.',
        enabled: true,
        order,
        sponsors: [
          { id: 'sp_1', name: 'Vertex Cloud', tier: 'Platinum', website: 'https://example.com' },
          { id: 'sp_2', name: 'PulseDB', tier: 'Gold', website: 'https://example.com' },
          { id: 'sp_3', name: 'CraftUI', tier: 'Silver', website: 'https://example.com' },
          { id: 'sp_4', name: 'DevGuild', tier: 'Partner', website: 'https://example.com' },
        ],
        style: { ...baseStyle, backgroundColor: '#F8F9FC', textColor: '#202438', alignment: 'center' },
      }
    case 'venue':
      return {
        id: `sec_venue_${Date.now()}`,
        type: 'venue',
        title: 'Venue Details',
        subtitle: 'LOCATION & ACCESS',
        description: 'Everything you need to arrive smoothly and enjoy the experience.',
        enabled: true,
        order,
        venueDetails: {
          address: event.venue || 'Moscone West Convention Center, 800 Howard St',
          city: 'San Francisco, CA',
          directions: 'Accessible via BART Powell St Station (5 min walk). On-site check-in opens at 8:30 AM.',
        },
        style: { ...baseStyle, backgroundColor: '#FFFFFF', textColor: '#202438' },
      }
    case 'faqs':
      return {
        id: `sec_faqs_${Date.now()}`,
        type: 'faqs',
        title: 'Frequently Asked Questions',
        subtitle: 'FAQS',
        description: 'Quick answers about tickets, check-in, and participation.',
        enabled: true,
        order,
        faqs: [
          {
            id: 'faq_1',
            question: 'Are registrations completely free?',
            answer: 'Yes! All ticket tiers are free of charge, though seats are limited per category.',
          },
          {
            id: 'faq_2',
            question: 'Will I receive a registration ID after signing up?',
            answer: 'Yes, you will immediately receive a unique EventFlow registration ID on the confirmation page.',
          },
          {
            id: 'faq_3',
            question: 'Can I switch my ticket category later?',
            answer: 'Please contact the organizer using the contact section below if you need to modify your registration.',
          },
        ],
        style: { ...baseStyle, backgroundColor: '#F8F9FC', textColor: '#202438' },
      }
    case 'contact':
      return {
        id: `sec_contact_${Date.now()}`,
        type: 'contact',
        title: 'Contact Information',
        subtitle: 'GET IN TOUCH',
        description: 'Have questions about accessibility, group passes, or sponsorships? Reach out to our team.',
        enabled: true,
        order,
        contactInfo: {
          email: event.contactEmail || 'events@acmetech.io',
          phone: event.contactPhone || '+1 (415) 555-0192',
          website: 'https://eventflow.io',
        },
        style: { ...baseStyle, backgroundColor: '#171C35', textColor: '#FFFFFF' },
      }
  }
}

export function createDefaultLandingPageConfig(event, template = 'modern-tech') {
  const primaryColor =
    template === 'editorial-summit'
      ? '#4F46E5'
      : template === 'minimal-clean'
        ? '#0F172A'
        : '#6758E8'

  const sectionTypes = [
    'hero',
    'about',
    'speakers',
    'schedule',
    'sponsors',
    'venue',
    'faqs',
    'contact',
  ]

  const sections = sectionTypes.map((type, idx) => {
    const sec = createSectionPreset(type, event, idx)
    sec.id = `${event.id}_sec_${type}`
    sec.style.accentColor = primaryColor
    return sec
  })

  return {
    eventId: event.id,
    template,
    primaryColor,
    fontFamily: 'Plus Jakarta Sans',
    sections,
    updatedAt: new Date().toISOString(),
  }
}

export function createDefaultFormConfig(eventId) {
  const fields = [
    {
      id: `${eventId}_fld_name`,
      type: 'short_text',
      label: 'Full Name',
      name: 'fullName',
      placeholder: 'Enter your full name',
      required: true,
      order: 0,
    },
    {
      id: `${eventId}_fld_email`,
      type: 'email',
      label: 'Email Address',
      name: 'email',
      placeholder: 'you@example.com',
      required: true,
      order: 1,
    },
    {
      id: `${eventId}_fld_phone`,
      type: 'phone',
      label: 'Phone Number',
      name: 'phone',
      placeholder: '+1 (555) 234-5678',
      required: true,
      order: 2,
    },
    {
      id: `${eventId}_fld_org`,
      type: 'short_text',
      label: 'Company / University',
      name: 'organization',
      placeholder: 'Where do you work or study?',
      required: false,
      order: 3,
    },
    {
      id: `${eventId}_fld_role`,
      type: 'dropdown',
      label: 'Role / Track Interest',
      name: 'track',
      placeholder: 'Select your primary interest',
      required: true,
      options: ['Engineering', 'Product & Design', 'AI & Data', 'Student / Researcher'],
      order: 4,
    },
    {
      id: `${eventId}_fld_dietary`,
      type: 'checkbox',
      label: 'Session Preferences',
      name: 'preferences',
      placeholder: '',
      required: false,
      options: ['Send me calendar invites', 'Subscribe to speaker slides'],
      order: 5,
    },
  ]

  return {
    eventId,
    title: 'Participant Registration',
    description: 'Complete your details below to reserve your free seat.',
    fields,
    updatedAt: new Date().toISOString(),
  }
}

export function createDefaultTickets(eventId, eventDate) {
  const start = '2026-11-01'
  const end = eventDate || '2027-03-15'
  return [
    {
      id: `${eventId}_tkt_general`,
      eventId,
      name: 'General Admission',
      description: 'Full access to all main stage keynotes, breakout tracks, and expo floor.',
      quantity: 250,
      registeredCount: 0,
      registrationStartDate: start,
      registrationEndDate: end,
      isActive: true,
    },
    {
      id: `${eventId}_tkt_student`,
      eventId,
      name: 'Student Pass',
      description: 'Complimentary pass for university students and recent graduates.',
      quantity: 100,
      registeredCount: 0,
      registrationStartDate: start,
      registrationEndDate: end,
      isActive: true,
    },
    {
      id: `${eventId}_tkt_vip`,
      eventId,
      name: 'VIP Speaker & Partner Pass',
      description: 'Priority front-row seating and access to the VIP networking lounge.',
      quantity: 40,
      registeredCount: 0,
      registrationStartDate: start,
      registrationEndDate: end,
      isActive: true,
    },
  ]
}

export const INITIAL_ORGANIZATIONS = [
  {
    id: DEMO_ORG_ID,
    name: 'Acme Tech Collective',
    email: 'demo@eventflow.io',
    phone: '+1 (415) 890-4410',
    password: 'Password123!',
    logoUrl: createLogoPlaceholder('AT', '#6758E8'),
    description:
      'Community-driven technology summits, developer workshops, and product leadership conferences.',
    createdAt: '2026-10-12T09:00:00.000Z',
  },
]

export const INITIAL_EVENTS = [
  {
    id: 'evt_techfest_2027',
    organizationId: DEMO_ORG_ID,
    slug: 'techfest-2027',
    name: 'TechFest Global Summit 2027',
    description:
      'A premier two-day gathering for software architects, AI engineers, and product designers building the next wave of cloud-native applications.',
    category: 'Conference',
    date: '2027-02-18',
    startTime: '09:00',
    endTime: '18:00',
    mode: 'hybrid',
    venue: 'Moscone West Convention Center, San Francisco',
    meetingLink: 'https://stream.eventflow.io/techfest-2027',
    organizerName: 'Acme Tech Collective',
    contactEmail: 'techfest@acmetech.io',
    contactPhone: '+1 (415) 890-4410',
    bannerUrl: createBannerPlaceholder('TechFest Global Summit 2027', '#6758E8', '#171C35'),
    logoUrl: createLogoPlaceholder('TF', '#6758E8'),
    status: 'published',
    maxRegistrations: 400,
    createdAt: '2026-11-15T10:30:00.000Z',
    updatedAt: '2026-12-01T14:20:00.000Z',
  },
  {
    id: 'evt_design_systems_2027',
    organizationId: DEMO_ORG_ID,
    slug: 'design-systems-live-2027',
    name: 'Design Systems & UI Craft Workshop',
    description:
      'An interactive full-day workshop covering scalable component tokens, accessibility standards, and Figma-to-React production workflows.',
    category: 'Workshop',
    date: '2027-01-24',
    startTime: '10:00',
    endTime: '16:30',
    mode: 'online',
    venue: 'Live Interactive Stream (Zoom + Miro)',
    meetingLink: 'https://stream.eventflow.io/design-systems',
    organizerName: 'Acme Tech Collective',
    contactEmail: 'workshops@acmetech.io',
    contactPhone: '+1 (415) 890-4412',
    bannerUrl: createBannerPlaceholder('Design Systems Workshop', '#4F46E5', '#1E1B4B'),
    logoUrl: createLogoPlaceholder('DS', '#4F46E5'),
    status: 'published',
    maxRegistrations: 200,
    createdAt: '2026-11-20T08:00:00.000Z',
    updatedAt: '2026-12-03T11:15:00.000Z',
  },
  {
    id: 'evt_ai_hack_2027',
    organizationId: DEMO_ORG_ID,
    slug: 'ai-builders-hackathon-2027',
    name: 'AI Builders Weekend Hackathon',
    description:
      '48-hour collaborative build sprint for teams creating developer tools, autonomous agents, and accessible consumer utilities.',
    category: 'Hackathon',
    date: '2027-03-14',
    startTime: '08:30',
    endTime: '20:00',
    mode: 'offline',
    venue: 'Pier 27 Innovation Hub, Embarcadero',
    organizerName: 'Acme Tech Collective',
    contactEmail: 'hack@acmetech.io',
    contactPhone: '+1 (415) 890-4415',
    bannerUrl: createBannerPlaceholder('AI Builders Hackathon', '#0EA5E9', '#0F172A'),
    logoUrl: createLogoPlaceholder('AI', '#0EA5E9'),
    status: 'draft',
    maxRegistrations: 150,
    createdAt: '2026-12-04T15:00:00.000Z',
    updatedAt: '2026-12-05T09:45:00.000Z',
  },
  {
    id: 'evt_cloud_meetup_2026',
    organizationId: DEMO_ORG_ID,
    slug: 'cloud-native-autumn-meetup',
    name: 'Cloud Native Autumn Meetup',
    description:
      'Evening lightning talks and community networking focused on Kubernetes observability, edge runtimes, and platform engineering.',
    category: 'Meetup',
    date: '2026-11-12',
    startTime: '17:30',
    endTime: '21:00',
    mode: 'offline',
    venue: 'Acme Downtown Loft, Suite 400',
    organizerName: 'Acme Tech Collective',
    contactEmail: 'meetup@acmetech.io',
    contactPhone: '+1 (415) 890-4418',
    bannerUrl: createBannerPlaceholder('Cloud Native Meetup', '#16A34A', '#142923'),
    logoUrl: createLogoPlaceholder('CN', '#16A34A'),
    status: 'closed',
    maxRegistrations: 120,
    createdAt: '2026-10-01T12:00:00.000Z',
    updatedAt: '2026-11-13T10:00:00.000Z',
  },
]

export const INITIAL_LANDING_PAGES = Object.fromEntries(
  INITIAL_EVENTS.map((evt, idx) => [
    evt.id,
    createDefaultLandingPageConfig(
      evt,
      idx === 1 ? 'editorial-summit' : idx === 2 ? 'minimal-clean' : 'modern-tech'
    ),
  ])
)

export const INITIAL_FORMS = Object.fromEntries(
  INITIAL_EVENTS.map((evt) => [evt.id, createDefaultFormConfig(evt.id)])
)

export const INITIAL_TICKETS = [
  {
    id: 'tkt_tf_general',
    eventId: 'evt_techfest_2027',
    name: 'General Admission',
    description: 'Full access to keynotes, breakout sessions, and exhibition floor.',
    quantity: 220,
    registeredCount: 4,
    registrationStartDate: '2026-11-15',
    registrationEndDate: '2027-02-17',
    isActive: true,
  },
  {
    id: 'tkt_tf_student',
    eventId: 'evt_techfest_2027',
    name: 'Student Pass',
    description: 'Discounted free community pass for students with valid ID.',
    quantity: 120,
    registeredCount: 2,
    registrationStartDate: '2026-11-15',
    registrationEndDate: '2027-02-17',
    isActive: true,
  },
  {
    id: 'tkt_tf_vip',
    eventId: 'evt_techfest_2027',
    name: 'VIP Pass',
    description: 'Priority seating, speaker dinner invite, and lounge access.',
    quantity: 60,
    registeredCount: 2,
    registrationStartDate: '2026-11-15',
    registrationEndDate: '2027-02-17',
    isActive: true,
  },
  {
    id: 'tkt_ds_general',
    eventId: 'evt_design_systems_2027',
    name: 'Live Workshop Seat',
    description: 'Includes live Q&A access, Figma kit, and code repository.',
    quantity: 150,
    registeredCount: 3,
    registrationStartDate: '2026-11-20',
    registrationEndDate: '2027-01-23',
    isActive: true,
  },
  {
    id: 'tkt_ds_student',
    eventId: 'evt_design_systems_2027',
    name: 'Student Observer',
    description: 'Access to live stream and shared digital workbook.',
    quantity: 50,
    registeredCount: 1,
    registrationStartDate: '2026-11-20',
    registrationEndDate: '2027-01-23',
    isActive: true,
  },
  ...createDefaultTickets('evt_ai_hack_2027', '2027-03-14'),
  {
    id: 'tkt_cn_general',
    eventId: 'evt_cloud_meetup_2026',
    name: 'Community Pass',
    description: 'Standard meetup entry including refreshments.',
    quantity: 120,
    registeredCount: 3,
    registrationStartDate: '2026-10-01',
    registrationEndDate: '2026-11-11',
    isActive: false,
  },
]

export const INITIAL_REGISTRATIONS = [
  {
    id: 'reg_01',
    registrationId: 'EF-2026-841203',
    eventId: 'evt_techfest_2027',
    ticketCategoryId: 'tkt_tf_vip',
    ticketCategoryName: 'VIP Pass',
    participantName: 'Aarav Sharma',
    participantEmail: 'aarav.sharma@cloudmail.com',
    participantPhone: '+1 (415) 555-0141',
    answers: {
      fullName: 'Aarav Sharma',
      email: 'aarav.sharma@cloudmail.com',
      phone: '+1 (415) 555-0141',
      organization: 'Stripe',
      track: 'Engineering',
      preferences: ['Send me calendar invites', 'Subscribe to speaker slides'],
    },
    status: 'confirmed',
    registeredAt: '2026-12-08T10:15:00.000Z',
  },
  {
    id: 'reg_02',
    registrationId: 'EF-2026-792411',
    eventId: 'evt_techfest_2027',
    ticketCategoryId: 'tkt_tf_general',
    ticketCategoryName: 'General Admission',
    participantName: 'Maya Lin',
    participantEmail: 'maya.lin@designhub.io',
    participantPhone: '+1 (415) 555-0188',
    answers: {
      fullName: 'Maya Lin',
      email: 'maya.lin@designhub.io',
      phone: '+1 (415) 555-0188',
      organization: 'Figma',
      track: 'Product & Design',
      preferences: ['Send me calendar invites'],
    },
    status: 'confirmed',
    registeredAt: '2026-12-07T16:40:00.000Z',
  },
  {
    id: 'reg_03',
    registrationId: 'EF-2026-663820',
    eventId: 'evt_techfest_2027',
    ticketCategoryId: 'tkt_tf_student',
    ticketCategoryName: 'Student Pass',
    participantName: 'Lucas Fernandez',
    participantEmail: 'l.fernandez@stanford.edu',
    participantPhone: '+1 (650) 555-0123',
    answers: {
      fullName: 'Lucas Fernandez',
      email: 'l.fernandez@stanford.edu',
      phone: '+1 (650) 555-0123',
      organization: 'Stanford University',
      track: 'Student / Researcher',
      preferences: ['Subscribe to speaker slides'],
    },
    status: 'confirmed',
    registeredAt: '2026-12-06T11:20:00.000Z',
  },
  {
    id: 'reg_04',
    registrationId: 'EF-2026-548912',
    eventId: 'evt_design_systems_2027',
    ticketCategoryId: 'tkt_ds_general',
    ticketCategoryName: 'Live Workshop Seat',
    participantName: 'Sophia Chen',
    participantEmail: 'sophia@vercel-demo.dev',
    participantPhone: '+1 (415) 555-0199',
    answers: {
      fullName: 'Sophia Chen',
      email: 'sophia@vercel-demo.dev',
      phone: '+1 (415) 555-0199',
      organization: 'Vercel',
      track: 'Product & Design',
    },
    status: 'confirmed',
    registeredAt: '2026-12-05T14:05:00.000Z',
  },
  {
    id: 'reg_05',
    registrationId: 'EF-2026-512044',
    eventId: 'evt_techfest_2027',
    ticketCategoryId: 'tkt_tf_general',
    ticketCategoryName: 'General Admission',
    participantName: 'Noah Patel',
    participantEmail: 'noah.patel@datastream.co',
    participantPhone: '+1 (408) 555-0175',
    answers: {
      fullName: 'Noah Patel',
      email: 'noah.patel@datastream.co',
      phone: '+1 (408) 555-0175',
      organization: 'DataStream Inc.',
      track: 'AI & Data',
    },
    status: 'confirmed',
    registeredAt: '2026-12-04T09:50:00.000Z',
  },
  {
    id: 'reg_06',
    registrationId: 'EF-2026-489021',
    eventId: 'evt_design_systems_2027',
    ticketCategoryId: 'tkt_ds_general',
    ticketCategoryName: 'Live Workshop Seat',
    participantName: 'Hannah Kim',
    participantEmail: 'hannah.kim@studio9.co',
    participantPhone: '+1 (212) 555-0134',
    answers: {
      fullName: 'Hannah Kim',
      email: 'hannah.kim@studio9.co',
      phone: '+1 (212) 555-0134',
      organization: 'Studio9',
      track: 'Product & Design',
    },
    status: 'confirmed',
    registeredAt: '2026-12-03T17:10:00.000Z',
  },
  {
    id: 'reg_07',
    registrationId: 'EF-2026-432190',
    eventId: 'evt_techfest_2027',
    ticketCategoryId: 'tkt_tf_vip',
    ticketCategoryName: 'VIP Pass',
    participantName: 'Daniel Okafor',
    participantEmail: 'daniel.o@nimbus.ai',
    participantPhone: '+1 (646) 555-0162',
    answers: {
      fullName: 'Daniel Okafor',
      email: 'daniel.o@nimbus.ai',
      phone: '+1 (646) 555-0162',
      organization: 'Nimbus AI',
      track: 'AI & Data',
    },
    status: 'confirmed',
    registeredAt: '2026-12-02T12:30:00.000Z',
  },
  {
    id: 'reg_08',
    registrationId: 'EF-2026-409112',
    eventId: 'evt_techfest_2027',
    ticketCategoryId: 'tkt_tf_general',
    ticketCategoryName: 'General Admission',
    participantName: 'Claire Dubois',
    participantEmail: 'claire.dubois@eurotech.fr',
    participantPhone: '+33 6 12 34 56 78',
    answers: {
      fullName: 'Claire Dubois',
      email: 'claire.dubois@eurotech.fr',
      phone: '+33 6 12 34 56 78',
      organization: 'EuroTech Labs',
      track: 'Engineering',
    },
    status: 'confirmed',
    registeredAt: '2026-12-01T15:15:00.000Z',
  },
  {
    id: 'reg_09',
    registrationId: 'EF-2026-389104',
    eventId: 'evt_techfest_2027',
    ticketCategoryId: 'tkt_tf_student',
    ticketCategoryName: 'Student Pass',
    participantName: 'Rohan Mehta',
    participantEmail: 'rohan.m@berkeley.edu',
    participantPhone: '+1 (510) 555-0148',
    answers: {
      fullName: 'Rohan Mehta',
      email: 'rohan.m@berkeley.edu',
      phone: '+1 (510) 555-0148',
      organization: 'UC Berkeley',
      track: 'Student / Researcher',
    },
    status: 'confirmed',
    registeredAt: '2026-11-30T19:00:00.000Z',
  },
  {
    id: 'reg_10',
    registrationId: 'EF-2026-371920',
    eventId: 'evt_techfest_2027',
    ticketCategoryId: 'tkt_tf_general',
    ticketCategoryName: 'General Admission',
    participantName: 'Emma Wright',
    participantEmail: 'emma.wright@northstar.io',
    participantPhone: '+1 (206) 555-0117',
    answers: {
      fullName: 'Emma Wright',
      email: 'emma.wright@northstar.io',
      phone: '+1 (206) 555-0117',
      organization: 'Northstar Systems',
      track: 'Engineering',
    },
    status: 'confirmed',
    registeredAt: '2026-11-29T10:00:00.000Z',
  },
  {
    id: 'reg_11',
    registrationId: 'EF-2026-350011',
    eventId: 'evt_design_systems_2027',
    ticketCategoryId: 'tkt_ds_general',
    ticketCategoryName: 'Live Workshop Seat',
    participantName: 'Liam OConnor',
    participantEmail: 'liam@pixelcraft.ie',
    participantPhone: '+353 87 555 0190',
    answers: {
      fullName: 'Liam OConnor',
      email: 'liam@pixelcraft.ie',
      phone: '+353 87 555 0190',
      organization: 'PixelCraft',
      track: 'Product & Design',
    },
    status: 'confirmed',
    registeredAt: '2026-11-28T13:20:00.000Z',
  },
  {
    id: 'reg_12',
    registrationId: 'EF-2026-331892',
    eventId: 'evt_design_systems_2027',
    ticketCategoryId: 'tkt_ds_student',
    ticketCategoryName: 'Student Observer',
    participantName: 'Zara Al-Mansoor',
    participantEmail: 'zara@mit.edu',
    participantPhone: '+1 (617) 555-0194',
    answers: {
      fullName: 'Zara Al-Mansoor',
      email: 'zara@mit.edu',
      phone: '+1 (617) 555-0194',
      organization: 'MIT Media Lab',
      track: 'Student / Researcher',
    },
    status: 'confirmed',
    registeredAt: '2026-11-27T18:45:00.000Z',
  },
  {
    id: 'reg_13',
    registrationId: 'EF-2026-219044',
    eventId: 'evt_cloud_meetup_2026',
    ticketCategoryId: 'tkt_cn_general',
    ticketCategoryName: 'Community Pass',
    participantName: 'Owen Gallagher',
    participantEmail: 'owen@kubeops.io',
    participantPhone: '+1 (415) 555-0169',
    answers: {
      fullName: 'Owen Gallagher',
      email: 'owen@kubeops.io',
      phone: '+1 (415) 555-0169',
      organization: 'KubeOps',
      track: 'Engineering',
    },
    status: 'confirmed',
    registeredAt: '2026-11-08T11:30:00.000Z',
  },
  {
    id: 'reg_14',
    registrationId: 'EF-2026-214590',
    eventId: 'evt_cloud_meetup_2026',
    ticketCategoryId: 'tkt_cn_general',
    ticketCategoryName: 'Community Pass',
    participantName: 'Priyanka Verma',
    participantEmail: 'priyanka@meshcloud.dev',
    participantPhone: '+1 (415) 555-0131',
    answers: {
      fullName: 'Priyanka Verma',
      email: 'priyanka@meshcloud.dev',
      phone: '+1 (415) 555-0131',
      organization: 'MeshCloud',
      track: 'Engineering',
    },
    status: 'confirmed',
    registeredAt: '2026-11-06T09:15:00.000Z',
  },
  {
    id: 'reg_15',
    registrationId: 'EF-2026-209811',
    eventId: 'evt_cloud_meetup_2026',
    ticketCategoryId: 'tkt_cn_general',
    ticketCategoryName: 'Community Pass',
    participantName: 'Ethan Morales',
    participantEmail: 'ethan@edgeworks.io',
    participantPhone: '+1 (415) 555-0155',
    answers: {
      fullName: 'Ethan Morales',
      email: 'ethan@edgeworks.io',
      phone: '+1 (415) 555-0155',
      organization: 'EdgeWorks',
      track: 'AI & Data',
    },
    status: 'confirmed',
    registeredAt: '2026-11-04T14:50:00.000Z',
  },
]
