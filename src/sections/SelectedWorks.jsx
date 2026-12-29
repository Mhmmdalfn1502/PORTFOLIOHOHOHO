import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FEATURED_CASE_STUDIES, PROJECTS, TOP_FIVE_BRANDS } from '../data/projects'
import { useTransition } from '../context/TransitionContext'
import { RevealText } from '../components/motion/RevealText'
import { RollingText } from '../components/motion/RollingText'
import { HairlineGrid } from '../components/ui/HairlineGrid'

gsap.registerPlugin(ScrollTrigger)

const CARD_SURFACES = [
  'bg-[#111019]',
  'bg-[#141320]',
  'bg-[#171626]',
]

export function SelectedWorks() {
  const sectionRef = useRef(null)
  const stageRef = useRef(null)
  const progressBarRef = useRef(null)
  const scrollTriggerRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const { navigateTo, setCursorState } = useTransition()

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined

    const mm = gsap.matchMedia()

    // Desktop: Full pinned GSAP stacking card transition (01 -> 02 -> 03)
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('[data-stack-card]', stage)
      const count = cards.length
      if (count < 2) return undefined

      // Initial resting states: Card 0 visible, Cards 1+ staged below viewport
      cards.forEach((card, i) => {
        const innerImg = card.querySelector('[data-stack-img]')
        const content = card.querySelector('[data-stack-content]')
        const dim = card.querySelector('[data-stack-dim]')

        gsap.set(card, {
          yPercent: i === 0 ? 0 : 108,
          scale: i === 0 ? 1 : 0.95,
          opacity: 1,
          transformOrigin: 'center top',
          zIndex: i + 1,
        })

        if (innerImg) {
          gsap.set(innerImg, { scale: i === 0 ? 1.02 : 1.16 })
        }
        if (content) {
          gsap.set(content, { y: i === 0 ? 0 : 32, opacity: i === 0 ? 1 : 0.25 })
        }
        if (dim) {
          gsap.set(dim, { opacity: 0 })
        }
      })

      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, { scaleX: 1 / count, transformOrigin: 'left center' })
      }

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: () => `+=${(count - 1) * Math.round(window.innerHeight * 1.15)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress
            const nextIdx = Math.min(count - 1, Math.round(p * (count - 1)))
            setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx))
            if (progressBarRef.current) {
              const barScale = (1 + p * (count - 1)) / count
              gsap.set(progressBarRef.current, { scaleX: barScale })
            }
          },
        },
      })

      scrollTriggerRef.current = tl.scrollTrigger

      // Each transition step: incoming card sweeps up to overlay previous cards
      for (let i = 1; i < count; i += 1) {
        const stepStart = (i - 1) * 1.25
        const incoming = cards[i]
        const incomingImg = incoming.querySelector('[data-stack-img]')
        const incomingContent = incoming.querySelector('[data-stack-content]')

        // Hold briefly on current card before next card rises
        tl.to({}, { duration: 0.18 }, stepStart)

        const moveStart = stepStart + 0.18

        // Incoming card glides upward & settles cleanly on top
        tl.to(
          incoming,
          {
            yPercent: 0,
            scale: 1,
            duration: 1.0,
            ease: 'power2.inOut',
          },
          moveStart,
        )

        if (incomingImg) {
          tl.to(
            incomingImg,
            {
              scale: 1.0,
              duration: 1.0,
              ease: 'power2.out',
            },
            moveStart,
          )
        }

        if (incomingContent) {
          tl.to(
            incomingContent,
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              ease: 'power2.out',
            },
            moveStart + 0.15,
          )
        }

        // Recede every card underneath into a crisp stacked depth deck
        for (let prev = 0; prev < i; prev += 1) {
          const depth = i - prev
          const prevCard = cards[prev]
          const prevDim = prevCard.querySelector('[data-stack-dim]')
          const prevImg = prevCard.querySelector('[data-stack-img]')

          tl.to(
            prevCard,
            {
              scale: Math.max(0.84, 1 - depth * 0.055),
              yPercent: -(depth * 3.2),
              duration: 1.0,
              ease: 'power2.inOut',
            },
            moveStart,
          )

          if (prevDim) {
            tl.to(
              prevDim,
              {
                opacity: Math.min(0.78, depth * 0.42),
                duration: 1.0,
                ease: 'power2.inOut',
              },
              moveStart,
            )
          }

          if (prevImg) {
            tl.to(
              prevImg,
              {
                scale: 1.08 + depth * 0.03,
                duration: 1.0,
                ease: 'power2.inOut',
              },
              moveStart,
            )
          }
        }
      }

      // Brief breathing hold on final card before unpinning to next section
      tl.to({}, { duration: 0.28 })

      ScrollTrigger.refresh()

      return () => {
        scrollTriggerRef.current = null
      }
    })

    // Mobile (< 768px): subtle sticky card stacking depth without pinning viewport
    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('[data-stack-card]', stage)
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return
        const nextCard = cards[i + 1]
        const dim = card.querySelector('[data-stack-dim]')

        gsap.to(card, {
          scale: 0.94,
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top 85%',
            end: 'top 20%',
            scrub: true,
          },
        })

        if (dim) {
          gsap.to(dim, {
            opacity: 0.45,
            ease: 'none',
            scrollTrigger: {
              trigger: nextCard,
              start: 'top 85%',
              end: 'top 20%',
              scrub: true,
            },
          })
        }
      })
    })

    return () => mm.revert()
  }, [])

  const openProject = (e, project) => {
    e.preventDefault()
    navigateTo(`/work/${project.slug}`, project.shortTitle)
  }

  const jumpToCase = (targetIdx) => {
    const st = scrollTriggerRef.current
    if (!st || FEATURED_CASE_STUDIES.length < 2) return
    const targetProgress = targetIdx / (FEATURED_CASE_STUDIES.length - 1)
    const targetY = st.start + targetProgress * (st.end - st.start)
    window.scrollTo({ top: targetY, behavior: 'smooth' })
  }

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative border-t border-white/10 bg-[#0B0A0F] pt-24 text-[#F7F6F2] md:pt-36"
    >
      <HairlineGrid variant="dark" />

      <div className="relative z-10 mx-auto max-w-[1680px] px-[var(--gutter)]">
        {/* Section header */}
        <div className="grid gap-8 border-b border-white/12 pb-12 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="font-index flex items-center gap-2 text-[#7976EB]">
              <Plus className="h-3 w-3" strokeWidth={1.75} />
              <span>02 / Selected Case Studies</span>
            </p>
            <h2 className="type-section mt-4 font-semibold">
              <RevealText>
                Featured <span className="font-editorial font-normal text-[#C9C8F6]">works.</span>
              </RevealText>
            </h2>
          </div>

          <div className="md:col-span-5 md:flex md:flex-col md:items-end">
            <p className="max-w-md text-sm leading-relaxed text-[#ABA9B5] md:text-right">
              Three end-to-end UI/UX case studies presented with full process context — from user
              flows and hierarchy to finished product interfaces.
            </p>
            <a
              href="/work"
              onClick={(e) => {
                e.preventDefault()
                navigateTo('/work', 'Work Archive')
              }}
              onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
              onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
              className="group mt-5 inline-flex items-center gap-2 font-index text-white transition-colors hover:text-[#7976EB]"
            >
              <RollingText>Explore all {PROJECTS.length} works</RollingText>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Top 5 Brand Campaigns — crisp gallery logo covers (2 + 3 asymmetric layout) */}
        <div className="border-b border-white/12 py-16 md:py-20">
          <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-index text-[#7976EB]">Top 05 — Brand Campaigns</p>
              <h3 className="display-tight mt-3 text-3xl font-semibold sm:text-4xl">
                Selected brands <span className="font-editorial font-normal">&amp;</span> campaigns.
              </h3>
            </div>
            <a
              href="/work"
              onClick={(e) => {
                e.preventDefault()
                navigateTo('/work', 'Full Archive')
              }}
              onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
              onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
              className="group inline-flex h-11 items-center gap-2.5 border border-white/20 px-5 text-sm font-medium text-white transition-colors hover:border-[#2824DC] hover:bg-[#2824DC]"
            >
              <RollingText>Open Full Archive ({PROJECTS.length})</RollingText>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-6">
            {TOP_FIVE_BRANDS.map((item, i) => {
              const spanClass = i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'
              return (
                <a
                  key={item.slug}
                  href={`/work/${item.slug}`}
                  onClick={(e) => openProject(e, item)}
                  onMouseEnter={() => setCursorState({ mode: 'view', label: 'Open' })}
                  onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                  className={`group block ${spanClass}`}
                >
                  <div
                    className={`relative overflow-hidden border border-white/12 ${
                      i < 2 ? 'aspect-[16/10]' : 'aspect-[4/3]'
                    } ${item.coverFit === 'logo' ? 'bg-white' : 'bg-[#14131A]'}`}
                  >
                    <img
                      src={item.cover}
                      alt={`${item.title} brand cover`}
                      loading={i < 2 ? 'eager' : 'lazy'}
                      className={`h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
                        item.coverFit === 'logo'
                          ? 'object-contain p-2 sm:p-3'
                          : 'object-cover'
                      }`}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[#2824DC]/0 transition-colors duration-500 group-hover:bg-[#2824DC]/8"
                    />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-white/12 pb-3">
                    <div>
                      <span className="font-index block text-[#858391]">
                        {item.index} / {item.categoryLabel}
                      </span>
                      <span className="mt-1 block text-lg font-medium tracking-[-0.02em] text-white transition-colors group-hover:text-[#C9C8F6]">
                        {item.title}
                      </span>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#858391] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#7976EB]" />
                  </div>
                </a>
              )
            })}
          </div>
        </div>
      </div>

      {/* 3 Flagship UI/UX Case Studies — Cinematic GSAP Pinned Stacking Deck */}
      <div
        ref={stageRef}
        className="relative z-10 flex flex-col justify-center bg-[#0B0A0F] pb-24 pt-16 motion-safe:md:h-screen motion-safe:md:min-h-[660px] motion-safe:md:overflow-hidden md:pb-10 md:pt-24"
      >
        <div className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col justify-between px-[var(--gutter)]">
          {/* Top HUD: section label + live progress rail + clickable chapter index */}
          <div className="mb-6 shrink-0 md:mb-9">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <p className="font-index text-[#7976EB]">UI/UX — Full Case Studies</p>
                <span className="hidden h-3 w-px bg-white/15 md:inline-block" aria-hidden="true" />
                <span className="font-index hidden text-[#ABA9B5] md:inline-block">
                  0{activeIndex + 1} / 0{FEATURED_CASE_STUDIES.length}
                </span>
              </div>

              {/* Desktop chapter jump buttons */}
              <div className="hidden items-center gap-2 md:flex" role="tablist" aria-label="Case study deck navigation">
                {FEATURED_CASE_STUDIES.map((project, i) => {
                  const isActive = i === activeIndex
                  return (
                    <button
                      key={project.slug}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => jumpToCase(i)}
                      onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                      onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                      className={`font-index flex items-center gap-2 border px-3 py-1.5 transition-all duration-300 ${
                        isActive
                          ? 'border-[#7976EB] bg-[#2824DC]/20 text-white'
                          : 'border-white/12 bg-transparent text-[#858391] hover:border-white/30 hover:text-white'
                      }`}
                    >
                      <span className={isActive ? 'text-[#7976EB]' : 'text-[#6A6876]'}>
                        0{i + 1}
                      </span>
                      <span>{project.shortTitle}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Live scroll progress rail */}
            <div className="mt-4 hidden h-px w-full overflow-hidden bg-white/10 md:block">
              <div
                ref={progressBarRef}
                className="h-full w-full bg-gradient-to-r from-[#2824DC] via-[#7976EB] to-[#C9C8F6] will-change-transform"
              />
            </div>
          </div>

          {/* Stacking Deck Stage */}
          <div className="relative flex flex-col gap-6 md:min-h-0 md:flex-1">
            {FEATURED_CASE_STUDIES.map((project, idx) => {
              const reverse = idx % 2 === 1
              const surfaceClass = CARD_SURFACES[idx % CARD_SURFACES.length]
              return (
                <article
                  key={project.slug}
                  data-stack-card
                  style={{ zIndex: idx + 1 }}
                  className={`group sticky top-20 overflow-hidden border border-white/14 ${surfaceClass} shadow-[0_-28px_80px_rgba(0,0,0,0.72)] will-change-transform motion-safe:md:absolute motion-safe:md:inset-0 motion-safe:md:top-0`}
                >
                  {/* Top subtle architectural highlight sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-[#7976EB]/60 to-transparent"
                  />

                  {/* Subtle cobalt corner atmosphere */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#2824DC]/14 blur-3xl"
                  />

                  {/* Darkening overlay applied smoothly when next card stacks on top */}
                  <div
                    data-stack-dim
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 bg-[#07060B] opacity-0"
                  />

                  {/* Card Inner Grid */}
                  <div className="relative z-10 grid h-full gap-6 p-5 sm:p-7 md:grid-cols-12 md:items-center md:gap-10 md:p-10 lg:p-12">
                    {/* Visual plate */}
                    <div className={`md:col-span-7 ${reverse ? 'md:order-2' : ''}`}>
                      <a
                        href={`/work/${project.slug}`}
                        onClick={(e) => openProject(e, project)}
                        onMouseEnter={() => setCursorState({ mode: 'view', label: 'Case' })}
                        onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                        className="relative block aspect-[16/10] w-full overflow-hidden border border-white/12 bg-[#0B0A0F] md:max-h-[58vh]"
                      >
                        <img
                          data-stack-img
                          src={project.cover}
                          alt={`${project.title} preview`}
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          className="h-full w-full object-cover will-change-transform"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 refraction-veil"
                        />
                      </a>
                    </div>

                    {/* Editorial metadata */}
                    <div
                      data-stack-content
                      className={`flex flex-col justify-between will-change-transform md:col-span-5 md:h-full md:py-2 ${
                        reverse ? 'md:order-1' : ''
                      }`}
                    >
                      <div>
                        <p className="font-index text-[#7976EB]">
                          0{idx + 1} / 0{FEATURED_CASE_STUDIES.length} · {project.categoryLabel}
                          {project.year ? ` · ${project.year}` : ''}
                        </p>

                        <h3 className="display-tight mt-4 text-3xl font-semibold sm:text-4xl lg:text-5xl">
                          <a
                            href={`/work/${project.slug}`}
                            onClick={(e) => openProject(e, project)}
                            onMouseEnter={() => setCursorState({ mode: 'view', label: 'Case' })}
                            onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                            className="transition-colors group-hover:text-[#C9C8F6]"
                          >
                            {project.title}
                          </a>
                        </h3>

                        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#ABA9B5] sm:text-base">
                          {project.summary}
                        </p>

                        <div className="mt-6 flex flex-wrap gap-2">
                          <span className="font-index border border-white/15 bg-white/[0.03] px-3 py-1.5 text-[#E6E5EB]">
                            {project.role}
                          </span>
                          <span className="font-index border border-white/15 bg-white/[0.03] px-3 py-1.5 text-[#ABA9B5]">
                            {project.platform}
                          </span>
                        </div>

                        {project.caseStudy?.highlights?.length > 0 && (
                          <ul className="mt-6 hidden space-y-2 border-t border-white/10 pt-5 lg:block">
                            {project.caseStudy.highlights.slice(0, 3).map((item) => (
                              <li
                                key={item.number}
                                className="flex items-baseline gap-3 text-sm text-[#ABA9B5]"
                              >
                                <span className="font-index text-[#7976EB]">{item.number}</span>
                                <span>{item.text}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                        <a
                          href={`/work/${project.slug}`}
                          onClick={(e) => openProject(e, project)}
                          onMouseEnter={() => setCursorState({ mode: 'view', label: 'Case' })}
                          onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                          className="inline-flex items-center gap-2 text-sm font-medium text-white transition-colors hover:text-[#7976EB]"
                        >
                          <RollingText>Read Case Study</RollingText>
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </a>

                        {idx < FEATURED_CASE_STUDIES.length - 1 && (
                          <span className="font-index hidden text-[#6A6876] md:inline">
                            Scroll to next ↓
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
