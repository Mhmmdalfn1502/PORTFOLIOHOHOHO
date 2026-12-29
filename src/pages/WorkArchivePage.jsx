import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, LayoutGrid, List, Plus } from 'lucide-react'
import { FILTER_GROUPS, PROJECTS } from '../data/projects'
import { useTransition } from '../context/TransitionContext'
import { RevealText } from '../components/motion/RevealText'
import { HairlineGrid } from '../components/ui/HairlineGrid'
import { ContactBand } from '../sections/ContactBand'

export default function WorkArchivePage() {
  const [filter, setFilter] = useState('All')
  const [view, setView] = useState('grid')
  const { navigateTo, setCursorState } = useTransition()

  useEffect(() => {
    document.title = `Work Archive (${PROJECTS.length}) — Muhammad Alfan`
  }, [])

  const filtered = useMemo(() => {
    if (filter === 'All') return PROJECTS
    return PROJECTS.filter((p) => p.filterGroup === filter)
  }, [filter])

  const openProject = (e, project) => {
    e.preventDefault()
    navigateTo(`/work/${project.slug}`, project.shortTitle)
  }

  return (
    <main className="bg-[#0B0A0F] text-[#F7F6F2]">
      <section className="relative overflow-x-clip pb-28 pt-36 md:pt-44">
        <HairlineGrid variant="dark" />

        {/* Ambient morphing liquid orbs behind archive page */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="liquid-orb-a absolute -left-[10%] top-[4%] h-[36vw] max-h-[480px] w-[36vw] max-w-[480px] bg-gradient-to-tr from-[#2824DC]/42 via-[#5B57F5]/28 to-transparent blur-[110px]" />
          <div className="liquid-orb-b absolute -right-[8%] top-[28%] h-[34vw] max-h-[440px] w-[34vw] max-w-[440px] bg-gradient-to-bl from-[#7976EB]/30 via-[#2824DC]/26 to-transparent blur-[110px]" />
        </div>

        <div className="relative z-10 mx-auto max-w-[1680px] px-[var(--gutter)]">
          {/* Header */}
          <div className="border-b border-white/12 pb-12">
            <p className="font-index flex items-center gap-2 text-[#7976EB]">
              <Plus className="h-3 w-3" strokeWidth={1.75} />
              <span>Archive / 01 — {String(PROJECTS.length).padStart(2, '0')}</span>
            </p>
            <div className="mt-4 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <h1 className="type-section font-semibold">
                <RevealText immediate>
                  Selected <span className="font-editorial font-normal text-[#C9C8F6]">archive.</span>
                </RevealText>
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-[#ABA9B5] md:text-right">
                All {PROJECTS.length} works — five featured brand campaigns, four full UI/UX case
                studies, and visual plates spanning campaigns, products, and brand identity.
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-5 border-b border-white/12 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter projects">
              {FILTER_GROUPS.map((group) => {
                const active = filter === group
                const count =
                  group === 'All'
                    ? PROJECTS.length
                    : PROJECTS.filter((p) => p.filterGroup === group).length
                return (
                  <button
                    key={group}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(group)}
                    onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                    onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                    className={`font-index liquid-glass-pill h-9 rounded-full border px-4 transition-all duration-300 ${
                      active
                        ? 'border-[#9896F5]/55 bg-[#2824DC]/45 text-white shadow-[0_0_24px_rgba(40,36,220,0.35)]'
                        : 'border-white/[0.08] text-[#ABA9B5] hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {group} ({count})
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Grid view"
                onClick={() => setView('grid')}
                className={`liquid-glass-pill flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 ${
                  view === 'grid'
                    ? 'border-[#9896F5]/55 bg-[#2824DC]/35 text-white'
                    : 'border-white/[0.08] text-[#ABA9B5] hover:text-white'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Index list view"
                onClick={() => setView('index')}
                className={`liquid-glass-pill flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 ${
                  view === 'index'
                    ? 'border-[#9896F5]/55 bg-[#2824DC]/35 text-white'
                    : 'border-white/[0.08] text-[#ABA9B5] hover:text-white'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Grid View — curated asymmetric contact sheet */}
          {view === 'grid' ? (
            <div className="mt-14 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project, idx) => (
                <a
                  key={project.slug}
                  href={`/work/${project.slug}`}
                  onClick={(e) => openProject(e, project)}
                  onMouseEnter={() =>
                    setCursorState({
                      mode: 'view',
                      label: project.type === 'case-study' ? 'Case' : 'Plate',
                    })
                  }
                  onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                  className="group block"
                >
                  <div
                    className={`relative aspect-[4/3] overflow-hidden rounded-2xl ring-1 ring-white/[0.09] transition-all duration-500 group-hover:ring-[#7976EB]/45 ${
                      project.coverFit === 'logo' ? 'bg-white' : 'bg-[#14131A]'
                    }`}
                  >
                    <img
                      src={project.cover}
                      alt={`${project.title} preview`}
                      loading={idx < 6 ? 'eager' : 'lazy'}
                      className={`h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${
                        project.coverFit === 'logo'
                          ? 'object-contain p-2 sm:p-3'
                          : 'object-cover'
                      }`}
                    />
                    {project.type === 'case-study' && (
                      <span className="font-index absolute left-3 top-3 rounded-full bg-[#2824DC]/85 px-3 py-1 text-white backdrop-blur-md">
                        Case Study
                      </span>
                    )}
                    <span className="font-index badge-obsidian absolute bottom-3 right-3 rounded-full px-2.5 py-1 text-white backdrop-blur-md">
                      {project.proposalSlides?.length
                        ? `${project.proposalSlides.length} slides · ${project.images.length} ${project.images.length === 1 ? 'img' : 'imgs'}`
                        : `${project.images.length} ${project.images.length === 1 ? 'img' : 'imgs'}${project.videos?.length ? ` · ${project.videos.length} reels` : ''}`}
                    </span>
                  </div>

                  <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-white/12 pb-3.5">
                    <div className="min-w-0">
                      <p className="font-index text-[#858391]">
                        {project.index} / {project.categoryLabel}
                      </p>
                      <h2 className="mt-1 truncate text-xl font-medium tracking-[-0.02em] text-white transition-colors group-hover:text-[#C9C8F6]">
                        {project.title}
                      </h2>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#858391] transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#7976EB]" />
                  </div>
                </a>
              ))}
            </div>
          ) : (
            /* Index Ledger View */
            <div className="mt-4 divide-y divide-white/12">
              {filtered.map((project) => (
                <a
                  key={project.slug}
                  href={`/work/${project.slug}`}
                  onClick={(e) => openProject(e, project)}
                  onMouseEnter={() =>
                    setCursorState({
                      mode: 'view',
                      label: project.type === 'case-study' ? 'Case' : 'Plate',
                    })
                  }
                  onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                  className="group grid items-center gap-4 py-5 transition-colors hover:bg-white/[0.03] sm:grid-cols-12 sm:px-3"
                >
                  <span className="font-index text-[#7976EB] sm:col-span-1">{project.index}</span>
                  <span className="text-xl font-medium tracking-[-0.02em] text-white group-hover:text-[#C9C8F6] sm:col-span-5">
                    {project.title}
                  </span>
                  <span className="font-index text-[#ABA9B5] sm:col-span-3">
                    {project.categoryLabel}
                  </span>
                  <span className="font-index text-[#858391] sm:col-span-2">
                    {project.type === 'case-study' ? 'Case Study' : 'Visual Plate'}
                  </span>
                  <span className="flex justify-end sm:col-span-1">
                    <ArrowUpRight className="h-4 w-4 text-[#858391] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#7976EB]" />
                  </span>
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      <ContactBand />
    </main>
  )
}
