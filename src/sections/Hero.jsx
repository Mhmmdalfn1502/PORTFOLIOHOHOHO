import { useEffect, useRef } from 'react'
import { ArrowDownRight, ArrowUpRight, Plus } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROFILE } from '../data/profile'
import { useLocalTime } from '../hooks/useLocalTime'
import { useTransition } from '../context/TransitionContext'
import { OpticalPlane } from '../components/motion/OpticalPlane'
import { RevealText } from '../components/motion/RevealText'
import { MagneticButton } from '../components/motion/MagneticButton'
import { RollingText } from '../components/motion/RollingText'
import { HairlineGrid } from '../components/ui/HairlineGrid'

gsap.registerPlugin(ScrollTrigger)

export function Hero() {
  const sectionRef = useRef(null)
  const wordmarkRef = useRef(null)
  const planeWrapRef = useRef(null)
  const localTime = useLocalTime()
  const { navigateTo, openContact, setCursorState } = useTransition()

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return undefined
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return undefined

    const ctx = gsap.context(() => {
      if (wordmarkRef.current) {
        gsap.to(wordmarkRef.current, {
          yPercent: 18,
          opacity: 0.4,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      }
      if (planeWrapRef.current) {
        gsap.to(planeWrapRef.current, {
          yPercent: 12,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        })
      }
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#0B0A0F] pt-[72px] text-[#F7F6F2]"
    >
      {/* Background real-time cobalt chromatic refraction optical stage */}
      <div
        ref={planeWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 opacity-90 will-change-transform"
      >
        <OpticalPlane intensity={0.95} />
      </div>

      {/* Architectural hairline framing */}
      <HairlineGrid variant="dark" className="z-[1]" />

      {/* Top micro metadata row */}
      <div className="relative z-10 mx-auto w-full max-w-[1680px] border-t border-white/10 px-[var(--gutter)] pt-6">
        <div className="grid grid-cols-2 items-start gap-4 md:grid-cols-4">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#2824DC] ring-4 ring-[#2824DC]/25" />
            <span className="font-index text-[#F7F6F2]">Available for work</span>
          </div>

          <div className="hidden md:block">
            <span className="font-index text-[#ABA9B5]">{PROFILE.roleLine}</span>
          </div>

          <div className="text-right md:text-left">
            <span className="font-index text-[#ABA9B5]">
              Bogor, ID · {localTime ? `${localTime} WIB` : 'WIB'}
            </span>
          </div>

          <div className="hidden items-center justify-end gap-2 md:flex">
            <Plus className="h-3 w-3 text-[#7976EB]" strokeWidth={1.75} />
            <span className="font-index text-[#ABA9B5]">Portfolio — 2026</span>
          </div>
        </div>
      </div>

      {/* Middle editorial thesis + puzzle mark */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[1680px] px-[var(--gutter)] py-12 md:py-16">
        <div className="grid items-end gap-10 md:grid-cols-12">
          <div className="md:col-span-8">
            <p className="font-index mb-5 text-[#7976EB]">01 / Introduction</p>
            <p className="type-lead max-w-2xl font-normal text-[#E6E5EB]">
              <RevealText immediate delay={0.12} blur>
                I&apos;m <strong className="font-semibold text-white">Muhammad Alfan</strong> —
                crafting visual identities, digital products, and responsive interfaces where every
                detail <span className="font-editorial text-[1.15em] text-[#C9C8F6]">makes sense.</span>
              </RevealText>
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <MagneticButton
                as="a"
                href="#work"
                onClick={(e) => {
                  e.preventDefault()
                  navigateTo('/#work', 'Selected Work')
                }}
                onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                className="group inline-flex h-12 items-center gap-3 bg-[#2824DC] px-7 text-sm font-medium text-white transition-colors hover:bg-[#3A36F0]"
              >
                <RollingText>View Selected Work</RollingText>
                <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </MagneticButton>

              <MagneticButton
                as="button"
                type="button"
                onClick={openContact}
                onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                className="group inline-flex h-12 items-center gap-3 border border-white/20 bg-[#0B0A0F]/45 px-7 text-sm font-medium text-[#F7F6F2] backdrop-blur-sm transition-colors hover:border-white/50 hover:bg-white/10"
              >
                <RollingText>Start a Conversation</RollingText>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </MagneticButton>
            </div>
          </div>

          {/* Right geometric puzzle emblem + crosshair specimen */}
          <div className="hidden flex-col items-end justify-end md:col-span-4 md:flex">
            <div className="relative flex h-44 w-44 items-center justify-center border border-white/12 bg-[#0B0A0F]/30 backdrop-blur-[3px] lg:h-52 lg:w-52">
              <span className="font-index absolute left-3 top-2.5 text-[#ABA9B5]">FIG 01</span>
              <span className="font-index absolute bottom-2.5 right-3 text-[#7976EB]">MARK</span>
              <img
                src="/brand/mark-white.png"
                alt="Muhammad Alfan emblem"
                className="h-24 w-24 object-contain opacity-95 drop-shadow-[0_0_32px_rgba(40,36,220,0.45)] transition-transform duration-700 ease-out hover:rotate-12 lg:h-28 lg:w-28"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom monumental cropped display wordmark + optical refraction veil */}
      <div className="relative z-10 w-full border-t border-white/10">
        <div
          ref={wordmarkRef}
          className="mx-auto max-w-[1680px] overflow-hidden px-[var(--gutter)] pb-2 pt-4 will-change-transform md:pt-6"
        >
          <h1 className="display-hero select-none text-[clamp(3.3rem,12.2vw,12.4rem)] font-bold uppercase text-[#F7F6F2]">
            <RevealText immediate delay={0.05} y="85%">
              Alfan<span className="text-[#2824DC]">.</span>
              <span className="font-editorial ml-[0.14em] text-[0.72em] font-normal lowercase tracking-[-0.02em] text-[#C9C8F6]">
                studio
              </span>
            </RevealText>
          </h1>
        </div>

        {/* Subtle fluted refractive base edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-5 w-full border-t border-white/10 fluted-glass"
        />
      </div>
    </section>
  )
}
