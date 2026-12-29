import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Columns2, Play, Plus, Rows3 } from 'lucide-react'
import { PROJECTS } from '../data/projects'
import { useTransition } from '../context/TransitionContext'
import { RevealText } from '../components/motion/RevealText'
import { RollingText } from '../components/motion/RollingText'
import { HairlineGrid } from '../components/ui/HairlineGrid'
import { ContactBand } from '../sections/ContactBand'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const { navigateTo, openLightbox, setCursorState } = useTransition()
  const [deckView, setDeckView] = useState('spread')

  const idx = PROJECTS.findIndex((p) => p.slug === slug)
  const project = idx >= 0 ? PROJECTS[idx] : null
  const prevProject = idx >= 0 ? PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length] : null
  const nextProject = idx >= 0 ? PROJECTS[(idx + 1) % PROJECTS.length] : null

  useEffect(() => {
    if (project) {
      document.title = `${project.title} — Muhammad Alfan`
    } else {
      document.title = 'Project Not Found — Muhammad Alfan'
    }
  }, [project])

  if (!project) {
    return (
      <main className="flex min-h-[75vh] flex-col items-center justify-center bg-[#0B0A0F] px-[var(--gutter)] pt-24 text-center text-[#F7F6F2]">
        <p className="font-index text-[#7976EB]">404 / Archive</p>
        <h1 className="display-tight mt-4 text-5xl font-semibold">Project not found.</h1>
        <button
          type="button"
          onClick={() => navigateTo('/work', 'Work Archive')}
          className="mt-8 inline-flex h-12 items-center gap-2 bg-[#2824DC] px-7 text-sm font-medium text-white hover:bg-[#3A36F0]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Archive</span>
        </button>
      </main>
    )
  }

  const isCaseStudy = project.type === 'case-study' && project.caseStudy

  return (
    <main className="bg-[#0B0A0F] text-[#F7F6F2]">
      {/* Hero header */}
      <section className="relative border-b border-white/12 pb-16 pt-32 md:pb-20 md:pt-40">
        <HairlineGrid variant="dark" />
        <div className="relative z-10 mx-auto max-w-[1680px] px-[var(--gutter)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-6">
            <a
              href="/work"
              onClick={(e) => {
                e.preventDefault()
                navigateTo('/work', 'Work Archive')
              }}
              onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
              onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
              className="group inline-flex items-center gap-2 font-index text-[#ABA9B5] transition-colors hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
              <span>All Projects</span>
            </a>

            <span className="font-index text-[#7976EB]">
              {project.index} / {isCaseStudy ? 'Case Study' : 'Visual Plate'}
            </span>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="font-index flex items-center gap-2 text-[#ABA9B5]">
                <Plus className="h-3 w-3 text-[#7976EB]" strokeWidth={1.75} />
                <span>{project.categoryLabel}</span>
              </p>
              <h1 className="display-tight mt-4 text-[clamp(2.6rem,5.8vw,5.6rem)] font-semibold">
                <RevealText immediate>{project.title}</RevealText>
              </h1>
            </div>

            <div className="flex flex-col items-start gap-4 lg:col-span-4 lg:items-end">
              {project.year && (
                <span className="font-index text-[#858391]">Year — {project.year}</span>
              )}
              {project.role && (
                <span className="font-index text-[#ABA9B5]">Role — {project.role}</span>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                  onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                  className="group inline-flex h-11 items-center gap-2.5 bg-[#2824DC] px-6 text-sm font-medium text-white transition-colors hover:bg-[#3A36F0]"
                >
                  <RollingText>View Live Project</RollingText>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Case Study Editorial Body (only for the 3 flagship UI/UX projects with real copy) */}
      {isCaseStudy && (
        <section className="relative bg-[#F7F6F2] py-20 text-[#17151D] md:py-28">
          <HairlineGrid variant="light" />
          <div className="relative z-10 mx-auto max-w-[1680px] px-[var(--gutter)]">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <p className="font-index text-[#2824DC]">Overview</p>
                <p className="mt-3 text-sm font-medium text-[var(--on-light-muted)]">
                  {project.caseStudy.eyebrow}
                </p>
              </div>
              <div className="lg:col-span-8">
                <p className="type-lead text-[#17151D]">
                  {project.caseStudy.overview}
                </p>
              </div>
            </div>

            {project.caseStudy.sections?.length > 0 && (
              <div className="mt-16 divide-y divide-[var(--line-light)] border-y border-[var(--line-light)]">
                {project.caseStudy.sections.map((sec) => (
                  <div key={sec.label} className="grid gap-6 py-12 lg:grid-cols-12">
                    <p className="font-index text-[#2824DC] lg:col-span-4">{sec.label}</p>
                    <div className="lg:col-span-8">
                      <h2 className="display-tight text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                        {sec.heading}
                      </h2>
                      <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--on-light-muted)]">
                        {sec.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {project.caseStudy.userFlow && (
              <div className="mt-16">
                <p className="font-index text-[#2824DC]">User Flow</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {project.caseStudy.userFlow.map((step, i) => (
                    <div key={step} className="flex items-center gap-3">
                      <span className="border border-[var(--line-light-strong)] bg-white px-4 py-2 text-sm font-medium text-[#17151D]">
                        {step}
                      </span>
                      {i < project.caseStudy.userFlow.length - 1 && (
                        <ArrowRight className="h-4 w-4 text-[#2824DC]" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {project.caseStudy.highlights && (
              <div className="mt-16 grid gap-6 border-t border-[var(--line-light)] pt-12 sm:grid-cols-2 lg:grid-cols-4">
                {project.caseStudy.highlights.map((h) => (
                  <div key={h.number}>
                    <span className="font-index text-[#2824DC]">{h.number}</span>
                    <p className="mt-2.5 text-base font-medium leading-snug text-[#17151D]">
                      {h.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Visual Gallery Plates (click any plate to zoom in Lightbox) */}
      <section className="relative bg-[#0B0A0F] py-20 md:py-28">
        <HairlineGrid variant="dark" />
        <div className="relative z-10 mx-auto max-w-[1680px] px-[var(--gutter)]">
          {/* Sequential Proposal Deck (strict 01 -> N horizontal reading order) */}
          {project.proposalSlides?.length > 0 && (
            <div className="mb-20 md:mb-28">
              <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-5">
                <div>
                  <p className="font-index text-[#7976EB]">
                    Design Proposal Deck (01 — {String(project.proposalSlides.length).padStart(2, '0')})
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-index hidden text-[#858391] sm:inline">
                    Click any slide to inspect full size
                  </span>
                  <div className="inline-flex border border-white/15 bg-[#14131A]">
                    <button
                      type="button"
                      onClick={() => setDeckView('spread')}
                      aria-pressed={deckView === 'spread'}
                      onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                      onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                      className={`font-index inline-flex h-8 items-center gap-1.5 px-3 transition-colors ${
                        deckView === 'spread'
                          ? 'bg-[#2824DC] text-white'
                          : 'text-[#ABA9B5] hover:text-white'
                      }`}
                    >
                      <Columns2 className="h-3.5 w-3.5" />
                      <span>Spread</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeckView('stack')}
                      aria-pressed={deckView === 'stack'}
                      onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                      onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                      className={`font-index inline-flex h-8 items-center gap-1.5 px-3 transition-colors ${
                        deckView === 'stack'
                          ? 'bg-[#2824DC] text-white'
                          : 'text-[#ABA9B5] hover:text-white'
                      }`}
                    >
                      <Rows3 className="h-3.5 w-3.5" />
                      <span>Slides</span>
                    </button>
                  </div>
                </div>
              </div>

              <div
                className={
                  deckView === 'spread'
                    ? 'grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8'
                    : 'mx-auto flex max-w-5xl flex-col gap-8'
                }
              >
                {project.proposalSlides.map((slide, i) => (
                  <button
                    key={slide.src}
                    type="button"
                    onClick={() =>
                      openLightbox({
                        title: `${project.title} — Design Proposal`,
                        images: project.proposalSlides,
                        index: i,
                      })
                    }
                    onMouseEnter={() => setCursorState({ mode: 'view', label: 'Zoom' })}
                    onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                    className="group block w-full overflow-hidden border border-white/12 bg-[#14131A] text-left transition-colors hover:border-[#7976EB]/60"
                  >
                    <div className="aspect-[16/9] w-full overflow-hidden bg-[#14131A]">
                      <img
                        src={slide.src}
                        alt={slide.alt}
                        loading={i < 4 ? 'eager' : 'lazy'}
                        className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.015]"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-3">
                      <span className="font-index text-[#7976EB]">
                        {String(i + 1).padStart(2, '0')} / {String(project.proposalSlides.length).padStart(2, '0')}
                      </span>
                      <span className="truncate text-xs font-medium text-[#ABA9B5] transition-colors group-hover:text-white">
                        {slide.label}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mb-10 flex items-center justify-between border-b border-white/12 pb-5">
            <p className="font-index text-[#7976EB]">
              {project.proposalSlides?.length ? 'Event Campaign Visual' : 'Visual Plates'} (
              {String(project.images.length).padStart(2, '0')})
            </p>
            <span className="font-index text-[#858391]">Click any image to inspect full size</span>
          </div>

          {project.images.length >= 3 ? (
            <div className="columns-1 gap-6 sm:columns-2 md:gap-8 lg:columns-3">
              {project.images.map((img, i) => (
                <button
                  key={`${img.src}-${i}`}
                  type="button"
                  onClick={() =>
                    openLightbox({
                      title: project.title,
                      images: project.images,
                      index: i,
                    })
                  }
                  onMouseEnter={() => setCursorState({ mode: 'view', label: 'Zoom' })}
                  onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                  className="group relative mb-6 block w-full break-inside-avoid overflow-hidden border border-white/12 bg-[#14131A] text-left md:mb-8"
                >
                  <img
                    src={img.src}
                    alt={img.alt}
                    loading={i < 3 ? 'eager' : 'lazy'}
                    className="h-auto w-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.015]"
                  />
                </button>
              ))}
            </div>
          ) : (
            <div
              className={`grid gap-6 md:gap-8 ${
                project.images.length === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
              }`}
            >
              {project.images.map((img, i) => {
                const spanFull = i === 0 && project.images.length > 1 && project.images.length % 2 === 1
                return (
                  <button
                    key={`${img.src}-${i}`}
                    type="button"
                    onClick={() =>
                      openLightbox({
                        title: project.title,
                        images: project.images,
                        index: i,
                      })
                    }
                    onMouseEnter={() => setCursorState({ mode: 'view', label: 'Zoom' })}
                    onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                    className={`group relative overflow-hidden border border-white/12 bg-[#14131A] text-left ${
                      spanFull ? 'md:col-span-2' : ''
                    }`}
                  >
                    <img
                      src={img.src}
                      alt={img.alt}
                      loading={i < 3 ? 'eager' : 'lazy'}
                      className="h-auto w-full object-contain transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.015]"
                    />
                  </button>
                )
              })}
            </div>
          )}

          {/* Motion & Video Reels (for projects with Google Drive video campaigns) */}
          {project.videos?.length > 0 && (
            <div className="mt-20 md:mt-28">
              <div className="mb-10 flex items-center justify-between border-b border-white/12 pb-5">
                <p className="font-index text-[#7976EB]">
                  Motion &amp; Video Reels ({String(project.videos.length).padStart(2, '0')})
                </p>
                <span className="font-index text-[#858391]">Click any reel to play</span>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:gap-8 lg:grid-cols-3">
                {project.videos.map((video, i) => (
                  <button
                    key={video.id}
                    type="button"
                    onClick={() =>
                      openLightbox({
                        title: `${project.title} — Motion Reels`,
                        images: project.videos,
                        index: i,
                      })
                    }
                    onMouseEnter={() => setCursorState({ mode: 'view', label: 'Play' })}
                    onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                    className="group relative aspect-[9/16] w-full overflow-hidden border border-white/12 bg-[#14131A] text-left"
                  >
                    <img
                      src={video.poster}
                      alt={video.alt}
                      loading={i < 3 ? 'eager' : 'lazy'}
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0A0F]/60 via-transparent to-[#0B0A0F]/20 transition-opacity duration-500 group-hover:opacity-80"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/35 bg-[#0B0A0F]/65 text-white backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:border-[#7976EB] group-hover:bg-[#2824DC]"
                    >
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                    <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between">
                      <span className="font-index badge-obsidian px-2.5 py-1 text-white">
                        {String(i + 1).padStart(2, '0')} / Reel
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Contextual Previous / Next Project Navigation */}
          <nav
            aria-label="Adjacent projects"
            className="mt-20 grid gap-6 border-t border-white/12 pt-12 sm:grid-cols-2"
          >
            {prevProject && (
              <a
                href={`/work/${prevProject.slug}`}
                onClick={(e) => {
                  e.preventDefault()
                  navigateTo(`/work/${prevProject.slug}`, prevProject.shortTitle)
                }}
                onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                className="group flex flex-col border border-white/12 p-6 transition-colors hover:border-[#7976EB] sm:p-8"
              >
                <span className="font-index flex items-center gap-2 text-[#858391]">
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" />
                  <span>Previous · {prevProject.index}</span>
                </span>
                <span className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white group-hover:text-[#C9C8F6]">
                  {prevProject.title}
                </span>
              </a>
            )}

            {nextProject && (
              <a
                href={`/work/${nextProject.slug}`}
                onClick={(e) => {
                  e.preventDefault()
                  navigateTo(`/work/${nextProject.slug}`, nextProject.shortTitle)
                }}
                onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                className="group flex flex-col border border-white/12 p-6 text-left transition-colors hover:border-[#7976EB] sm:items-end sm:p-8 sm:text-right"
              >
                <span className="font-index flex items-center gap-2 text-[#858391]">
                  <span>Next · {nextProject.index}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
                <span className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-white group-hover:text-[#C9C8F6]">
                  {nextProject.title}
                </span>
              </a>
            )}
          </nav>
        </div>
      </section>

      <ContactBand />
    </main>
  )
}
