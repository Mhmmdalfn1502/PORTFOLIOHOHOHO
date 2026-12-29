import { useState } from 'react'
import { Plus } from 'lucide-react'
import { EXPERIENCE } from '../data/experience'
import { useTransition } from '../context/TransitionContext'
import { RevealText } from '../components/motion/RevealText'
import { HairlineGrid } from '../components/ui/HairlineGrid'

export function Experience() {
  const [activeId, setActiveId] = useState(EXPERIENCE[0].id)
  const { openLightbox, setCursorState } = useTransition()
  const active = EXPERIENCE.find((e) => e.id === activeId) || EXPERIENCE[0]

  return (
    <section
      id="experience"
      className="relative overflow-x-clip border-t border-[var(--line-light)] bg-[#F7F6F2] py-24 text-[#17151D] md:py-36"
    >
      <HairlineGrid variant="light" />

      {/* Subtle morphing liquid atmosphere behind the detail panel */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="liquid-orb-b absolute -right-[6%] top-[22%] h-[36vw] max-h-[460px] w-[36vw] max-w-[460px] bg-gradient-to-tl from-[#2824DC]/16 via-[#7976EB]/14 to-transparent blur-[100px]" />
        <div className="liquid-orb-a absolute left-[28%] bottom-[4%] h-[26vw] max-h-[340px] w-[26vw] max-w-[340px] bg-gradient-to-tr from-[#C9C8F6]/24 via-[#7976EB]/12 to-transparent blur-[90px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1680px] px-[var(--gutter)]">
        {/* Heading */}
        <div className="grid gap-8 border-b border-[var(--line-light)] pb-12 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="font-index flex items-center gap-2 text-[#2824DC]">
              <Plus className="h-3 w-3" strokeWidth={1.75} />
              <span>04 / Work Experience</span>
            </p>
            <h2 className="type-section mt-4 max-w-xl font-semibold">
              <RevealText>
                The places where I&apos;ve made an{' '}
                <span className="font-editorial font-normal text-[#2824DC]">impact.</span>
              </RevealText>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[var(--on-light-muted)] md:col-span-5 md:justify-self-end md:text-right">
            Select any organization below to inspect my role, responsibilities, and selected visual
            work produced during that period.
          </p>
        </div>

        {/* Interactive split: Ledger left, active detail + preview gallery right */}
        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* 7-role interactive hairline ledger */}
          <div className="lg:col-span-6" role="tablist" aria-label="Work experience roles">
            {EXPERIENCE.map((item) => {
              const isSelected = item.id === activeId
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(item.id)}
                  onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                  onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                  className={`group flex w-full items-center justify-between gap-4 border-b border-[var(--line-light)] py-5 text-left transition-colors ${
                    isSelected ? 'text-[#2824DC]' : 'text-[#17151D] hover:text-[#2824DC]'
                  }`}
                >
                  <div className="flex min-w-0 items-baseline gap-4 sm:gap-6">
                    <span
                      className={`font-index shrink-0 ${
                        isSelected ? 'text-[#2824DC]' : 'text-[var(--on-light-subtle)]'
                      }`}
                    >
                      {item.index}
                    </span>
                    <div className="min-w-0">
                      <span className="block truncate text-xl font-semibold tracking-[-0.025em] sm:text-2xl">
                        {item.company}
                      </span>
                      <span className="mt-0.5 block text-sm text-[var(--on-light-muted)]">
                        {item.role} · {item.type}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span className="font-index hidden text-[var(--on-light-subtle)] sm:inline">
                      {item.period}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full transition-all duration-300 ${
                        isSelected ? 'scale-100 bg-[#2824DC]' : 'scale-0 bg-transparent group-hover:scale-75 group-hover:bg-[#2824DC]/40'
                      }`}
                    />
                  </div>
                </button>
              )
            })}
          </div>

          {/* Active detail panel — translucent frosted liquid glass */}
          <div className="lg:col-span-6" role="tabpanel" aria-live="polite">
            <div className="liquid-glass-light rounded-3xl p-7 sm:p-9">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-light)] pb-5">
                <div>
                  <span className="font-index text-[#2824DC]">
                    {active.index} / {active.type}
                  </span>
                  <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-[#17151D] sm:text-3xl">
                    {active.company}
                  </h3>
                </div>
                <span className="font-index rounded-full bg-white/60 px-3.5 py-1.5 text-[var(--on-light-muted)] ring-1 ring-[#17151D]/[0.07] backdrop-blur-md">
                  {active.period}
                </span>
              </div>

              <p className="mt-6 text-base font-medium text-[#17151D]">{active.role}</p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--on-light-muted)] sm:text-base">
                {active.summary}
              </p>

              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {active.highlights.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm text-[#17151D]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[#2824DC]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              {/* Clean, deduplicated preview grid (opens lightbox on click) */}
              {active.previews?.length > 0 && (
                <div className="mt-8 border-t border-[var(--line-light)] pt-6">
                  <p className="font-index mb-3 text-[var(--on-light-subtle)]">
                    Selected visuals ({active.previews.length})
                  </p>
                  <div
                    className={`grid gap-3 ${
                      active.previews.length >= 3 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2'
                    }`}
                  >
                    {active.previews.slice(0, 4).map((src, i) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() =>
                          openLightbox({
                            title: active.company,
                            images: active.previews.map((url, idx) => ({
                              src: url,
                              alt: `${active.company} work sample ${idx + 1}`,
                            })),
                            index: i,
                          })
                        }
                        onMouseEnter={() => setCursorState({ mode: 'view', label: 'Zoom' })}
                        onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                        className="group relative aspect-square overflow-hidden rounded-xl bg-[#EFEEE8] ring-1 ring-[#17151D]/[0.07]"
                      >
                        <img
                          src={src}
                          alt={`${active.company} work preview ${i + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
