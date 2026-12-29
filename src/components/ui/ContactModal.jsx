import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy, X } from 'lucide-react'
import { PROFILE } from '../../data/profile'
import { useTransition } from '../../context/TransitionContext'

export function ContactModal() {
  const { isContactOpen, closeContact } = useTransition()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [copied, setCopied] = useState(false)
  const nameRef = useRef(null)

  useEffect(() => {
    if (!isContactOpen) return undefined
    const timer = window.setTimeout(() => nameRef.current?.focus(), 100)
    const onKey = (e) => {
      if (e.key === 'Escape') closeContact()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [isContactOpen, closeContact])

  if (!isContactOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email, and project message.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim()}`)
    const body = encodeURIComponent(`${message.trim()}\n\n—\n${name.trim()}\n${email.trim()}`)
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`
    setSubmitted(true)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close contact dialog"
        onClick={closeContact}
        className="absolute inset-0 bg-[#0B0A0F]/75 backdrop-blur-md"
      />

      {/* Panel — seamless translucent liquid glass */}
      <div className="liquid-glass-card relative z-10 w-full max-w-2xl overflow-hidden rounded-3xl p-7 text-[#F7F6F2] sm:p-10">
        <div
          aria-hidden="true"
          className="liquid-orb-a pointer-events-none absolute -right-20 -top-20 h-64 w-64 bg-gradient-to-bl from-[#2824DC]/40 via-[#7976EB]/25 to-transparent blur-[80px]"
        />
        <div className="flex items-start justify-between gap-4 border-b border-white/12 pb-6">
          <div>
            <p className="font-index text-[#7976EB]">Get in touch</p>
            <h2
              id="contact-modal-title"
              className="display-tight mt-2 text-3xl font-semibold sm:text-4xl"
            >
              Tell me about your <span className="font-editorial font-normal">project.</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeContact}
            aria-label="Close contact dialog"
            className="liquid-glass-pill flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/12 text-[#ABA9B5] transition-colors hover:border-white/30 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-10">
            <p className="font-index text-[#7976EB]">Mail client opened</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-[-0.03em]">
              Thanks, {name}. Your draft is ready to send.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#ABA9B5]">
              If your email app didn&apos;t launch automatically, you can reach me directly at{' '}
              <a
                href={`mailto:${PROFILE.email}`}
                className="text-white underline decoration-[#7976EB] underline-offset-4"
              >
                {PROFILE.email}
              </a>
              .
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false)
                setName('')
                setEmail('')
                setMessage('')
                closeContact()
              }}
              className="mt-8 inline-flex h-11 items-center gap-2 bg-[#2824DC] px-6 text-sm font-medium text-white hover:bg-[#3A36F0]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 space-y-6" noValidate>
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="font-index block text-[#ABA9B5]">Name</span>
                <input
                  ref={nameRef}
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="mt-2 w-full border-b border-white/20 bg-transparent py-2.5 text-base text-white placeholder-[#6D6B78] focus:border-[#7976EB] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="font-index block text-[#ABA9B5]">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="mt-2 w-full border-b border-white/20 bg-transparent py-2.5 text-base text-white placeholder-[#6D6B78] focus:border-[#7976EB] focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="font-index block text-[#ABA9B5]">Message</span>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share a brief overview, timeline, or collaboration idea."
                className="mt-2 w-full resize-none border-b border-white/20 bg-transparent py-2.5 text-base text-white placeholder-[#6D6B78] focus:border-[#7976EB] focus:outline-none"
              />
            </label>

            {error && (
              <p role="alert" className="text-sm text-[#FF9B9B]">
                {error}
              </p>
            )}

            <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#2824DC] px-7 text-sm font-medium text-white shadow-[0_10px_30px_rgba(40,36,220,0.4)] transition-colors hover:bg-[#3A36F0]"
              >
                <span>Open in Email App</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 font-mono text-xs text-[#ABA9B5] transition-colors hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#7976EB]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Email copied' : PROFILE.email}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
