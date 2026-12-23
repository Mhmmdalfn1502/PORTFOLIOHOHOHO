import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export function RevealText({
  children,
  className = '',
  delay = 0,
  y = '45%',
  blur = false,
  immediate = false,
}) {
  const wrapRef = useRef(null)
  const innerRef = useRef(null)

  useEffect(() => {
    const inner = innerRef.current
    const wrap = wrapRef.current
    if (!inner || !wrap) return undefined

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) {
      gsap.set(inner, { y: 0, opacity: 1, filter: 'none' })
      return undefined
    }

    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.fromTo(
          inner,
          { y, opacity: 0.01, ...(blur ? { filter: 'blur(6px)' } : {}) },
          {
            y: 0,
            opacity: 1,
            ...(blur ? { filter: 'blur(0px)' } : {}),
            duration: 0.9,
            delay,
            ease: 'expo.out',
            clearProps: 'filter,transform,opacity',
          },
        )
      } else {
        gsap.fromTo(
          inner,
          { y, opacity: 0.01, ...(blur ? { filter: 'blur(5px)' } : {}) },
          {
            y: 0,
            opacity: 1,
            ...(blur ? { filter: 'blur(0px)' } : {}),
            duration: 0.85,
            delay,
            ease: 'expo.out',
            clearProps: 'filter,transform,opacity',
            scrollTrigger: {
              trigger: wrap,
              start: 'top 94%',
              once: true,
            },
          },
        )
      }
    }, wrap)

    return () => ctx.revert()
  }, [delay, y, blur, immediate])

  return (
    <span ref={wrapRef} className={`reveal-mask ${className}`}>
      <span ref={innerRef} className="block will-change-transform">
        {children}
      </span>
    </span>
  )
}
