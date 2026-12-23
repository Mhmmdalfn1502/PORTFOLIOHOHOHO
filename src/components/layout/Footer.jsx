import { ArrowUpRight } from 'lucide-react'
import { PROFILE } from '../../data/profile'
import { useTransition } from '../../context/TransitionContext'
import { RollingText } from '../motion/RollingText'

export function Footer() {
  const { navigateTo, setCursorState } = useTransition()

  const handleNav = (e, to, label) => {
    e.preventDefault()
    navigateTo(to, label)
  }

  return (
    <footer className="border-t border-white/12 bg-[#0B0A0F] text-[#F7F6F2]">
      <div className="mx-auto max-w-[1680px] px-[var(--gutter)] py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          {/* Identity */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src="/brand/mark-white.png"
                alt=""
                width="24"
                height="24"
                className="h-6 w-6 object-contain"
              />
              <span className="font-mono text-xs font-medium uppercase tracking-[0.14em]">
                Muhammad Alfan<span className="text-[#7976EB]">.</span>
              </span>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#ABA9B5]">
              {PROFILE.roleLine}
            </p>
            <p className="mt-2 font-index text-[#858391]">{PROFILE.location}</p>
          </div>

          {/* Index */}
          <div className="md:col-span-2">
            <p className="font-index text-[#858391]">Navigate</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Home', to: '/' },
                { label: 'Work Archive', to: '/work' },
                { label: 'About', to: '/#about' },
                { label: 'Experience', to: '/#experience' },
                { label: 'Process', to: '/#process' },
              ].map((item) => (
                <li key={item.label}>
                  <a
                    href={item.to}
                    onClick={(e) => handleNav(e, item.to, item.label)}
                    onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                    onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                    className="group text-[#ABA9B5] transition-colors hover:text-white"
                  >
                    <RollingText>{item.label}</RollingText>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Elsewhere */}
          <div className="md:col-span-2">
            <p className="font-index text-[#858391]">Elsewhere</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PROFILE.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                    onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                    className="group inline-flex items-center gap-1.5 text-[#ABA9B5] transition-colors hover:text-white"
                  >
                    <RollingText>{s.label}</RollingText>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct contact */}
          <div className="md:col-span-3">
            <p className="font-index text-[#858391]">Say Hello</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <a
                  href={`mailto:${PROFILE.email}`}
                  onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                  onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                  className="editorial-link text-[#F7F6F2]"
                >
                  {PROFILE.email}
                </a>
              </li>
              <li>
                <a
                  href={PROFILE.phoneHref}
                  onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                  onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                  className="editorial-link text-[#ABA9B5] hover:text-white"
                >
                  {PROFILE.phoneDisplay}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom baseline */}
        <div className="mt-16 flex flex-col gap-3 border-t border-white/10 pt-8 font-index text-[#858391] sm:flex-row sm:items-center sm:justify-between">
          <span>Designed &amp; built with care in Bogor.</span>
          <span>© 2026 Muhammad Alfan. All rights reserved.</span>
        </div>
      </div>
    </footer>
  )
}
