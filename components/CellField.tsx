'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

// Seeded PRNG so server and client render the same field (no hydration mismatch).
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7)

type Cell = { x: number; y: number; size: number; alpha: number; dx: number; dy: number; dur: number; delay: number }

function makeField(id: string): Cell[] {
  const rand = mulberry32(hash(id))
  const r = (a: number, b: number) => a + rand() * (b - a)
  // Out-of-focus cells: large, dim
  const cells = Array.from({ length: 10 }, () => ({ size: r(110, 360), alpha: r(0.09, 0.17) }))
  // In-focus puncta: small, brighter
  const puncta = Array.from({ length: 7 }, () => ({ size: r(8, 22), alpha: r(0.35, 0.55) }))
  return [...cells, ...puncta].map((c) => ({
    ...c,
    x: r(-5, 100),
    y: r(0, 100),
    dx: r(-70, 70),
    dy: r(-50, 50),
    dur: r(40, 90),
    delay: -r(0, 90),
  }))
}

// Faint fluorescence field behind a section, drawn in the section's channel (--accent).
export default function CellField({ id }: { id: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [cells] = useState(() => makeField(id))

  // Drift only while the section is on screen
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      // Fade out at the top and bottom so clipped cells never draw a seam between sections
      style={{
        maskImage: 'linear-gradient(to bottom, transparent, #000 220px, #000 calc(100% - 220px), transparent)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent, #000 220px, #000 calc(100% - 220px), transparent)',
      }}
    >
      {cells.map((c, i) => (
        <span
          key={i}
          className="cell absolute rounded-full"
          style={
            {
              left: `${c.x}%`,
              top: `${c.y}%`,
              width: c.size,
              height: c.size,
              marginLeft: -c.size / 2,
              marginTop: -c.size / 2,
              // Brighter core like a stained nucleus, soft cell body, no hard edge
              background: `radial-gradient(circle, rgb(var(--accent) / ${c.alpha * 1.4}) 0%, rgb(var(--accent) / ${c.alpha}) 14%, rgb(var(--accent) / ${c.alpha * 0.45}) 38%, transparent 70%)`,
              '--dx': `${c.dx}px`,
              '--dy': `${c.dy}px`,
              animationDuration: `${c.dur}s`,
              animationDelay: `${c.delay}s`,
              animationPlayState: visible ? 'running' : 'paused',
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
