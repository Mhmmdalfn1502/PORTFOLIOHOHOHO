import { useEffect, useRef } from 'react'

/**
 * PuzzleSculpture3D — displays Alfan's glossy 3D glass puzzle artwork floating
 * continuously with an orbiting prismatic rainbow halo and velocity-driven
 * cursor tilt + directional motion-blur wake (GPU transform/opacity only).
 */
export function PuzzleSculpture3D({ className = '' }) {
  const wrapRef = useRef(null)
  const rigRef = useRef(null)
  const ghost1Ref = useRef(null)
  const ghost2Ref = useRef(null)
  const orbitRef = useRef(null)
  const rimOrbitRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const rig = rigRef.current
    if (!wrap || !rig) return undefined

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return undefined

    let rafId = 0
    let disposed = false

    const s = {
      px: 0,
      py: 0,
      tx: 0,
      ty: 0,
      vx: 0,
      vy: 0,
      lastX: 0,
      lastY: 0,
      hasLast: false,
      hover: 0,
      targetHover: 0,
    }

    const onPointerMove = (e) => {
      const rect = wrap.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const cx = rect.left + rect.width * 0.5
      const cy = rect.top + rect.height * 0.5
      const nx = Math.max(-1.2, Math.min(1.2, (e.clientX - cx) / (rect.width * 0.65)))
      const ny = Math.max(-1.2, Math.min(1.2, (e.clientY - cy) / (rect.height * 0.65)))

      const dist = Math.hypot(e.clientX - cx, e.clientY - cy)
      const activeRadius = Math.max(rect.width, rect.height) * 0.85
      s.targetHover = Math.max(0, Math.min(1, 1 - dist / activeRadius))

      if (s.hasLast) {
        const dx = e.clientX - s.lastX
        const dy = e.clientY - s.lastY
        // Amplify velocity smoothly when moving near or over the 3D puzzle
        const boost = 0.28 + s.targetHover * 0.85
        s.vx = Math.max(-34, Math.min(34, s.vx + dx * 0.16 * boost))
        s.vy = Math.max(-34, Math.min(34, s.vy + dy * 0.16 * boost))
      }
      s.lastX = e.clientX
      s.lastY = e.clientY
      s.hasLast = true

      s.tx = nx * (0.35 + s.targetHover * 0.65)
      s.ty = ny * (0.35 + s.targetHover * 0.65)
    }

    const onPointerLeave = () => {
      s.targetHover = 0
      s.tx = 0
      s.ty = 0
      s.hasLast = false
    }

    const tick = (now) => {
      if (disposed) return
      const t = now * 0.001

      // Silky spring interpolation + velocity decay
      s.px += (s.tx - s.px) * 0.065
      s.py += (s.ty - s.py) * 0.065
      s.hover += (s.targetHover - s.hover) * 0.07
      s.vx *= 0.88
      s.vy *= 0.88

      const speed = Math.hypot(s.vx, s.vy)
      const blurFactor = Math.min(1, speed / 18)

      // Always floating gently in 3D space + responsive cursor tilt
      const floatY = Math.sin(t * 1.15) * 14 + Math.cos(t * 0.65) * 4
      const floatX = Math.cos(t * 0.82) * 7
      const rotZ = Math.sin(t * 0.72) * 3.8 + s.px * 4.5
      const rotY = Math.sin(t * 0.9) * 8.5 + s.px * 18
      const rotX = Math.cos(t * 0.78) * 6.5 - s.py * 15
      const moveX = floatX + s.px * 16
      const moveY = floatY + s.py * 12

      const baseTransform = `perspective(1100px) translate3d(${moveX.toFixed(2)}px, ${moveY.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`
      rig.style.transform = baseTransform

      // Smooth orbiting rainbow glow angle (accelerates slightly on hover/motion)
      const orbitDeg = (t * 44 + s.hover * 28 + speed * 1.8) % 360
      if (orbitRef.current) {
        orbitRef.current.style.transform = `translate3d(${(moveX * 0.85).toFixed(2)}px, ${(moveY * 0.85).toFixed(2)}px, 0) rotate(${orbitDeg.toFixed(2)}deg) scale(${(1 + s.hover * 0.06 + blurFactor * 0.05).toFixed(3)})`
        orbitRef.current.style.opacity = (0.62 + s.hover * 0.24 + blurFactor * 0.14).toFixed(3)
      }

      if (rimOrbitRef.current) {
        rimOrbitRef.current.style.transform = `rotate(${(orbitDeg * 1.15).toFixed(2)}deg)`
      }

      // Velocity-driven directional motion-blur ghosts trailing cursor movement
      const gx = -s.vx * 1.25
      const gy = -s.vy * 1.25
      if (ghost1Ref.current) {
        const op1 = Math.min(0.48, blurFactor * 0.42 + s.hover * 0.06)
        ghost1Ref.current.style.opacity = op1.toFixed(3)
        ghost1Ref.current.style.transform = `perspective(1100px) translate3d(${(moveX + gx).toFixed(2)}px, ${(moveY + gy).toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(1.015)`
      }
      if (ghost2Ref.current) {
        const op2 = Math.min(0.32, blurFactor * 0.3)
        ghost2Ref.current.style.opacity = op2.toFixed(3)
        ghost2Ref.current.style.transform = `perspective(1100px) translate3d(${(moveX + gx * 2.1).toFixed(2)}px, ${(moveY + gy * 2.1).toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(1.03)`
      }

      rafId = window.requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave)
    rafId = window.requestAnimationFrame(tick)

    return () => {
      disposed = true
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  const maskStyle = {
    WebkitMaskImage: "url('/brand/puzzle-3d.png')",
    maskImage: "url('/brand/puzzle-3d.png')",
    WebkitMaskSize: 'contain',
    maskSize: 'contain',
    WebkitMaskRepeat: 'no-repeat',
    maskRepeat: 'no-repeat',
    WebkitMaskPosition: 'center',
    maskPosition: 'center',
  }

  return (
    <div
      ref={wrapRef}
      className={`relative flex h-full w-full items-center justify-center select-none ${className}`}
    >
      {/* Orbiting prismatic rainbow ambient halo circling behind the 3D puzzle */}
      <div
        ref={orbitRef}
        aria-hidden="true"
        className="pointer-events-none absolute h-[76%] w-[76%] max-h-[460px] max-w-[460px] rounded-full opacity-70 blur-[44px] will-change-transform"
        style={{
          background:
            'conic-gradient(from 0deg, rgba(255,180,100,0.68), rgba(255,82,168,0.62), rgba(122,92,255,0.66), rgba(40,36,220,0.72), rgba(56,232,255,0.68), rgba(160,255,180,0.45), rgba(255,180,100,0.68))',
        }}
      />

      {/* Directional motion-blur trail ghost 2 (farther, softer rainbow smear) */}
      <div
        ref={ghost2Ref}
        aria-hidden="true"
        className="pointer-events-none absolute flex h-[78%] w-[78%] max-h-[470px] max-w-[470px] items-center justify-center opacity-0 will-change-transform"
        style={{
          filter: 'blur(14px) saturate(1.45)',
          mixBlendMode: 'screen',
        }}
      >
        <img
          src="/brand/puzzle-3d.png"
          alt=""
          draggable="false"
          className="h-full w-full object-contain"
        />
      </div>

      {/* Directional motion-blur trail ghost 1 (closer wake) */}
      <div
        ref={ghost1Ref}
        aria-hidden="true"
        className="pointer-events-none absolute flex h-[78%] w-[78%] max-h-[470px] max-w-[470px] items-center justify-center opacity-0 will-change-transform"
        style={{
          filter: 'blur(6px) saturate(1.25)',
          mixBlendMode: 'screen',
        }}
      >
        <img
          src="/brand/puzzle-3d.png"
          alt=""
          draggable="false"
          className="h-full w-full object-contain"
        />
      </div>

      {/* Main floating 3D puzzle sculpture + silhouette-masked orbiting rainbow sheen */}
      <div
        ref={rigRef}
        className="relative flex h-[78%] w-[78%] max-h-[470px] max-w-[470px] items-center justify-center will-change-transform"
        style={{ transformStyle: 'preserve-3d' }}
      >
        <img
          src="/brand/puzzle-3d.png"
          alt="3D iridescent glass puzzle sculpture"
          draggable="false"
          className="relative z-10 h-full w-full object-contain drop-shadow-[0_28px_48px_rgba(11,10,15,0.75)]"
        />

        {/* Silhouette-masked orbiting rainbow rim sheen circling along the 3D glass */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 overflow-hidden opacity-40 mix-blend-screen"
          style={maskStyle}
        >
          <div
            ref={rimOrbitRef}
            className="absolute -inset-[35%] will-change-transform"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, rgba(255,190,110,0.85) 38deg, rgba(255,88,176,0.75) 75deg, rgba(70,224,255,0.85) 118deg, transparent 175deg, transparent 360deg)',
            }}
          />
        </div>
      </div>
    </div>
  )
}
