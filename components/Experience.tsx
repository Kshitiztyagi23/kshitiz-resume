import { experience } from '@/lib/content'
import { Section } from '@/components/ui'
import Ledger from '@/components/Ledger'

// Make the first figure in a highlight (230+, 12-page, 40%) stand out for skimmers; the wording is unchanged.
function emphasize(text: string) {
  const m = text.match(/(^|\s)(~?\d[\d,.]*\+?%?(?:-\w+)?)/)
  if (!m || m.index === undefined) return text
  const i = m.index + m[1].length
  return (
    <>
      {text.slice(0, i)}
      <span className="font-semibold text-fg">{m[2]}</span>
      {text.slice(i + m[2].length)}
    </>
  )
}

export default function Experience() {
  return (
    <Section
      id="experience"
      title="Experience"
      note="Production work at two companies, result first. Open any row to see how it was built."
    >
      <div className="space-y-24">
        {experience.map((job) => (
          // Company stays pinned on the left while its results scroll past on the right
          <article key={job.company} className="grid grid-cols-1 gap-x-12 gap-y-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <header className="px-4 md:px-6 lg:sticky lg:top-24 lg:self-start lg:px-0 lg:pt-7">
              <p className="font-mono text-xs text-fg-muted">
                {job.period} <span className="text-fg-dim">· {job.place}</span>
              </p>
              <h3 className="mt-3 text-3xl font-bold tracking-[-0.03em] text-fg sm:text-4xl">{job.company}</h3>
              <p className="mt-1 font-mono text-xs text-accent">{job.role}</p>
              <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-fg">{job.summary}</p>
              {job.also.length > 0 && (
                <ul className="mt-3 max-w-2xl space-y-1.5">
                  {job.also.map((a) => (
                    <li key={a} className="grid grid-cols-[1rem_minmax(0,1fr)] text-sm leading-relaxed text-fg-muted">
                      <span className="font-mono text-fg-dim">+</span>
                      <span>{emphasize(a)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </header>
            <Ledger items={job.items} variant="impact" />
          </article>
        ))}
      </div>
    </Section>
  )
}
