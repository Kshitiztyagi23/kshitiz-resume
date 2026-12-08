'use client'

import { useEffect, useState } from 'react'
import type { WorkItem } from '@/lib/content'
import type { Pipeline, PipelineStage } from '@/lib/pipelines'
import PipelineMap from '@/components/PipelineMap'

// Two-line label split at the space nearest the middle, so long stage names fit their box.
function splitLabel(label: string): string[] {
  if (label.length <= 11 || !label.includes(' ')) return [label]
  const mid = label.length / 2
  let best = -1
  for (let i = 0; i < label.length; i++) if (label[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i
  return [label.slice(0, best), label.slice(best + 1)]
}

// Labelled architecture figure for project rows: blue model stages, magenta signal wires.
function ArchFigure({ pipeline }: { pipeline: Pipeline }) {
  const CW = 140
  const W = 122
  const H = 42
  const RH = 60
  const byId = Object.fromEntries(pipeline.stages.map((s) => [s.id, s]))
  const isBack = (from: string, to: string) => byId[to].col <= byId[from].col
  const cols = Math.max(...pipeline.stages.map((s) => s.col)) + 1
  const rows = Math.max(...pipeline.stages.map((s) => s.row)) + 1
  const top = pipeline.edges.some((e) => isBack(e.from, e.to)) ? 24 : 2
  const x = (c: number) => c * CW + 2
  const y = (r: number) => top + r * RH

  return (
    <svg viewBox={`0 0 ${(cols - 1) * CW + W + 4} ${top + (rows - 1) * RH + H + 4}`} className="h-auto w-full" aria-hidden="true">
      {pipeline.edges.map((e) => {
        const a = byId[e.from]
        const b = byId[e.to]
        const d = isBack(e.from, e.to)
          ? `M ${x(a.col) + W / 2} ${y(a.row)} V 8 H ${x(b.col) + W / 2} V ${y(b.row)}`
          : `M ${x(a.col) + W} ${y(a.row) + H / 2} H ${x(a.col) + W + (CW - W) / 2} V ${y(b.row) + H / 2} H ${x(b.col)}`
        return (
          <path
            key={`${e.from}-${e.to}`}
            d={d}
            fill="none"
            strokeWidth="1.5"
            strokeDasharray={isBack(e.from, e.to) ? '4 4' : undefined}
            className="stroke-syn-num/70"
          />
        )
      })}
      {pipeline.stages.map((s) => {
        const lines = splitLabel(s.label)
        return (
          <g key={s.id}>
            <rect
              x={x(s.col)}
              y={y(s.row)}
              width={W}
              height={H}
              rx="5"
              strokeWidth="1.5"
              className={`fill-ink-950 ${s.kind === 'model' ? 'stroke-accent' : 'stroke-line-strong'}`}
            />
            <text
              x={x(s.col) + W / 2}
              y={y(s.row) + H / 2 - (lines.length - 1) * 7}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="12"
              className={`font-mono ${s.kind === 'model' ? 'fill-accent' : 'fill-fg-muted'}`}
            >
              {lines.map((l, i) => (
                <tspan key={l} x={x(s.col) + W / 2} dy={i ? 14 : 0}>
                  {l}
                </tspan>
              ))}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

// One-line flow of a pipeline's stages, readable at a glance. Parallel stages in a column share a chip.
function FlowStrip({ pipeline }: { pipeline: Pipeline }) {
  const cols: PipelineStage[][] = []
  for (const st of [...pipeline.stages].sort((a, b) => a.col - b.col || a.row - b.row)) (cols[st.col] ??= []).push(st)
  const steps = cols.filter(Boolean)
  return (
    <ol className="mt-4 flex flex-wrap items-center gap-y-2 font-mono text-xs" aria-label="How it works">
      {steps.map((group, i) => (
        <li key={group[0].id} className="flex items-center">
          {i > 0 && <span className="mx-1.5 h-px w-4 bg-syn-num/70" aria-hidden="true" />}
          <span
            className={`rounded-md border px-2 py-1 leading-none ${
              group.some((g) => g.kind === 'model') ? 'border-accent/60 text-accent' : 'border-line-strong text-fg-muted'
            }`}
          >
            {group.map((g) => g.label).join(' · ')}
          </span>
        </li>
      ))}
    </ol>
  )
}

interface RowProps {
  item: WorkItem
  open: boolean
  onToggle: () => void
  variant: 'impact' | 'project'
}

function Row({ item, open, onToggle, variant }: RowProps) {
  const detailId = `${item.slug}-detail`
  const project = variant === 'project'

  const title = (
    <h4>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={detailId}
        className={`text-left font-semibold tracking-tight transition-colors hover:text-accent ${
          project ? 'text-2xl sm:text-[28px]' : 'text-lg'
        } ${open ? 'text-accent' : 'text-fg'}`}
      >
        {item.title}
      </button>
    </h4>
  )
  const body = (
    <>
      <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-fg-muted">{item.line}</p>
      {item.metric && <p className="mt-2 font-mono text-xs text-syn-num">{item.metric}</p>}
      <p className="mt-3 font-mono text-xs text-fg-dim">{item.tags.join('  /  ')}</p>
    </>
  )
  const actions = (
    <>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={detailId}
        className={`whitespace-nowrap font-mono text-xs transition-colors ${open ? 'text-accent' : 'text-fg-muted hover:text-fg'}`}
      >
        {open ? '▾ architecture' : '▸ architecture'}
      </button>
      {item.repo && (
        <a href={item.repo} target="_blank" rel="noopener noreferrer" className="font-mono text-xs text-fg-muted hover:text-accent">
          github ↗
        </a>
      )}
    </>
  )

  return (
    <li
      id={item.slug}
      className={`group scroll-mt-20 rounded-lg px-4 transition-colors md:px-6 ${
        open ? 'bg-ink-900' : 'hover:bg-ink-900/60'
      }`}
    >
      {project ? (
        // Figure-led: the system's architecture is the thumbnail
        <div className="grid grid-cols-1 gap-x-12 gap-y-6 py-8 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center">
          <figure className="hidden rounded-lg bg-ink-900 p-5 sm:block">
            <ArchFigure pipeline={item.pipeline} />
            <figcaption className="mt-4 font-mono text-xs leading-relaxed text-fg-dim">{item.pipeline.caption}</figcaption>
          </figure>
          <div className="min-w-0">
            <p className="mb-2 font-mono text-xs">
              <span className="text-accent">{item.context?.split(' · ')[0]}</span>
              <span className="text-fg-dim"> · {item.context?.split(' · ').slice(1).join(' · ')}</span>
            </p>
            {title}
            {body}
            <div className="mt-5 flex items-center gap-5">{actions}</div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-3 py-7 md:grid-cols-[9rem_minmax(0,1fr)]">
          <div>
            <div className="font-mono text-4xl font-semibold leading-none tracking-tight text-fg md:text-5xl">{item.stat!.value}</div>
            <div className="mt-2 text-[13px] leading-snug text-fg-muted">{item.stat!.label}</div>
          </div>
          <div className="min-w-0">
            {title}
            <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-fg-muted">{item.line}</p>
            <FlowStrip pipeline={item.pipeline} />
            <div className="mt-4 flex items-center gap-5">{actions}</div>
          </div>
        </div>
      )}

      {open && (
        <div id={detailId} className="pb-9">
          <dl
            className={`mb-6 grid max-w-3xl grid-cols-[5.5rem_minmax(0,1fr)] gap-x-4 gap-y-2.5 ${
              project ? '' : 'md:ml-[calc(9rem+2rem)]'
            }`}
          >
            {(
              [
                ['problem', item.problem],
                ['what I did', item.built],
                ['result', item.outcome],
                // Experience rows show the flow instead of tags, so the stack lives here
                ...(project ? [] : [['stack', item.tags.join(' / ')]]),
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="pt-0.5 font-mono text-xs text-fg-dim">{k}</dt>
                <dd className="text-sm leading-relaxed text-fg">{v}</dd>
              </div>
            ))}
          </dl>
          <PipelineMap pipeline={item.pipeline} name={item.slug} />
        </div>
      )}
    </li>
  )
}

export default function Ledger({ items, variant }: { items: WorkItem[]; variant: 'impact' | 'project' }) {
  const [openSlug, setOpenSlug] = useState<string | null>(null)

  // In-page links (#slug) open the matching row
  useEffect(() => {
    const fromHash = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1))
      if (items.some((w) => w.slug === slug)) {
        setOpenSlug(slug)
        requestAnimationFrame(() => document.getElementById(slug)?.scrollIntoView({ block: 'start' }))
      }
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [items])

  return (
    <ol className={variant === 'project' ? 'space-y-6' : 'space-y-2'}>
      {items.map((item) => (
        <Row
          key={item.slug}
          item={item}
          variant={variant}
          open={openSlug === item.slug}
          onToggle={() => setOpenSlug((cur) => (cur === item.slug ? null : item.slug))}
        />
      ))}
    </ol>
  )
}
