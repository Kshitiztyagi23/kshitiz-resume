import type { ReactNode } from 'react'
import { channelStyle } from '@/lib/site'
import CellField from '@/components/CellField'

export function Frame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-frame px-5 sm:px-8 ${className}`}>{children}</div>
}

interface SectionProps {
  id: string
  title: string
  note?: string
  children: ReactNode
}

// Sections are separated by space and a large heading, not rules.
export function Section({ id, title, note, children }: SectionProps) {
  return (
    <section id={id} className="relative" style={channelStyle(id)}>
      <CellField id={id} />
      <Frame className="relative pt-28 pb-8 md:pt-40">
        <header className="mb-12 max-w-2xl md:mb-16">
          <h2 className="text-5xl font-bold tracking-[-0.035em] text-accent sm:text-6xl">{title}</h2>
          {note && <p className="mt-4 text-[17px] leading-relaxed text-fg-muted">{note}</p>}
        </header>
        {children}
      </Frame>
    </section>
  )
}
