import { useRef } from 'react'
import gsap from 'gsap'

export function MagneticButton({
  children,
  className = '',
  strength = 0.24,
  as: Component = 'button',
  onMouseMove,
  onMouseLeave,
  ...props
}) {
  const ref = useRef(null)

  const handleMove = (e) => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) {
      onMouseMove?.(e)
      return
    }
    const rect = el.getBoundingClientRect()
    const x = (e.clientX - (rect.left + rect.width / 2)) * strength
    const y = (e.clientY - (rect.top + rect.height / 2)) * strength
    gsap.to(el, {
      x,
      y,
      duration: 0.45,
      ease: 'power3.out',
      overwrite: 'auto',
    })
    onMouseMove?.(e)
  }

  const handleLeave = (e) => {
    const el = ref.current
    if (el) {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.65,
        ease: 'elastic.out(1, 0.45)',
        overwrite: 'auto',
      })
    }
    onMouseLeave?.(e)
  }

  return (
    <Component
      ref={ref}
      className={className}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...props}
    >
      {children}
    </Component>
  )
}
