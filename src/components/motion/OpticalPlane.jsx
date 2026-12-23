import { useEffect, useRef } from 'react'

/**
 * OpticalPlane — restrained obsidian + cobalt ambient stage lighting.
 * Keeps the right hemisphere clean and dark so the 3D puzzle sculpture's
 * horizontal prismatic dispersion takes full visual focus.
 */
export function OpticalPlane({ className = '', intensity = 0.85, interactive = true }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return undefined

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    let rafId = 0
    let width = 0
    let height = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const onMove = (e) => {
      if (!interactive) return
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      pointer.tx = (e.clientX - rect.left) / rect.width
      pointer.ty = (e.clientY - rect.top) / rect.height
    }

    const render = (t) => {
      pointer.x += (pointer.tx - pointer.x) * 0.04
      pointer.y += (pointer.ty - pointer.y) * 0.04
      const time = t * 0.00032

      ctx.fillStyle = '#0B0A0F'
      ctx.fillRect(0, 0, width, height)

      // Subtle deep cobalt aura anchored behind center-left / center
      const cx = width * (0.48 + (pointer.x - 0.5) * 0.14 + Math.sin(time) * 0.04)
      const cy = height * (0.52 + (pointer.y - 0.5) * 0.12 + Math.cos(time * 0.9) * 0.05)

      const cobaltGlow = ctx.createRadialGradient(cx, cy, width * 0.02, cx, cy, width * 0.58)
      cobaltGlow.addColorStop(0, `rgba(40, 36, 220, ${0.34 * intensity})`)
      cobaltGlow.addColorStop(0.45, `rgba(27, 24, 158, ${0.14 * intensity})`)
      cobaltGlow.addColorStop(1, 'rgba(11, 10, 15, 0)')
      ctx.fillStyle = cobaltGlow
      ctx.fillRect(0, 0, width, height)

      // Soft bottom vignette for monumental wordmark legibility
      const vig = ctx.createLinearGradient(0, height * 0.65, 0, height)
      vig.addColorStop(0, 'rgba(11, 10, 15, 0)')
      vig.addColorStop(1, 'rgba(11, 10, 15, 0.85)')
      ctx.fillStyle = vig
      ctx.fillRect(0, height * 0.65, width, height * 0.35)

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(render)
      }
    }

    resize()
    render(0)
    window.addEventListener('resize', resize)
    if (interactive && !prefersReduced) {
      window.addEventListener('pointermove', onMove, { passive: true })
    }

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onMove)
    }
  }, [intensity, interactive])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block h-full w-full ${className}`}
    />
  )
}
