import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import gsap from 'gsap'
import { useTransition } from '../../context/TransitionContext'

export function CustomCursor() {
  const { cursorState } = useTransition()
  const cursorRef = useRef(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || prefersReduced) {
      document.documentElement.classList.remove('has-custom-cursor')
      return undefined
    }

    setEnabled(true)
    document.documentElement.classList.add('has-custom-cursor')
    const el = cursorRef.current
    if (!el) return undefined

    const xTo = gsap.quickTo(el, 'x', { duration: 0.28, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.28, ease: 'power3.out' })

    const onMove = (e) => {
      xTo(e.clientX)
      yTo(e.clientY)
      if (el.style.opacity === '0' || !el.style.opacity) {
        el.style.opacity = '1'
      }
    }

    const onLeave = () => {
      el.style.opacity = '0'
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)

    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  if (!enabled) return null

  const isView = cursorState.mode === 'view'
  const isPointer = cursorState.mode === 'pointer'

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[95] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-200"
      style={{ willChange: 'transform' }}
    >
      {isView ? (
        <div className="flex flex-col overflow-hidden shadow-2xl">
          <span className="flex h-7 w-16 items-center justify-center bg-[#F7F6F2] font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[#17151D]">
            {cursorState.label || 'View'}
          </span>
          <span className="flex h-7 w-16 items-center justify-center bg-[#2824DC] text-white">
            <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
          </span>
        </div>
      ) : (
        <div
          className={`rounded-full transition-all duration-200 ease-out ${
            isPointer
              ? 'h-9 w-9 border border-[#F7F6F2] bg-[#2824DC]/30 backdrop-blur-[2px]'
              : 'h-3 w-3 bg-[#F7F6F2] mix-blend-difference'
          }`}
        />
      )}
    </div>
  )
}
