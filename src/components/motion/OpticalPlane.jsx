import { useEffect, useRef } from 'react'

/**
 * OpticalPlane — GPU-light real-time chromatic cobalt refraction canvas.
 * Reinterprets the moodboard's monochrome-to-dispersion optical tension
 * using Alfan's exact Figma cobalt (#2824DC) and neutral obsidian/silver tones.
 */
export function OpticalPlane({ className = '', intensity = 1, interactive = true }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return undefined

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pointer = { x: 0.56, y: 0.48, tx: 0.56, ty: 0.48 }
    let rafId = 0
    let width = 0
    let height = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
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
      pointer.x += (pointer.tx - pointer.x) * 0.05
      pointer.y += (pointer.ty - pointer.y) * 0.05

      const time = t * 0.00038
      ctx.fillStyle = '#0B0A0F'
      ctx.fillRect(0, 0, width, height)

      // Soft ambient monochrome silver depth on the left hemisphere
      const monoGrad = ctx.createRadialGradient(
        width * (0.28 + Math.sin(time * 0.8) * 0.04),
        height * (0.46 + Math.cos(time * 0.6) * 0.05),
        width * 0.02,
        width * 0.36,
        height * 0.5,
        width * 0.62,
      )
      monoGrad.addColorStop(0, 'rgba(247, 246, 242, 0.14)')
      monoGrad.addColorStop(0.45, 'rgba(130, 128, 148, 0.06)')
      monoGrad.addColorStop(1, 'rgba(11, 10, 15, 0)')
      ctx.fillStyle = monoGrad
      ctx.fillRect(0, 0, width, height)

      // Primary Figma Cobalt (#2824DC) refractive ribbon core
      const cx = width * (0.52 + (pointer.x - 0.5) * 0.18 + Math.sin(time) * 0.05)
      const cy = height * (0.5 + (pointer.y - 0.5) * 0.18 + Math.cos(time * 1.1) * 0.06)

      const cobaltGlow = ctx.createRadialGradient(cx, cy, width * 0.01, cx, cy, width * 0.52)
      cobaltGlow.addColorStop(0, `rgba(92, 88, 255, ${0.58 * intensity})`)
      cobaltGlow.addColorStop(0.32, `rgba(40, 36, 220, ${0.52 * intensity})`)
      cobaltGlow.addColorStop(0.68, `rgba(22, 20, 120, ${0.22 * intensity})`)
      cobaltGlow.addColorStop(1, 'rgba(11, 10, 15, 0)')
      ctx.fillStyle = cobaltGlow
      ctx.fillRect(0, 0, width, height)

      // Secondary luminous white-silver caustics ribbon
      const rx = width * (0.64 - (pointer.x - 0.5) * 0.1 + Math.cos(time * 0.9) * 0.06)
      const ry = height * (0.38 + Math.sin(time * 1.3) * 0.08)
      const silverGlow = ctx.createRadialGradient(rx, ry, width * 0.01, rx, ry, width * 0.34)
      silverGlow.addColorStop(0, `rgba(235, 234, 255, ${0.22 * intensity})`)
      silverGlow.addColorStop(0.45, `rgba(121, 118, 235, ${0.18 * intensity})`)
      silverGlow.addColorStop(1, 'rgba(11, 10, 15, 0)')
      ctx.fillStyle = silverGlow
      ctx.fillRect(0, 0, width, height)

      // Architectural split line: crisp monochrome left -> fluted optical dispersion right
      const splitX = width * (0.48 + (pointer.x - 0.5) * 0.1)
      const ribCount = 26
      const rightWidth = width - splitX
      const ribW = rightWidth / ribCount

      for (let i = 0; i < ribCount; i++) {
        const progress = i / ribCount
        const x = splitX + i * ribW
        const wave = Math.sin(time * 2.2 + i * 0.42 + pointer.y * 2.5)
        const alpha = (0.04 + 0.08 * (0.5 + 0.5 * wave)) * (1 - progress * 0.65) * intensity

        // Subtle refractive flute highlight
        const grad = ctx.createLinearGradient(x, 0, x + ribW, 0)
        grad.addColorStop(0, `rgba(247, 246, 242, ${alpha * 1.15})`)
        grad.addColorStop(0.35, `rgba(121, 118, 235, ${alpha * 1.2})`)
        grad.addColorStop(0.7, `rgba(40, 36, 220, ${alpha * 1.8})`)
        grad.addColorStop(1, 'rgba(11, 10, 15, 0.22)')
        ctx.fillStyle = grad
        ctx.fillRect(x, 0, ribW + 0.5, height)
      }

      // Delicate optical horizontal sweep bars (echoing the split king refraction geometry)
      const bands = [
        { y: 0.2, h: 0.085, shift: 0.08 },
        { y: 0.44, h: 0.11, shift: -0.04 },
        { y: 0.72, h: 0.075, shift: 0.06 },
      ]
      bands.forEach((b, idx) => {
        const by = height * (b.y + Math.sin(time * 1.4 + idx) * 0.015)
        const bh = height * b.h
        const barGrad = ctx.createLinearGradient(splitX, by, splitX + rightWidth * 0.85, by)
        barGrad.addColorStop(0, `rgba(201, 200, 246, ${0.14 * intensity})`)
        barGrad.addColorStop(0.35, `rgba(40, 36, 220, ${0.24 * intensity})`)
        barGrad.addColorStop(1, 'rgba(11, 10, 15, 0)')
        ctx.fillStyle = barGrad
        ctx.fillRect(splitX, by, rightWidth * 0.9, bh)
      })

      // Crisp vertical hairline right at the optical seam
      ctx.fillStyle = 'rgba(247, 246, 242, 0.18)'
      ctx.fillRect(splitX, 0, 1, height)

      // Subtle vignette to anchor typography contrast
      const vig = ctx.createLinearGradient(0, height * 0.65, 0, height)
      vig.addColorStop(0, 'rgba(11, 10, 15, 0)')
      vig.addColorStop(1, 'rgba(11, 10, 15, 0.75)')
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
