import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { useTransition } from '../../context/TransitionContext'

/**
 * CustomCursor — sleek negative-inversion circle (mix-blend-mode: difference).
 * Always mounted in the DOM so pointermove listeners attach reliably on first paint.
 * Hidden automatically on touch devices and when prefers-reduced-motion is enabled.
 */
export function CustomCursor() {
  const { cursorState } = useTransition()
  const cursorRef = useRef(null)

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = cursorRef.current
    if (!finePointer || prefersReduced || !el) {
      document.documentElement.classList.remove('has-custom-cursor')
      return undefined
    }

    document.documentElement.classList.add('has-custom-cursor')

    const xTo = gsap.quickTo(el, 'x', { duration: 0.14, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.14, ease: 'power3.out' })

    // Place initially at center-top only once the pointer moves
    let visible = false
    const onMove = (e) => {
      if (!visible) {
        visible = true
        gsap.set(el, { x: e.clientX, y: e.clientY })
        el.style.opacity = '1'
        return
      }
      xTo(e.clientX)
      yTo(e.clientY)
    }

    const onLeave = () => {
      visible = false
      el.style.opacity = '0'
    }

    const onEnter = () => {
      if (visible) el.style.opacity = '1'
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseenter', onEnter)

    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseenter', onEnter)
    }
  }, [])

  const isView = cursorState.mode === 'view'
  const isPointer = cursorState.mode === 'pointer'

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[95] hidden -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white opacity-0 transition-[width,height,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] [@media(pointer:fine)]:flex"
      style={{
        width: isView ? 82 : isPointer ? 50 : 24,
        height: isView ? 82 : isPointer ? 50 : 24,
        mixBlendMode: 'difference',
        willChange: 'transform, width, height',
      }}
    >
      {isView && (
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-black">
          {cursorState.label || 'View'}
        </span>
      )}
    </div>
  )
}
