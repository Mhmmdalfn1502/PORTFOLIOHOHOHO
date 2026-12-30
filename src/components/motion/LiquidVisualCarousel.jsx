import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import gsap from 'gsap'
import { useTransition } from '../../context/TransitionContext'

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v))
}

function mod(n, m) {
  return ((n % m) + m) % m
}

export function LiquidVisualCarousel({ images = [], title = '', onSelect }) {
  const uid = useId().replace(/:/g, '')
  const wrapRef = useRef(null)
  const offsetRef = useRef(0) // continuous track index (0, 1, 2, ...)
  const animTweenRef = useRef(null)
  const hoveredRef = useRef(false)
  const dragRef = useRef({ active: false, startX: 0, startOffset: 0, moved: false })

  const [size, setSize] = useState({ width: 560, height: 224 })
  const [renderOffset, setRenderOffset] = useState(0)
  const [activeIdx, setActiveIdx] = useState(0)
  const { setCursorState } = useTransition()

  const count = images.length

  // Measure container responsively
  useEffect(() => {
    const el = wrapRef.current
    if (!el) return undefined
    const update = () => {
      const rect = el.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: Math.round(rect.width), height: Math.round(rect.height) })
      }
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Reset cleanly if images change
  useEffect(() => {
    animTweenRef.current?.kill()
    offsetRef.current = 0
    setRenderOffset(0)
    setActiveIdx(0)
  }, [images])

  const animateTo = useCallback(
    (targetOffset) => {
      if (count <= 1) return
      animTweenRef.current?.kill()
      const proxy = { val: offsetRef.current }
      animTweenRef.current = gsap.to(proxy, {
        val: targetOffset,
        duration: 1.05,
        ease: 'power3.inOut',
        onUpdate: () => {
          offsetRef.current = proxy.val
          setRenderOffset(proxy.val)
        },
        onComplete: () => {
          offsetRef.current = targetOffset
          setRenderOffset(targetOffset)
          setActiveIdx(mod(Math.round(targetOffset), count))
        },
      })
      setActiveIdx(mod(Math.round(targetOffset), count))
    },
    [count],
  )

  const stepBy = useCallback(
    (delta) => {
      if (count <= 1) return
      const target = Math.round(offsetRef.current) + delta
      animateTo(target)
    },
    [animateTo, count],
  )

  // Signature reference cadence: brief rest -> fluid liquid glide -> brief rest
  useEffect(() => {
    if (count <= 1) return undefined
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return undefined

    const timer = window.setInterval(() => {
      if (!hoveredRef.current && !dragRef.current.active && document.visibilityState === 'visible') {
        stepBy(1)
      }
    }, 2800)

    return () => window.clearInterval(timer)
  }, [count, stepBy])

  // Cleanup tween on unmount
  useEffect(() => () => animTweenRef.current?.kill(), [])

  if (count === 0) return null

  const { width: W, height: H } = size
  const padY = Math.round(H * 0.12)
  const cardH = H - padY * 2
  const cardW = Math.round(Math.min(cardH * 1.06, W * 0.42))
  const spacing = Math.round(Math.max(cardW * 1.34, W * 0.45))
  const cornerR = Math.round(Math.min(cardW, cardH) * 0.36)
  const bleed = 48 // extra photo bleed so liquid meniscus flares fill with crisp photo pixels

  // Drag / swipe handlers
  const onPointerDown = (e) => {
    if (count <= 1) return
    animTweenRef.current?.kill()
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startOffset: offsetRef.current,
      moved: false,
    }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return
    const dx = e.clientX - dragRef.current.startX
    if (Math.abs(dx) > 6) dragRef.current.moved = true
    const nextOffset = dragRef.current.startOffset - dx / spacing
    offsetRef.current = nextOffset
    setRenderOffset(nextOffset)
    setActiveIdx(mod(Math.round(nextOffset), count))
  }

  const onPointerUp = (e) => {
    if (!dragRef.current.active) return
    dragRef.current.active = false
    e.currentTarget.releasePointerCapture?.(e.pointerId)
    if (dragRef.current.moved) {
      const snapped = Math.round(offsetRef.current)
      animateTo(snapped)
    }
  }

  // Render 5 virtual slots around current offset: -2, -1, 0, +1, +2
  const baseSlot = Math.floor(renderOffset)
  const slots = [-2, -1, 0, 1, 2].map((delta) => {
    const slotIndex = baseSlot + delta
    const imageIndex = mod(slotIndex, count)
    const rel = slotIndex - renderOffset // 0 = dead center, -1 = left edge, +1 = right edge
    const cx = W / 2 + rel * spacing
    const x = cx - cardW / 2
    const rightEdge = cx + cardW / 2

    // Proximity to left/right walls (0 when centered, 1 when merging into the wall)
    const leftEdgeProx = clamp(1 - (x - 8) / 76, 0, 1)
    const rightEdgeProx = clamp(1 - (W - 8 - rightEdge) / 76, 0, 1)
    const edgeProx = Math.max(leftEdgeProx, rightEdgeProx)

    // Subtle organic liquid stretch horizontally as card pulls into/out of the edge
    const stretchX = 1 + edgeProx * 0.08
    const visualW = cardW * stretchX
    const visualX = cx - visualW / 2

    return {
      slotKey: slotIndex,
      imageIndex,
      src: images[imageIndex],
      rel,
      cx,
      x: visualX,
      w: visualW,
      leftEdgeProx,
      rightEdgeProx,
      visible: visualX + visualW > -60 && visualX < W + 60,
    }
  })

  const filterId = `liquid-goo-${uid}`

  return (
    <div className="mt-8 border-t border-[var(--line-light)] pt-6">
      {/* Header + manual navigation controls */}
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <p className="font-index text-[var(--on-light-subtle)]">
            Selected visuals ({count})
          </p>
          <span className="h-3 w-px bg-[var(--line-light)]" aria-hidden="true" />
          <span className="font-index text-[#2824DC]">
            {String(activeIdx + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        </div>

        {count > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Previous visual"
              onClick={() => stepBy(-1)}
              onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
              onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
              className="flex h-7 w-7 items-center justify-center border border-[var(--line-light)] bg-white text-[#17151D] transition-colors hover:border-[#2824DC] hover:text-[#2824DC]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Next visual"
              onClick={() => stepBy(1)}
              onMouseEnter={() => setCursorState({ mode: 'pointer', label: '' })}
              onMouseLeave={() => setCursorState({ mode: 'default', label: '' })}
              className="flex h-7 w-7 items-center justify-center border border-[var(--line-light)] bg-white text-[#17151D] transition-colors hover:border-[#2824DC] hover:text-[#2824DC]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Horizontal Liquid-Edge Showcase Stage */}
      <div
        ref={wrapRef}
        onMouseEnter={() => {
          hoveredRef.current = true
          setCursorState({ mode: 'view', label: 'Drag / Zoom' })
        }}
        onMouseLeave={() => {
          hoveredRef.current = false
          setCursorState({ mode: 'default', label: '' })
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative h-[216px] w-full select-none overflow-hidden rounded-2xl bg-[#0B0A0F] touch-pan-y sm:h-[244px]"
        role="region"
        aria-label={`${title} selected visuals horizontal liquid carousel`}
      >
        {/* Subtle editorial watermark behind the center visual (echoing reference video) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden px-4"
        >
          <span className="truncate font-sans text-3xl font-semibold tracking-[0.18em] text-white/[0.12] uppercase sm:text-4xl">
            {title}
          </span>
        </div>

        {/* SVG Gooey-Edge Masked Horizontal Track */}
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          className="relative z-10 block h-full w-full"
        >
          <defs>
            <filter
              id={filterId}
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
              x={-80}
              y={-60}
              width={W + 160}
              height={H + 120}
            >
              <feGaussianBlur in="SourceGraphic" stdDeviation="13" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -12"
                result="goo"
              />
            </filter>

            {slots.map((slot) => {
              if (!slot.visible) return null
              const maskId = `liquid-slot-${uid}-${slot.slotKey + 10000}`
              return (
                <mask
                  key={maskId}
                  id={maskId}
                  maskUnits="userSpaceOnUse"
                  x={-80}
                  y={-60}
                  width={W + 160}
                  height={H + 120}
                >
                  <rect x={-80} y={-60} width={W + 160} height={H + 120} fill="black" />
                  <g filter={`url(#${filterId})`}>
                    {/* Left liquid edge wall anchor — fuses with card into concave liquid meniscus */}
                    {slot.leftEdgeProx > 0.01 && (
                      <rect
                        x={-56}
                        y={-40}
                        width={62}
                        height={H + 80}
                        fill="white"
                        fillOpacity={slot.leftEdgeProx}
                      />
                    )}
                    {/* Right liquid edge wall anchor — fuses with card into concave liquid meniscus */}
                    {slot.rightEdgeProx > 0.01 && (
                      <rect
                        x={W - 6}
                        y={-40}
                        width={62}
                        height={H + 80}
                        fill="white"
                        fillOpacity={slot.rightEdgeProx}
                      />
                    )}
                    {/* Center pill / squircle card mask */}
                    <rect
                      x={slot.x}
                      y={padY}
                      width={slot.w}
                      height={cardH}
                      rx={cornerR}
                      ry={cornerR}
                      fill="white"
                    />
                  </g>
                </mask>
              )
            })}
          </defs>

          {slots.map((slot) => {
            if (!slot.visible) return null
            const maskId = `liquid-slot-${uid}-${slot.slotKey + 10000}`
            const isCenter = Math.abs(slot.rel) < 0.35

            return (
              <g
                key={slot.slotKey}
                mask={`url(#${maskId})`}
                className="cursor-pointer"
                onClick={() => {
                  if (dragRef.current.moved) return
                  if (isCenter) {
                    onSelect?.(slot.imageIndex)
                  } else {
                    animateTo(slot.slotKey)
                  }
                }}
              >
                {/* Crisp unfiltered artwork extending into the liquid flare zone */}
                <image
                  href={slot.src}
                  x={slot.x - bleed}
                  y={0}
                  width={slot.w + bleed * 2}
                  height={H}
                  preserveAspectRatio="xMidYMid slice"
                />
                {/* Subtle depth shade on side-edge visuals to spotlight center item */}
                {!isCenter && (
                  <rect
                    x={slot.x - bleed}
                    y={0}
                    width={slot.w + bleed * 2}
                    height={H}
                    fill="#0B0A0F"
                    fillOpacity={clamp(Math.abs(slot.rel) * 0.24, 0, 0.28)}
                  />
                )}
              </g>
            )
          })}
        </svg>

        {/* Subtle bottom pagination dots */}
        {count > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 z-20 flex items-center justify-center gap-1.5">
            {images.map((src, i) => {
              const active = i === activeIdx
              return (
                <span
                  key={`${src}-${i}`}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    active ? 'w-5 bg-[#7976EB]' : 'w-1.5 bg-white/30'
                  }`}
                />
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
