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

const CARD_TINTS = [
  'from-[#2824DC]/16 via-transparent to-transparent',
  'from-[#5B57F5]/18 via-transparent to-transparent',
  'from-[#7976EB]/16 via-transparent to-transparent',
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

    // Desktop: Full pinned GSAP Liquid Glass stacking transition (01 -> 02 -> 03)
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('[data-stack-card]', stage)
      const orbs = gsap.utils.toArray('[data-liquid-orb]', stage)
      const count = cards.length
      if (count < 2) return undefined

      // Initial resting states: Card 0 crystal-clear, Cards 1+ staged below with liquid stretch + blur
      cards.forEach((card, i) => {
        const innerImg = card.querySelector('[data-stack-img]')
        const content = card.querySelector('[data-stack-content]')
        const dim = card.querySelector('[data-stack-dim]')
        const sheen = card.querySelector('[data-liquid-sheen]')

        gsap.set(card, {
          yPercent: i === 0 ? 0 : 106,
          scaleX: i === 0 ? 1 : 0.94,
          scaleY: i === 0 ? 1 : 1.05,
          opacity: i === 0 ? 1 : 0.25,
          filter: i === 0 ? 'blur(0px)' : 'blur(12px)',
          transformOrigin: 'center top',
          zIndex: i + 1,
        })

        if (innerImg) {
          gsap.set(innerImg, { scale: i === 0 ? 1.01 : 1.15 })
        }
        if (content) {
          gsap.set(content, { y: i === 0 ? 0 : 30, opacity: i === 0 ? 1 : 0.2 })
        }
        if (dim) {
          gsap.set(dim, { opacity: 0 })
        }
        if (sheen) {
          gsap.set(sheen, { xPercent: -75, opacity: 0 })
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
          end: () => `+=${(count - 1) * Math.round(window.innerHeight * 1.18)}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.7,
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

      // Ambient liquid tide drifting smoothly behind frosted glass across entire scroll
      if (orbs[0]) {
        tl.to(orbs[0], { xPercent: 26, yPercent: -18, scale: 1.18, duration: 2.8, ease: 'sine.inOut' }, 0)
      }
      if (orbs[1]) {
        tl.to(orbs[1], { xPercent: -24, yPercent: 20, scale: 1.14, duration: 2.8, ease: 'sine.inOut' }, 0)
      }
      if (orbs[2]) {
        tl.to(orbs[2], { xPercent: 18, yPercent: 16, rotation: 38, duration: 2.8, ease: 'sine.inOut' }, 0)
      }

      // Each transition step: incoming liquid-glass card flows up, sharpens, and overlays previous cards
      for (let i = 1; i < count; i += 1) {
        const stepStart = (i - 1) * 1.28
        const incoming = cards[i]
        const incomingImg = incoming.querySelector('[data-stack-img]')
        const incomingContent = incoming.querySelector('[data-stack-content]')
        const incomingSheen = incoming.querySelector('[data-liquid-sheen]')

        // Brief hold on current card before liquid transition begins
        tl.to({}, { duration: 0.16 }, stepStart)

        const moveStart = stepStart + 0.16

        // Incoming glass card melts into place from blurred liquid stretch to crisp glass
        tl.to(
          incoming,
          {
            yPercent: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: 1,
            filter: 'blur(0px)',
            duration: 1.04,
            ease: 'power2.inOut',
          },
          moveStart,
        )

        // Diagonal specular reflection sweep across the glass pane
        if (incomingSheen) {
          tl.fromTo(
            incomingSheen,
            { xPercent: -85, opacity: 0 },
            { xPercent: 120, opacity: 1, duration: 1.0, ease: 'power2.inOut' },
            moveStart + 0.05,
          )
          tl.to(incomingSheen, { opacity: 0, duration: 0.25 }, moveStart + 0.85)
        }

        if (incomingImg) {
          tl.to(
            incomingImg,
            {
              scale: 1.0,
              duration: 1.04,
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
              duration: 0.86,
              ease: 'power2.out',
            },
            moveStart + 0.16,
          )
        }

        // Recede underlying cards with frosted depth blur so they shimmer softly through front glass
        for (let prev = 0; prev < i; prev += 1) {
          const depth = i - prev
          const prevCard = cards[prev]
          const prevDim = prevCard.querySelector('[data-stack-dim]')
          const prevImg = prevCard.querySelector('[data-stack-img]')

          tl.to(
            prevCard,
            {
              scaleX: Math.max(0.86, 1 - depth * 0.058),
              scaleY: Math.max(0.86, 1 - depth * 0.058),
              yPercent: -(depth * 3.5),
              opacity: Math.max(0.42, 1 - depth * 0.26),
              filter: `blur(${depth * 4.5}px)`,
              duration: 1.04,
              ease: 'power2.inOut',
            },
            moveStart,
          )

          if (prevDim) {
            tl.to(
              prevDim,
              {
                opacity: Math.min(0.45, depth * 0.24),
                duration: 1.04,
                ease: 'power2.inOut',
              },
              moveStart,
            )
          }

          if (prevImg) {
            tl.to(
              prevImg,
              {
                scale: 1.07 + depth * 0.03,
                duration: 1.04,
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

    // Mobile (< 768px): translucent sticky glass stacking with soft blur depth
    mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('[data-stack-card]', stage)
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return
        const nextCard = cards[i + 1]
        const dim = card.querySelector('[data-stack-dim]')

        gsap.to(card, {
          scale: 0.94,
          filter: 'blur(4px)',
          opacity: 0.72,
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
            opacity: 0.3,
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

  const handleCardPointerMove = (e) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const mx = ((e.clientX - rect.left) / rect.width) * 100
    const my = ((e.clientY - rect.top) / rect.height) * 100
    el.style.setProperty('--mx', `${mx.toFixed(1)}%`)
    el.style.setProperty('--my', `${my.toFixed(1)}%`)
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
                    className={`relative overflow-hidden rounded-2xl ring-1 ring-white/10 transition-all duration-500 group-hover:ring-[#7976EB]/45 ${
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

      {/* 3 Flagship UI/UX Case Studies — Liquid Glass Pinned Stacking Deck */}
      <div
        ref={stageRef}
        className="relative z-10 flex flex-col justify-center overflow-x-clip bg-[#0B0A0F] pb-24 pt-16 motion-safe:md:h-screen motion-safe:md:min-h-[660px] motion-safe:md:overflow-hidden md:pb-10 md:pt-24"
      >
        {/* Ambient Morphing Liquid Orbs refracting softly behind the transparent glass cards */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div
            data-liquid-orb
            className="liquid-orb-a absolute -left-[8%] top-[16%] h-[42vw] max-h-[540px] w-[42vw] max-w-[540px] bg-gradient-to-tr from-[#2824DC]/55 via-[#524EF2]/40 to-[#A6A4FF]/25 blur-[95px]"
          />
          <div
            data-liquid-orb
            className="liquid-orb-b absolute -right-[6%] bottom-[4%] h-[38vw] max-h-[500px] w-[38vw] max-w-[500px] bg-gradient-to-bl from-[#7976EB]/45 via-[#2824DC]/45 to-[#1B187A]/30 blur-[105px]"
          />
          <div
            data-liquid-orb
            className="liquid-orb-a absolute left-[36%] top-[48%] h-[26vw] max-h-[340px] w-[26vw] max-w-[340px] bg-gradient-to-r from-[#C9C8F6]/22 via-[#6460F6]/28 to-transparent blur-[85px]"
          />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[1680px] flex-1 flex-col justify-between px-[var(--gutter)]">
          {/* Top HUD: section label + live progress rail + clickable liquid glass chapter tabs */}
          <div className="mb-6 shrink-0 md:mb-9">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <p className="font-index text-[#9896F5]">UI/UX — Full Case Studies</p>
                <span className="hidden h-3 w-px bg-white/15 md:inline-block" aria-hidden="true" />
                <span className="font-index hidden text-[#D0CFD9] md:inline-block">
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
                      className={`font-index liquid-glass-pill flex items-center gap-2 rounded-full border px-3.5 py-1.5 transition-all duration-300 ${
                        isActive
                          ? 'border-[#9896F5]/45 bg-[#2824DC]/30 text-white shadow-[0_0_24px_rgba(40,36,220,0.35)]'
                          : 'border-white/[0.08] text-[#ABA9B5] hover:border-white/20 hover:text-white'
                      }`}
                    >
                      <span className={isActive ? 'text-[#C9C8F6]' : 'text-[#7A7889]'}>
                        0{i + 1}
                      </span>
                      <span>{project.shortTitle}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Live scroll progress rail */}
            <div className="mt-4 hidden h-[2px] w-full overflow-hidden rounded-full bg-white/10 md:block">
              <div
                ref={progressBarRef}
                className="h-full w-full bg-gradient-to-r from-[#2824DC] via-[#7976EB] to-[#E2E1FF] will-change-transform"
              />
            </div>
          </div>

          {/* Stacking Liquid Glass Deck Stage */}
          <div className="relative flex flex-col gap-6 md:min-h-0 md:flex-1">
            {FEATURED_CASE_STUDIES.map((project, idx) => {
              const reverse = idx % 2 === 1
              const tintClass = CARD_TINTS[idx % CARD_TINTS.length]
              return (
                <article
                  key={project.slug}
                  data-stack-card
                  onMouseMove={handleCardPointerMove}
                  style={{ zIndex: idx + 1 }}
                  className="group liquid-glass-card sticky top-20 overflow-hidden rounded-[28px] will-change-transform motion-safe:md:absolute motion-safe:md:inset-0 motion-safe:md:top-0"
                >
                  {/* Soft colored glass refraction wash that melts into background */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${tintClass}`}
                  />

                  {/* Soft feathered bottom edge blend into obsidian stage */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B0A0F]/45 to-transparent"
                  />

                  {/* Interactive cursor-reactive liquid specular highlight */}
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'radial-gradient(600px circle at var(--mx, 50%) var(--my, 35%), rgba(190, 188, 255, 0.14), rgba(40, 36, 220, 0.05) 45%, transparent 74%)',
                    }}
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  />

                  {/* Scroll-driven liquid glass specular sheen sweep */}
                  <div
                    data-liquid-sheen
                    aria-hidden="true"
                    className="liquid-sheen pointer-events-none absolute -inset-y-8 -left-1/2 z-20 w-[75%] will-change-transform"
                  />

                  {/* Subtle translucent veil applied when next liquid glass card overlays this card */}
                  <div
                    data-stack-dim
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 bg-[#090814] opacity-0"
                  />

                  {/* Card Inner Grid */}
                  <div className="relative z-10 grid h-full gap-6 p-5 sm:p-8 md:grid-cols-12 md:items-center md:gap-10 md:p-10 lg:p-12">
                    {/* Visual plate framed with soft seamless edge */}
                    <div className={`md:col-span-7 ${reverse ? 'md:order-2' : ''}`}>
                      <a
                        href={`/work/${project.slug}`}
                        onClick={(e) => openProject(e, project)}
                        onMouseEnter={() => setCursorState({ mode: 'view', label: 'Case' })}
                        onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                        className="relative block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#0B0A0F]/50 ring-1 ring-white/[0.08] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.55)] md:max-h-[58vh]"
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
                        <p className="font-index text-[#A8A6FF]">
                          0{idx + 1} / 0{FEATURED_CASE_STUDIES.length} · {project.categoryLabel}
                          {project.year ? ` · ${project.year}` : ''}
                        </p>

                        <h3 className="display-tight mt-4 text-3xl font-semibold text-white sm:text-4xl lg:text-5xl">
                          <a
                            href={`/work/${project.slug}`}
                            onClick={(e) => openProject(e, project)}
                            onMouseEnter={() => setCursorState({ mode: 'view', label: 'Case' })}
                            onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                            className="transition-colors group-hover:text-[#D5D4FF]"
                          >
                            {project.title}
                          </a>
                        </h3>

                        <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D0CFD9] sm:text-base">
                          {project.summary}
                        </p>

                        <div className="mt-6 flex flex-wrap gap-2">
                          <span className="font-index liquid-glass-pill rounded-full border border-white/[0.10] px-3.5 py-1.5 text-[#F2F1FA]">
                            {project.role}
                          </span>
                          <span className="font-index liquid-glass-pill rounded-full border border-white/[0.08] px-3.5 py-1.5 text-[#C8C7D6]">
                            {project.platform}
                          </span>
                        </div>

                        {project.caseStudy?.highlights?.length > 0 && (
                          <ul className="mt-6 hidden space-y-2 border-t border-white/[0.08] pt-5 lg:block">
                            {project.caseStudy.highlights.slice(0, 3).map((item) => (
                              <li
                                key={item.number}
                                className="flex items-baseline gap-3 text-sm text-[#D0CFD9]"
                              >
                                <span className="font-index text-[#A8A6FF]">{item.number}</span>
                                <span>{item.text}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-7 flex items-center justify-between border-t border-white/[0.08] pt-5">
                        <a
                          href={`/work/${project.slug}`}
                          onClick={(e) => openProject(e, project)}
                          onMouseEnter={() => setCursorState({ mode: 'view', label: 'Case' })}
                          onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                          className="liquid-glass-pill inline-flex items-center gap-2 rounded-full border border-white/[0.14] px-4 py-2 text-sm font-medium text-white transition-all duration-300 hover:border-[#9896F5]/55 hover:bg-[#2824DC]/40"
                        >
                          <RollingText>Read Case Study</RollingText>
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                        </a>

                        {idx < FEATURED_CASE_STUDIES.length - 1 && (
                          <span className="font-index hidden text-[#9E9CAD] md:inline">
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
