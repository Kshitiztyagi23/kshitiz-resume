'use client'

import { useEffect, useRef } from 'react'

// Hero backdrop: a spike raster (blue) whose synchronous bursts show up as spikes in one trace (magenta).
const BLUE = '127,167,255' // accent
const MAGENTA = '242,123,184' // syn-num
const SPEED = 36 // px per second
const ROWS = 16

type Spike = { x: number; row: number }
type Sample = { x: number; v: number }

export default function SignalField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const rates = Array.from({ length: ROWS }, () => 0.15 + Math.random() * 0.6) // spikes/s per neuron, sparse so bursts stand out
    let w = 0
    let h = 0
    let spikes: Spike[] = []
    let trace: Sample[] = []
    let noise = 0
    let sinceBurst = 99
    let nextBurst = 1.5

    const step = (dt: number) => {
      const dx = SPEED * dt
      for (const s of spikes) s.x -= dx
      for (const p of trace) p.x -= dx
      spikes = spikes.filter((s) => s.x > -2)
      trace = trace.filter((p) => p.x > -2)

      nextBurst -= dt
      sinceBurst += dt
      const burst = nextBurst <= 0
      if (burst) {
        nextBurst = 4 + Math.random() * 4
        sinceBurst = 0
      }
      for (let r = 0; r < ROWS; r++) {
        if (Math.random() < rates[r] * dt || (burst && Math.random() < 0.85)) {
          spikes.push({ x: w + (burst ? Math.random() * 5 : 0), row: r })
        }
      }

      noise = noise * 0.9 + (Math.random() - 0.5) * 0.5
      const t = sinceBurst
      // Fast upstroke, then a slower undershoot, like a field potential after a population burst
      const spike = t < 2 ? Math.exp(-t / 0.05) * (1 - Math.exp(-t / 0.008)) - 0.3 * Math.exp(-t / 0.35) * (1 - Math.exp(-t / 0.03)) : 0
      trace.push({ x: w, v: noise * 0.05 + spike })
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      const top = h * 0.16
      const rowH = (h * 0.6 - top) / ROWS
      ctx.lineWidth = 1.5
      ctx.strokeStyle = `rgba(${BLUE},0.45)`
      ctx.beginPath()
      for (const s of spikes) {
        const x = Math.round(s.x) + 0.5
        ctx.moveTo(x, top + s.row * rowH + rowH * 0.2)
        ctx.lineTo(x, top + (s.row + 1) * rowH - rowH * 0.2)
      }
      ctx.stroke()

      // Pinned to the hero's bottom padding so it never runs through the text or buttons
      const base = h - 28
      const amp = Math.min(h * 0.14, 56)
      ctx.strokeStyle = `rgba(${MAGENTA},0.75)`
      ctx.beginPath()
      trace.forEach((p, i) => (i ? ctx.lineTo(p.x, base - p.v * amp) : ctx.moveTo(p.x, base - p.v * amp)))
      ctx.stroke()
    }

    // Fill the field so the first frame is not empty
    const prefill = () => {
      spikes = []
      trace = []
      for (let t = 0; t < w / SPEED; t += 1 / 60) step(1 / 60)
    }

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      prefill()
      draw()
    }

    let raf = 0
    let last = 0
    const loop = (ts: number) => {
      step(Math.min((ts - last) / 1000, 0.05))
      last = ts
      draw()
      raf = requestAnimationFrame(loop)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // Only animate while the hero is on screen
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting && !reduce) {
        last = performance.now()
        raf = requestAnimationFrame(loop)
      }
    })
    io.observe(canvas)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{
        maskImage: 'linear-gradient(to right, rgba(0,0,0,0.3), rgba(0,0,0,0.85) 60%, rgba(0,0,0,0.5))',
        WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,0.3), rgba(0,0,0,0.85) 60%, rgba(0,0,0,0.5))',
      }}
    />
  )
}
