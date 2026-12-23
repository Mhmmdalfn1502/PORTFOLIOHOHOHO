import { useEffect, useRef } from 'react'
import { Plus } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE } from '../data/profile'
import { RevealText } from '../components/motion/RevealText'
import { HairlineGrid } from '../components/ui/HairlineGrid'

gsap.registerPlugin(ScrollTrigger)

export function About() {
  const sectionRef = useRef(null)
  const portraitRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || !portraitRef.current) return undefined
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return undefined

    const ctx = gsap.context(() => {
      gsap.fromTo(
        portraitRef.current,
        { yPercent: -4, scale: 1.05 },
        {
          yPercent: 5,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative bg-[#F7F6F2] py-24 text-[#17151D] md:py-36"
    >
      <HairlineGrid variant="light" />

      <div className="relative z-10 mx-auto max-w-[1680px] px-[var(--gutter)]">
        {/* Top index bar */}
        <div className="flex items-center justify-between border-b border-[var(--line-light)] pb-5">
          <p className="font-index flex items-center gap-2 text-[#2824DC]">
            <Plus className="h-3 w-3" strokeWidth={1.75} />
            <span>03 / A Little About Me</span>
          </p>
          <span className="font-index hidden text-[var(--on-light-subtle)] sm:inline">
            Based in {PROFILE.location}
          </span>
        </div>

        {/* Asymmetric portrait + narrative */}
        <div className="mt-12 grid gap-12 md:grid-cols-12 md:gap-16">
          {/* Portrait plate — clean, zero stray pills */}
          <div className="md:col-span-5 lg:col-span-4">
            <div className="relative aspect-[3/4] overflow-hidden border border-[var(--line-light)] bg-[#E7E5DE]">
              <img
                ref={portraitRef}
                src={PROFILE.portraitUrl}
                alt="Muhammad Alfan portrait"
                loading="lazy"
                className="h-full w-full object-cover object-top will-change-transform"
              />
              {/* Subtle cobalt optical corner registration */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-[#2824DC]/12 to-transparent"
              />
              <span className="font-index absolute bottom-3 left-3 bg-[#17151D] px-2.5 py-1 text-[#F7F6F2]">
                FIG 02 / {PROFILE.name}
              </span>
            </div>
          </div>

          {/* Copy + quote + facts */}
          <div className="flex flex-col justify-between md:col-span-7 lg:col-span-8">
            <div>
              <h2 className="type-section max-w-2xl font-semibold">
                <RevealText>
                  Designer with a thing for{' '}
                  <span className="font-editorial font-normal text-[#2824DC]">details.</span>
                </RevealText>
              </h2>

              <div className="type-body mt-9 max-w-2xl space-y-5 text-[var(--on-light-muted)]">
                {PROFILE.aboutParagraphs.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
              </div>

              {/* Authentic personal philosophy quote from Figma PORTFOLIO.2.0 */}
              <blockquote className="mt-12 border-l-2 border-[#2824DC] pl-6">
                <p className="font-editorial text-3xl leading-[1.2] text-[#17151D] sm:text-4xl">
                  &ldquo;{PROFILE.quote}&rdquo;
                </p>
                <footer className="font-index mt-3 text-[var(--on-light-subtle)]">
                  — {PROFILE.name}
                </footer>
              </blockquote>
            </div>

            {/* Metadata ledger */}
            <div className="mt-14 grid gap-6 border-t border-[var(--line-light)] pt-7 sm:grid-cols-3">
              {PROFILE.meta.map((item) => (
                <div key={item.label}>
                  <p className="font-index text-[var(--on-light-subtle)]">{item.label}</p>
                  <p className="mt-2 text-base font-medium leading-snug text-[#17151D]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
