import { useState } from 'react'
import { Plus } from 'lucide-react'
import { EXPERIENCE } from '../data/experience'
import { useTransition } from '../context/TransitionContext'
import { RevealText } from '../components/motion/RevealText'
import { HairlineGrid } from '../components/ui/HairlineGrid'

export function Experience() {
  const [openId, setOpenId] = useState(EXPERIENCE[0].id)
  const { openLightbox, setCursorState } = useTransition()

  const toggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id))
  }

  return (
    <section
      id="experience"
      className="relative border-t border-[var(--line-light)] bg-[#F7F6F2] py-24 text-[#17151D] md:py-36"
    >
      <HairlineGrid variant="light" />

      <div className="relative z-10 mx-auto max-w-[1680px] px-[var(--gutter)]">
        {/* Heading */}
        <div className="grid gap-6 border-b border-[var(--line-light)] pb-12 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="font-index flex items-center gap-2 text-[#2824DC]">
              <Plus className="h-3 w-3" strokeWidth={1.75} />
              <span>04 / Work Experience</span>
            </p>
            <h2 className="type-section mt-4 max-w-2xl font-semibold">
              <RevealText>
                The places where I&apos;ve made an{' '}
                <span className="font-editorial font-normal text-[#2824DC]">impact.</span>
              </RevealText>
            </h2>
          </div>

          <p className="font-index text-[var(--on-light-subtle)] md:col-span-4 md:text-right">
            {String(EXPERIENCE.length).padStart(2, '0')} Roles · Click row to expand
          </p>
        </div>

        {/* Column labels (desktop) */}
        <div className="hidden grid-cols-12 border-b border-[var(--line-light)] py-4 font-index text-[var(--on-light-subtle)] md:grid">
          <span className="col-span-1">No.</span>
          <span className="col-span-4">Organization</span>
          <span className="col-span-4">Role</span>
          <span className="col-span-3 text-right">Period</span>
        </div>

        {/* Open, full-width Swiss editorial hairline accordion */}
        <div className="divide-y divide-[var(--line-light)] border-b border-[var(--line-light)]">
          {EXPERIENCE.map((item) => {
            const isOpen = item.id === openId
            return (
              <div
                key={item.id}
                className={`transition-colors duration-300 ${
                  isOpen ? 'bg-[#EFEEE8]/65' : 'bg-transparent hover:bg-[#EFEEE8]/35'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggle(item.id)}
                  onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                  onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                  className="grid w-full grid-cols-12 items-center gap-y-2 px-1 py-6 text-left sm:px-3 md:py-7"
                >
                  {/* Index */}
                  <span
                    className={`font-index col-span-2 transition-colors md:col-span-1 ${
                      isOpen ? 'text-[#2824DC]' : 'text-[var(--on-light-subtle)]'
                    }`}
                  >
                    {item.index}
                  </span>

                  {/* Full untruncated company name */}
                  <span
                    className={`col-span-8 pr-3 text-xl font-semibold tracking-[-0.03em] transition-colors sm:text-2xl md:col-span-4 md:text-[1.75rem] ${
                      isOpen ? 'text-[#17151D]' : 'text-[#17151D]'
                    }`}
                  >
                    {item.company}
                  </span>

                  {/* Role + Type */}
                  <span className="col-span-10 col-start-3 text-sm text-[var(--on-light-muted)] md:col-span-4 md:col-start-auto md:text-base">
                    <span className="font-medium text-[#17151D]">{item.role}</span>
                    <span className="mx-2 text-[var(--line-light-strong)]">/</span>
                    <span>{item.type}</span>
                  </span>

                  {/* Period + smooth rotating toggle */}
                  <div className="col-span-2 row-start-1 flex items-center justify-end gap-4 md:col-span-3 md:row-start-auto">
                    <span className="font-index hidden text-[var(--on-light-muted)] md:inline">
                      {item.period}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                        isOpen
                          ? 'rotate-45 border-[#2824DC] bg-[#2824DC] text-white'
                          : 'border-[var(--line-light-strong)] text-[#17151D]'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </div>

                  {/* Period on mobile */}
                  <span className="font-index col-span-10 col-start-3 text-[var(--on-light-subtle)] md:hidden">
                    {item.period}
                  </span>
                </button>

                {/* Smoothly expanding editorial detail drawer */}
                <div className="accordion-panel" data-open={isOpen ? 'true' : 'false'}>
                  <div>
                    <div className="grid gap-10 px-1 pb-10 pt-2 sm:px-3 md:grid-cols-12 md:gap-12 md:pb-12">
                      {/* Left: summary + concise contributions */}
                      <div className="md:col-span-5 md:col-start-2">
                        <p className="max-w-lg text-base leading-[1.7] text-[var(--on-light-muted)]">
                          {item.summary}
                        </p>

                        <ul className="mt-6 divide-y divide-[var(--line-light)] border-t border-[var(--line-light)]">
                          {item.highlights.map((point) => (
                            <li
                              key={point}
                              className="flex items-center justify-between py-2.5 text-sm text-[#17151D]"
                            >
                              <span>{point}</span>
                              <span className="h-1 w-1 rounded-full bg-[#2824DC]" />
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Right: spacious, gallery-proportioned preview plates */}
                      {item.previews?.length > 0 && (
                        <div className="md:col-span-6">
                          <div
                            className={`grid gap-4 ${
                              item.previews.length === 1
                                ? 'grid-cols-1'
                                : 'grid-cols-2'
                            }`}
                          >
                            {item.previews.slice(0, 4).map((src, i) => (
                              <button
                                key={src}
                                type="button"
                                onClick={() =>
                                  openLightbox({
                                    title: item.company,
                                    images: item.previews.map((url, idx) => ({
                                      src: url,
                                      alt: `${item.company} work sample ${idx + 1}`,
                                    })),
                                    index: i,
                                  })
                                }
                                onMouseEnter={() => setCursorState({ mode: 'view', label: 'Zoom' })}
                                onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                                className="group relative aspect-[4/3] overflow-hidden border border-[var(--line-light)] bg-[#E6E4DD]"
                              >
                                <img
                                  src={src}
                                  alt={`${item.company} work preview ${i + 1}`}
                                  loading="lazy"
                                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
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
            )
          })}
        </div>
      </div>
    </section>
  )
}
