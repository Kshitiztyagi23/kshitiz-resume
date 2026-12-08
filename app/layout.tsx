import type { Metadata, Viewport } from 'next'
import { Schibsted_Grotesk, Azeret_Mono } from 'next/font/google'
import './globals.css'

const sans = Schibsted_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

const mono = Azeret_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
})

export const viewport: Viewport = {
  themeColor: '#0E1222',
}

export const metadata: Metadata = {
  title: 'Kshitiz Tyagi · ML systems & data',
  description:
    'Kshitiz Tyagi builds ML systems, data pipelines and the software around them. IIT Kanpur, previously Battery Smart and Skaeo, first author at CogSci 2026.',
  openGraph: {
    title: 'Kshitiz Tyagi · ML systems & data',
    description: 'Selected work: self-correcting AI assistants, PII-safe NLP pipelines, production computer vision.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`scroll-smooth ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  )
}

