import type { CSSProperties } from 'react'

// Prefix for files in /public, so links survive the GitHub Pages base path.
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const resumeHref = `${basePath}/Kshitiz_Tyagi_Resume.pdf`

export const sections = [
  { id: 'experience', label: 'experience' },
  { id: 'projects', label: 'projects' },
  { id: 'research', label: 'research' },
  { id: 'about', label: 'about' },
  { id: 'contact', label: 'contact' },
] as const

// Each section is one microscope channel: [accent, accent-dim] as space-separated RGB
export const channels: Record<string, [string, string]> = {
  experience: ['127 167 255', '91 131 232'], // DAPI blue
  projects: ['242 196 109', '217 164 65'], // YFP amber
  research: ['127 216 164', '79 181 126'], // GFP green
  about: ['242 123 184', '210 88 154'], // magenta
}

export const channelStyle = (id: string) =>
  (channels[id] ? { '--accent': channels[id][0], '--accent-dim': channels[id][1] } : {}) as CSSProperties

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
