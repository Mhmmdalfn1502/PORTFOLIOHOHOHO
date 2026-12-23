import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useTransition } from '../../context/TransitionContext'
import { RollingText } from '../motion/RollingText'

const NAV_ITEMS = [
  { label: 'Work', to: '/work' },
  { label: 'About', to: '/#about' },
  { label: 'Experience', to: '/#experience' },
  { label: 'Process', to: '/#process' },
]

export function Header() {
  const { navigateTo, openContact, setCursorState } = useTransition()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const handleLink = (e, to, label) => {
    e.preventDefault()
    setMenuOpen(false)
    navigateTo(to, label)
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[70] transition-colors duration-300 ${
          scrolled || menuOpen
            ? 'header-scrolled'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1680px] items-center justify-between px-[var(--gutter)]">
          {/* Brand mark + wordmark */}
          <a
            href="/"
            onClick={(e) => handleLink(e, '/', 'Home')}
            onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
            onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
            className="group flex items-center gap-3 text-[#F7F6F2]"
            aria-label="Muhammad Alfan — Home"
          >
            <img
              src="/brand/mark-white.png"
              alt=""
              width="24"
              height="24"
              className="h-6 w-6 object-contain transition-transform duration-500 ease-out group-hover:rotate-45"
            />
            <span className="font-mono text-xs font-medium tracking-[0.14em] uppercase">
              Alfan<span className="text-[#7976EB]">.</span>
            </span>
          </a>

          {/* Desktop nav */}
          <nav aria-label="Primary navigation" className="hidden items-center gap-9 md:flex">
            {NAV_ITEMS.map((item) => {
              const active = item.to === '/work' && location.pathname.startsWith('/work')
              return (
                <a
                  key={item.label}
                  href={item.to}
                  onClick={(e) => handleLink(e, item.to, item.label)}
                  onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
                  onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
                  className={`group text-sm font-medium tracking-[-0.01em] transition-colors ${
                    active ? 'text-white' : 'text-[#ABA9B5] hover:text-white'
                  }`}
                >
                  <RollingText>{item.label}</RollingText>
                </a>
              )
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={openContact}
              onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
              onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
              className="group hidden h-10 items-center gap-2 bg-[#2824DC] px-5 text-sm font-medium text-white transition-colors hover:bg-[#3A36F0] md:inline-flex"
            >
              <RollingText>Let&apos;s talk</RollingText>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="inline-flex h-10 w-10 items-center justify-center border border-white/15 text-[#F7F6F2] transition-colors hover:border-white/40 md:hidden"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen mobile navigation drawer — guaranteed opaque surface */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="mobile-drawer-surface fixed inset-0 z-[60] flex flex-col justify-between px-[var(--gutter)] pb-10 pt-28 text-[#F7F6F2] md:hidden"
        >
          <nav aria-label="Mobile navigation links" className="flex flex-col border-t border-white/12">
            {[{ label: 'Home', to: '/' }, ...NAV_ITEMS].map((item, idx) => (
              <a
                key={item.label}
                href={item.to}
                onClick={(e) => handleLink(e, item.to, item.label)}
                className="flex items-baseline justify-between border-b border-white/12 py-5 text-4xl font-semibold tracking-[-0.04em] text-[#F7F6F2] transition-colors hover:text-[#7976EB]"
              >
                <span>{item.label}</span>
                <span className="font-index text-[#858391]">0{idx + 1}</span>
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-5">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false)
                openContact()
              }}
              className="flex h-14 w-full items-center justify-between bg-[#2824DC] px-6 text-base font-medium text-white"
            >
              <span>Start a Conversation</span>
              <ArrowUpRight className="h-5 w-5" />
            </button>
            <p className="font-index text-[#ABA9B5]">Bogor, Indonesia — mhmmdalfn535@gmail.com</p>
          </div>
        </div>
      )}
    </>
  )
}
