import { useEffect, useRef } from 'react'
import { Plus } from 'lucide-react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PROCESS_STEPS } from '../data/profile'
import { RevealText } from '../components/motion/RevealText'
import { HairlineGrid } from '../components/ui/HairlineGrid'

gsap.registerPlugin(ScrollTrigger)

export function Process() {
  const sectionRef = useRef(null)
  const barRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section || !barRef.current) return undefined
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return undefined

    const ctx = gsap.context(() => {
      gsap.fromTo(
        barRef.current,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 70%',
            end: 'bottom 80%',
            scrub: true,
          },
        },
      )

      const cards = section.querySelectorAll('[data-process-step]')
      gsap.fromTo(
        cards,
        { y: 20, opacity: 0.01 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.06,
          ease: 'expo.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 92%',
            once: true,
          },
        },
      )
    }, section)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="process"
      className="relative overflow-x-clip border-t border-[var(--line-light)] bg-[#F7F6F2] py-24 text-[#17151D] md:py-36"
    >
      <HairlineGrid variant="light" />

      {/* Subtle ambient cobalt-mist orbs behind glass process steps */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="liquid-orb-a absolute left-[12%] top-[28%] h-[30vw] max-h-[380px] w-[30vw] max-w-[380px] bg-gradient-to-tr from-[#2824DC]/14 via-[#7976EB]/14 to-transparent blur-[95px]" />
        <div className="liquid-orb-b absolute right-[8%] bottom-[12%] h-[28vw] max-h-[360px] w-[28vw] max-w-[360px] bg-gradient-to-bl from-[#7976EB]/16 via-[#C9C8F6]/22 to-transparent blur-[95px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1680px] px-[var(--gutter)]">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="font-index flex items-center gap-2 text-[#2824DC]">
              <Plus className="h-3 w-3" strokeWidth={1.75} />
              <span>06 / My Process</span>
            </p>
            <h2 className="type-section mt-4 max-w-3xl font-semibold">
              <RevealText>
                Good work starts before the{' '}
                <span className="font-editorial font-normal text-[#2824DC]">pixels.</span>
              </RevealText>
            </h2>
          </div>
          <p className="font-index text-[var(--on-light-subtle)] md:col-span-4 md:text-right">
            01 Understand → 05 Deliver
          </p>
        </div>

        {/* Scroll-driven cobalt hairline progress rail */}
        <div className="relative mt-14 h-[2px] w-full bg-[var(--line-light)]">
          <div
            ref={barRef}
            className="absolute inset-0 origin-left bg-[#2824DC] will-change-transform"
          />
        </div>

        {/* 5-step process grid — seamless light liquid glass cards */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {PROCESS_STEPS.map((step) => (
            <article
              key={step.index}
              data-process-step
              className="liquid-glass-light flex flex-col rounded-2xl p-6 transition-transform duration-500 ease-out hover:-translate-y-1"
            >
              <span className="font-index text-[#2824DC]">{step.index}</span>
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-[#17151D]">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--on-light-muted)]">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
