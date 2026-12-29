import { ArrowUpRight, Plus } from 'lucide-react'
import { PROFILE } from '../data/profile'
import { useTransition } from '../context/TransitionContext'
import { MagneticButton } from '../components/motion/MagneticButton'
import { RevealText } from '../components/motion/RevealText'
import { RollingText } from '../components/motion/RollingText'
import { HairlineGrid } from '../components/ui/HairlineGrid'

export function ContactBand() {
  const { openContact, setCursorState } = useTransition()

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[#2824DC] py-24 text-white md:py-36"
    >
      <HairlineGrid variant="cobalt" />

      {/* Morphing translucent liquid orbs flowing across the cobalt band */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="liquid-orb-a absolute -left-[10%] top-[10%] h-[40vw] max-h-[520px] w-[40vw] max-w-[520px] bg-gradient-to-tr from-[#0B0A38]/45 via-[#524EF2]/40 to-[#C9C8F6]/22 blur-[100px]" />
        <div className="liquid-orb-b absolute right-[6%] -bottom-[12%] h-[36vw] max-h-[460px] w-[36vw] max-w-[460px] bg-gradient-to-tl from-[#E8E7FF]/22 via-[#7976EB]/30 to-transparent blur-[95px]" />
      </div>

      {/* Subtle oversized architectural puzzle watermark */}
      <img
        src="/brand/mark-white.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-1/2 h-[380px] w-[380px] -translate-y-1/2 rotate-12 object-contain opacity-[0.07] md:h-[520px] md:w-[520px]"
      />

      <div className="relative z-10 mx-auto max-w-[1680px] px-[var(--gutter)]">
        <div className="flex items-center justify-between border-b border-white/20 pb-5">
          <p className="font-index flex items-center gap-2 text-white/90">
            <Plus className="h-3 w-3" strokeWidth={1.75} />
            <span>07 / Contact</span>
          </p>
          <span className="font-index hidden text-white/80 sm:inline">
            Available for full-time &amp; freelance
          </span>
        </div>

        <div className="mt-14 grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <h2 className="type-statement font-semibold">
              <RevealText>
                Let&apos;s make something{' '}
                <span className="font-editorial font-normal text-[#EAE9FF]">worth looking at.</span>
              </RevealText>
            </h2>

            <p className="mt-8 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              Whether you&apos;re looking for a designer, have a project in mind, or simply want to
              talk about design — I&apos;d love to hear from you.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <MagneticButton
                as="button"
                type="button"
                onClick={openContact}
                onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                className="group inline-flex h-13 items-center gap-3 rounded-full bg-[#F7F6F2] px-8 text-sm font-semibold text-[#17151D] shadow-[0_14px_40px_rgba(10,8,50,0.3)] transition-colors hover:bg-white"
              >
                <RollingText>Start a Conversation</RollingText>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </MagneticButton>

              <a
                href={`mailto:${PROFILE.email}`}
                onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                className="editorial-link text-sm font-medium text-white"
              >
                {PROFILE.email}
              </a>
            </div>
          </div>

          <div className="liquid-glass-cobalt rounded-3xl p-7 sm:p-9 lg:col-span-4">
            <p className="font-index text-white/75">Direct Line</p>
            <a
              href={PROFILE.phoneHref}
              onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
              onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
              className="editorial-link mt-2 text-2xl font-medium tracking-[-0.02em] text-white"
            >
              {PROFILE.phoneDisplay}
            </a>

            <p className="font-index mt-7 text-white/75">Location</p>
            <p className="mt-2 text-base text-white/95">{PROFILE.location}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
