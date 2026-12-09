function encodeSvg(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function createBannerPlaceholder(
  title,
  primary = '#6758E8',
  secondary = '#171C35'
) {
  const safeTitle = title.replace(/[<>&"']/g, '')
  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="520" viewBox="0 0 1200 520">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${secondary}"/>
          <stop offset="55%" stop-color="#22284E"/>
          <stop offset="100%" stop-color="${primary}"/>
        </linearGradient>
        <radialGradient id="glow" cx="75%" cy="30%" r="55%">
          <stop offset="0%" stop-color="${primary}" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="${primary}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1200" height="520" fill="url(#bg)"/>
      <rect width="1200" height="520" fill="url(#glow)"/>
      <circle cx="980" cy="110" r="190" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="2"/>
      <circle cx="980" cy="110" r="120" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>
      <circle cx="160" cy="430" r="140" fill="rgba(255,255,255,0.03)"/>
      <g opacity="0.14" stroke="#ffffff" stroke-width="1">
        <line x1="0" y1="120" x2="1200" y2="120"/>
        <line x1="0" y1="260" x2="1200" y2="260"/>
        <line x1="0" y1="400" x2="1200" y2="400"/>
        <line x1="300" y1="0" x2="300" y2="520"/>
        <line x1="600" y1="0" x2="600" y2="520"/>
        <line x1="900" y1="0" x2="900" y2="520"/>
      </g>
      <text x="64" y="458" font-family="Inter, sans-serif" font-size="18" font-weight="600" fill="rgba(255,255,255,0.55)" letter-spacing="2">EVENTFLOW FEATURED • ${safeTitle.toUpperCase().slice(0, 36)}</text>
    </svg>
  `)
}

export function createLogoPlaceholder(initials, bg = '#6758E8') {
  const clean = initials.slice(0, 2).toUpperCase()
  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
      <rect width="128" height="128" rx="28" fill="${bg}"/>
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="48" font-weight="700" fill="#FFFFFF">${clean}</text>
    </svg>
  `)
}

export function createAvatarPlaceholder(name, bg = '#273056') {
  const parts = name.trim().split(/\s+/)
  const initials = ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || 'SP'
  return encodeSvg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
      <defs>
        <linearGradient id="av" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${bg}"/>
          <stop offset="100%" stop-color="#6758E8"/>
        </linearGradient>
      </defs>
      <rect width="240" height="240" rx="24" fill="url(#av)"/>
      <circle cx="120" cy="96" r="40" fill="rgba(255,255,255,0.14)"/>
      <path d="M52 214c0-36 30-58 68-58s68 22 68 58" fill="rgba(255,255,255,0.12)"/>
      <text x="50%" y="53%" dominant-baseline="middle" text-anchor="middle" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="56" font-weight="700" fill="#FFFFFF">${initials}</text>
    </svg>
  `)
}

export const DEFAULT_BANNER_PRESETS = [
  {
    label: 'Midnight Indigo',
    url: createBannerPlaceholder('Summit Conference', '#6758E8', '#171C35'),
  },
  {
    label: 'Emerald Tech',
    url: createBannerPlaceholder('Developer Expo', '#16A34A', '#132A2E'),
  },
  {
    label: 'Royal Sunset',
    url: createBannerPlaceholder('Design Leadership', '#E11D48', '#1E1B4B'),
  },
  {
    label: 'Oceanic Wave',
    url: createBannerPlaceholder('Cloud Innovation', '#0284C7', '#0F172A'),
  },
]
