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

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function buildLiquidRectPath({ x, w, H, padY, W, fl, fr }) {
  const L = x
  const R = x + w
  const top = padY
  const bot = H - padY

  const lEdgeX = Math.max(0, L)
  const rEdgeX = Math.min(W, R)
  if (rEdgeX - lEdgeX <= 4) return null

  const maxSpan = Math.min(64, (rEdgeX - lEdgeX) * 0.48)
  const lSpan = fl * maxSpan
  const rSpan = fr * maxSpan

  const lTopY = top * (1 - fl)
  const lBotY = bot + padY * fl
  const lNeckX = Math.min(rEdgeX - 2, lEdgeX + lSpan)

  const rTopY = top * (1 - fr)
  const rBotY = bot + padY * fr
  const rNeckX = Math.max(lNeckX, rEdgeX - rSpan)

  const parts = [
    fl > 0.001
      ? `M ${lEdgeX.toFixed(2)} ${lTopY.toFixed(2)} C ${(lEdgeX + lSpan * 0.42).toFixed(2)} ${lTopY.toFixed(2)}, ${(lNeckX - lSpan * 0.48).toFixed(2)} ${top.toFixed(2)}, ${lNeckX.toFixed(2)} ${top.toFixed(2)}`
      : `M ${lEdgeX.toFixed(2)} ${top.toFixed(2)}`,
    `L ${rNeckX.toFixed(2)} ${top.toFixed(2)}`,
    fr > 0.001
      ? `C ${(rNeckX + rSpan * 0.48).toFixed(2)} ${top.toFixed(2)}, ${(rEdgeX - rSpan * 0.42).toFixed(2)} ${rTopY.toFixed(2)}, ${rEdgeX.toFixed(2)} ${rTopY.toFixed(2)}`
      : '',
    `L ${rEdgeX.toFixed(2)} ${(fr > 0.001 ? rBotY : bot).toFixed(2)}`,
    fr > 0.001
      ? `C ${(rEdgeX - rSpan * 0.42).toFixed(2)} ${rBotY.toFixed(2)}, ${(rNeckX + rSpan * 0.48).toFixed(2)} ${bot.toFixed(2)}, ${rNeckX.toFixed(2)} ${bot.toFixed(2)}`
      : '',
    `L ${lNeckX.toFixed(2)} ${bot.toFixed(2)}`,
    fl > 0.001
      ? `C ${(lNeckX - lSpan * 0.48).toFixed(2)} ${bot.toFixed(2)}, ${(lEdgeX + lSpan * 0.42).toFixed(2)} ${lBotY.toFixed(2)}, ${lEdgeX.toFixed(2)} ${lBotY.toFixed(2)}`
      : '',
    'Z',
  ]

  return parts.filter(Boolean).join(' ')
}

export function LiquidVisualCarousel({ images = [], title = '', onSelect }) {
  const uid = useId().replace(/:/g, '')
  const wrapRef = useRef(null)
  const offsetRef = useRef(0)
  const animTweenRef = useRef(null)
  const hoveredRef = useRef(false)
  const dragRef = useRef({ active: false, startX: 0, startOffset: 0, moved: false })

  const [size, setSize] = useState({ width: 560, height: 228 })
  const [renderOffset, setRenderOffset] = useState(0)
  const [activeIdx, setActiveIdx] = useState(0)
  const { setCursorState } = useTransition()

  const count = images.length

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

  useEffect(() => () => animTweenRef.current?.kill(), [])

  if (count === 0) return null

  const { width: W, height: H } = size
  const padY = Math.round(H * 0.12)
  const cardH = H - padY * 2
  const cardW = Math.round(Math.min(cardH * 1.08, W * 0.44))
  const spacing = Math.round(Math.max(cardW * 1.32, W * 0.45))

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

  const baseSlot = Math.floor(renderOffset)
  const slots = [-2, -1, 0, 1, 2]
    .map((delta) => {
      const slotIndex = baseSlot + delta
      const imageIndex = mod(slotIndex, count)
      const rel = slotIndex - renderOffset
      const cx = W / 2 + rel * spacing
      const x = cx - cardW / 2
      const rightEdge = cx + cardW / 2

      // Liquid flare factor only activates smoothly near the left/right edges
      const fl = smoothstep(82, -10, x)
      const fr = smoothstep(W - 82, W + 10, rightEdge)
      const edgeProx = Math.max(fl, fr)

      const stretchX = 1 + edgeProx * 0.06
      const visualW = cardW * stretchX
      const visualX = cx - visualW / 2

      const pathD = buildLiquidRectPath({
        x: visualX,
        w: visualW,
        H,
        padY,
        W,
        fl,
        fr,
      })

      if (!pathD) return null

      return {
        slotKey: slotIndex,
        imageIndex,
        src: images[imageIndex],
        rel,
        x: visualX,
        w: visualW,
        pathD,
        edgeProx,
        isCenter: Math.abs(rel) < 0.35,
      }
    })
    .filter(Boolean)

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

      {/* Transparent Horizontal Liquid-Edge Stage (sharp edges, zero rounded frame) */}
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
        className="relative h-[220px] w-full select-none overflow-hidden bg-transparent touch-pan-y sm:h-[248px]"
        role="region"
        aria-label={`${title} selected visuals horizontal liquid carousel`}
      >
        {/* Progressive horizontal alpha fade to opacity 0 at both liquid ends */}
        <div
          className="h-full w-full"
          style={{
            WebkitMaskImage:
              'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 9%, #000 20%, #000 80%, rgba(0,0,0,0.45) 91%, rgba(0,0,0,0) 100%)',
            maskImage:
              'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.45) 9%, #000 20%, #000 80%, rgba(0,0,0,0.45) 91%, rgba(0,0,0,0) 100%)',
          }}
        >
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            className="block h-full w-full"
          >
            <defs>
              {slots.map((slot) => {
                const clipId = `liquid-clip-${uid}-${slot.slotKey + 10000}`
                return (
                  <clipPath key={clipId} id={clipId}>
                    <path d={slot.pathD} />
                  </clipPath>
                )
              })}
            </defs>

            {slots.map((slot) => {
              const clipId = `liquid-clip-${uid}-${slot.slotKey + 10000}`
              const slotBlur = slot.edgeProx > 0.02 ? (slot.edgeProx * 3.5).toFixed(2) : 0
              return (
                <g
                  key={slot.slotKey}
                  className="cursor-pointer"
                  style={slotBlur ? { filter: `blur(${slotBlur}px)` } : undefined}
                  onClick={() => {
                    if (dragRef.current.moved) return
                    if (slot.isCenter) {
                      onSelect?.(slot.imageIndex)
                    } else {
                      animateTo(slot.slotKey)
                    }
                  }}
                >
                  <g clipPath={`url(#${clipId})`}>
                    <image
                      href={slot.src}
                      x={slot.x - 12}
                      y={0}
                      width={slot.w + 24}
                      height={H}
                      preserveAspectRatio="xMidYMid slice"
                    />
                  </g>
                  {/* Crisp subtle hairline following the exact liquid curve */}
                  <path
                    d={slot.pathD}
                    fill="none"
                    stroke="rgba(23, 21, 29, 0.12)"
                    strokeWidth="1"
                  />
                </g>
              )
            })}
          </svg>
        </div>

        {/* Progressive optical blur feather overlays at left & right liquid ends */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[22%]"
          style={{
            backdropFilter: 'blur(9px)',
            WebkitBackdropFilter: 'blur(9px)',
            WebkitMaskImage: 'linear-gradient(to right, #000 0%, rgba(0,0,0,0.6) 42%, transparent 100%)',
            maskImage: 'linear-gradient(to right, #000 0%, rgba(0,0,0,0.6) 42%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[22%]"
          style={{
            backdropFilter: 'blur(9px)',
            WebkitBackdropFilter: 'blur(9px)',
            WebkitMaskImage: 'linear-gradient(to left, #000 0%, rgba(0,0,0,0.6) 42%, transparent 100%)',
            maskImage: 'linear-gradient(to left, #000 0%, rgba(0,0,0,0.6) 42%, transparent 100%)',
          }}
        />
      </div>

      {/* Subtle pagination indicator below the transparent stage */}
      {count > 1 && (
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {images.map((src, i) => {
            const active = i === activeIdx
            return (
              <button
                key={`${src}-${i}`}
                type="button"
                aria-label={`Show visual ${i + 1}`}
                onClick={() => {
                  const currentBase = Math.round(offsetRef.current)
                  const currentMod = mod(currentBase, count)
                  let diff = i - currentMod
                  if (diff > count / 2) diff -= count
                  if (diff < -count / 2) diff += count
                  animateTo(currentBase + diff)
                }}
                className={`h-1 transition-all duration-300 ${
                  active ? 'w-6 bg-[#2824DC]' : 'w-2 bg-[#17151D]/15 hover:bg-[#17151D]/35'
                }`}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
