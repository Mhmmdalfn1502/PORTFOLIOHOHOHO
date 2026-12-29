import { Plus } from 'lucide-react'
import { CAPABILITIES, EDUCATION, RECOGNITION, TOOLKIT } from '../data/profile'
import { PROJECTS } from '../data/projects'
import { RevealText } from '../components/motion/RevealText'
import { HairlineGrid } from '../components/ui/HairlineGrid'

export function Capabilities() {
  const stats = [
    { value: String(PROJECTS.length), label: 'Archived Projects' },
    { value: '03', label: 'Core Disciplines' },
    { value: `${TOOLKIT.length}`, label: 'Design Tools' },
  ]

  return (
    <section
      id="capabilities"
      className="relative overflow-x-clip bg-[#17151D] py-24 text-[#F7F6F2] md:py-36"
    >
      <HairlineGrid variant="dark" />

      {/* Ambient liquid cobalt/indigo orbs behind frosted capabilities cards */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="liquid-orb-a absolute -left-[10%] top-[14%] h-[38vw] max-h-[480px] w-[38vw] max-w-[480px] bg-gradient-to-tr from-[#2824DC]/40 via-[#5B57F5]/26 to-transparent blur-[110px]" />
        <div className="liquid-orb-b absolute -right-[8%] bottom-[16%] h-[34vw] max-h-[440px] w-[34vw] max-w-[440px] bg-gradient-to-bl from-[#7976EB]/32 via-[#2824DC]/28 to-transparent blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1680px] px-[var(--gutter)]">
        {/* Top index */}
        <div className="flex items-center justify-between border-b border-white/12 pb-5">
          <p className="font-index flex items-center gap-2 text-[#7976EB]">
            <Plus className="h-3 w-3" strokeWidth={1.75} />
            <span>05 / Capabilities &amp; Credentials</span>
          </p>
          <span className="font-index hidden text-[#858391] sm:inline">
            Brand · UI/UX · Campaign
          </span>
        </div>

        {/* Heading + 3 core disciplines */}
        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="type-section font-semibold">
              <RevealText>
                Design that solves a{' '}
                <span className="font-editorial font-normal text-[#C9C8F6]">problem</span>, not just
                fills a space.
              </RevealText>
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-[#ABA9B5]">
              Bridging brand communication, visual storytelling, and UI/UX product thinking so every
              touchpoint feels intentional, coherent, and effortless to use.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {CAPABILITIES.map((cap) => (
              <div
                key={cap.index}
                className="liquid-glass-card grid gap-4 rounded-3xl p-7 sm:grid-cols-12 sm:items-baseline sm:p-8"
              >
                <span className="font-index text-[#A8A6FF] sm:col-span-2">{cap.index}</span>
                <h3 className="text-2xl font-semibold tracking-[-0.03em] text-white sm:col-span-4">
                  {cap.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#C8C7D6] sm:col-span-6">
                  {cap.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Metrics row (real counts, translucent liquid glass) */}
        <div className="mt-16 grid gap-5 sm:grid-cols-3">
          {stats.map((item) => (
            <div key={item.label} className="liquid-glass-card rounded-3xl p-7 sm:p-9">
              <p className="display-tight text-6xl font-semibold text-white sm:text-7xl">
                {item.value}
              </p>
              <p className="font-index mt-3 text-[#A8A6FF]">{item.label}</p>
            </div>
          ))}
        </div>

        {/* Education & Recognition (from real CV & Figma) */}
        <div className="mt-16 grid gap-6 lg:grid-cols-12">
          <div className="liquid-glass-card rounded-3xl p-7 sm:p-9 lg:col-span-5">
            <p className="font-index text-[#A8A6FF]">Education</p>
            <div className="mt-6 space-y-6">
              {EDUCATION.map((edu) => (
                <div key={edu.institution} className="border-b border-white/[0.08] pb-6 last:border-b-0 last:pb-0">
                  <span className="font-index text-[#858391]">{edu.period}</span>
                  <h3 className="mt-1.5 text-xl font-semibold tracking-[-0.02em] text-white">
                    {edu.institution}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#C8C7D6]">{edu.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="liquid-glass-card rounded-3xl p-7 sm:p-9 lg:col-span-7">
            <p className="font-index text-[#A8A6FF]">Awards, Speaking &amp; Certifications</p>
            <ul className="mt-6 divide-y divide-white/[0.08]">
              {RECOGNITION.map((rec) => (
                <li
                  key={rec.title}
                  className="grid gap-1.5 py-4 first:pt-0 last:pb-0 sm:grid-cols-12 sm:items-baseline sm:gap-4"
                >
                  <span className="font-index text-[#858391] sm:col-span-2">{rec.year}</span>
                  <span className="text-sm font-medium text-white sm:col-span-6">{rec.title}</span>
                  <span className="text-xs text-[#C8C7D6] sm:col-span-4 sm:text-right">
                    {rec.issuer}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Clean editorial toolkit row — liquid glass pills */}
        <div className="mt-20 border-t border-white/10 pt-10">
          <p className="font-index mb-6 text-[#858391]">Design Toolkit</p>
          <div className="marquee-wrap overflow-hidden">
            <div className="marquee-track items-center gap-4">
              {[...TOOLKIT, ...TOOLKIT, ...TOOLKIT].map((tool, i) => (
                <div
                  key={`${tool.name}-${i}`}
                  className="liquid-glass-pill flex shrink-0 items-baseline gap-2.5 rounded-full border border-white/[0.08] px-5 py-2.5"
                >
                  <span className="text-base font-medium tracking-[-0.02em] text-[#F7F6F2]/95">
                    {tool.name}
                  </span>
                  <span className="font-index text-[#A8A6FF]">{tool.category}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
