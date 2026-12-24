import { useEffect, useRef } from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FEATURED_CASE_STUDIES, PROJECTS, TOP_FIVE_BRANDS } from '../data/projects'
import { useTransition } from '../context/TransitionContext'
import { RevealText } from '../components/motion/RevealText'
import { RollingText } from '../components/motion/RollingText'
import { HairlineGrid } from '../components/ui/HairlineGrid'

gsap.registerPlugin(ScrollTrigger)

export function SelectedWorks() {
  const sectionRef = useRef(null)
  const { navigateTo, setCursorState } = useTransition()

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return undefined

    const ctx = gsap.context(() => {
      const plates = section.querySelectorAll('[data-parallax-img]')
      plates.forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6, scale: 1.08 },
          {
            yPercent: 6,
            scale: 1.02,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('[data-work-card]'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      })
    }, section)

    return () => ctx.revert()
  }, [])

  const openProject = (e, project) => {
    e.preventDefault()
    navigateTo(`/work/${project.slug}`, project.shortTitle)
  }

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative border-t border-white/10 bg-[#0B0A0F] py-24 text-[#F7F6F2] md:py-36"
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
              Four end-to-end UI/UX case studies presented with full process context — from user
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

        {/* 3 Flagship UI/UX Case Studies — alternating editorial 12-col split */}
        <div className="mt-16 md:mt-20">
          <div className="mb-4">
            <p className="font-index text-[#7976EB]">UI/UX — Full Case Studies</p>
          </div>
          <div className="divide-y divide-white/12">
            {FEATURED_CASE_STUDIES.map((project, idx) => {
              const reverse = idx % 2 === 1
              return (
                <article
                  key={project.slug}
                  data-work-card
                  className="group grid gap-8 py-14 md:grid-cols-12 md:items-center md:gap-12 md:py-20"
                >
                  {/* Visual plate */}
                  <div className={`md:col-span-7 ${reverse ? 'md:order-2' : ''}`}>
                    <a
                      href={`/work/${project.slug}`}
                      onClick={(e) => openProject(e, project)}
                      onMouseEnter={() => setCursorState({ mode: 'view', label: 'Case' })}
                      onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                      className="relative block aspect-[16/10] w-full overflow-hidden border border-white/10 bg-[#14131A]"
                    >
                      <img
                        data-parallax-img
                        src={project.cover}
                        alt={`${project.title} preview`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] will-change-transform"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 refraction-veil"
                      />
                    </a>
                  </div>

                  {/* Editorial metadata */}
                  <div className={`flex flex-col justify-between md:col-span-5 ${reverse ? 'md:order-1' : ''}`}>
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
                      <p className="mt-5 max-w-md text-base leading-relaxed text-[#ABA9B5]">
                        {project.summary}
                      </p>

                      <div className="mt-7 flex flex-wrap gap-2">
                        <span className="font-index border border-white/15 px-3 py-1.5 text-[#E6E5EB]">
                          {project.role}
                        </span>
                        <span className="font-index border border-white/15 px-3 py-1.5 text-[#ABA9B5]">
                          {project.platform}
                        </span>
                      </div>
                    </div>

                    <div className="mt-9 border-t border-white/10 pt-5">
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
