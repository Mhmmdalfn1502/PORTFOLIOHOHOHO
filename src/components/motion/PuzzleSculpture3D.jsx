import { useEffect, useRef } from 'react'

/**
 * Builds a smooth pillowed heightmap + metallic studio-lit textures
 * directly from Alfan's puzzle silhouette (/brand/mark-white.png).
 */
function buildSculptTextures(img, size = 240) {
  const maskCanvas = document.createElement('canvas')
  maskCanvas.width = size
  maskCanvas.height = size
  const mctx = maskCanvas.getContext('2d', { willReadFrequently: true })
  const pad = Math.floor(size * 0.14)
  const drawSize = size - pad * 2
  mctx.clearRect(0, 0, size, size)
  mctx.drawImage(img, pad, pad, drawSize, drawSize)

  const src = mctx.getImageData(0, 0, size, size).data
  const alpha = new Float32Array(size * size)
  for (let i = 0; i < size * size; i++) {
    alpha[i] = src[i * 4 + 3] / 255
  }

  // Smooth bevel heightmap via separable box blurs
  let hA = new Float32Array(alpha)
  let hB = new Float32Array(size * size)
  const radius = 7
  for (let p = 0; p < 5; p++) {
    for (let y = 0; y < size; y++) {
      let sum = 0
      const row = y * size
      for (let x = -radius; x <= radius; x++) {
        sum += hA[row + Math.max(0, Math.min(size - 1, x))]
      }
      for (let x = 0; x < size; x++) {
        hB[row + x] = sum / (radius * 2 + 1)
        sum +=
          hA[row + Math.min(size - 1, x + radius + 1)] -
          hA[row + Math.max(0, x - radius)]
      }
    }
    for (let x = 0; x < size; x++) {
      let sum = 0
      for (let y = -radius; y <= radius; y++) {
        sum += hB[Math.max(0, Math.min(size - 1, y)) * size + x]
      }
      for (let y = 0; y < size; y++) {
        hA[y * size + x] = sum / (radius * 2 + 1)
        sum +=
          hB[Math.min(size - 1, y + radius + 1) * size + x] -
          hB[Math.max(0, y - radius) * size + x]
      }
    }
  }

  const height = new Float32Array(size * size)
  for (let i = 0; i < size * size; i++) {
    if (alpha[i] > 0.04) {
      height[i] = Math.pow(Math.max(0, Math.min(1, hA[i] * 1.48)), 0.55)
    }
  }

  // Crisp studio-lit brushed-silver / obsidian front sculpture
  const frontCanvas = document.createElement('canvas')
  frontCanvas.width = size
  frontCanvas.height = size
  const fctx = frontCanvas.getContext('2d')
  const fImg = fctx.createImageData(size, size)

  // Key light upper-left + crisp silver rim from bottom-left + cool cobalt rim from right
  const lx = -0.66
  const ly = -0.36
  const lz = 0.66
  const r1x = -0.52
  const r1y = 0.8
  const r1z = 0.28
  const r2x = 0.72
  const r2y = 0.25
  const r2z = 0.35

  for (let y = 1; y < size - 1; y++) {
    for (let x = 1; x < size - 1; x++) {
      const idx = y * size + x
      const a = alpha[idx]
      if (a <= 0.02) continue

      const dx = (height[idx + 1] - height[idx - 1]) * 20
      const dy = (height[idx + size] - height[idx - size]) * 20
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1)
      const nx = -dx * invLen
      const ny = -dy * invLen
      const nz = invLen

      const diff = Math.max(0, nx * lx + ny * ly + nz * lz)
      const fresnel = Math.pow(1 - Math.max(0, nz), 2.1)
      const rimSilver = Math.max(0, nx * r1x + ny * r1y + nz * r1z) * fresnel
      const rimCobalt = Math.max(0, nx * r2x + ny * r2y + nz * r2z)

      // Tight glossy metallic specular
      const hx = lx
      const hy = ly
      const hz = lz + 1
      const hLen = Math.sqrt(hx * hx + hy * hy + hz * hz)
      const ndh = Math.max(0, (nx * hx + ny * hy + nz * hz) / hLen)
      const spec = Math.pow(ndh, 30) * 0.78 + Math.pow(ndh, 6) * 0.14

      // Subtle vertical luminance sweep so face feels sculpted, not flat clay
      const sweep = 0.86 + (1 - y / size) * 0.22
      const base = (18 + diff * 185 + spec * 135 + rimSilver * 140) * sweep

      const p = idx * 4
      fImg.data[p] = Math.min(255, Math.round(base + rimCobalt * 14))
      fImg.data[p + 1] = Math.min(255, Math.round(base + rimCobalt * 16))
      fImg.data[p + 2] = Math.min(255, Math.round(base + rimCobalt * 60 + rimSilver * 18))
      fImg.data[p + 3] = Math.round(a * 255)
    }
  }
  fctx.putImageData(fImg, 0, 0)

  const sideCanvas = document.createElement('canvas')
  sideCanvas.width = size
  sideCanvas.height = size
  const sctx = sideCanvas.getContext('2d')
  sctx.drawImage(maskCanvas, 0, 0)
  sctx.globalCompositeOperation = 'source-in'
  const sGrad = sctx.createLinearGradient(0, 0, size, size)
  sGrad.addColorStop(0, '#6B6E84')
  sGrad.addColorStop(0.55, '#252635')
  sGrad.addColorStop(1, '#1E1D5C')
  sctx.fillStyle = sGrad
  sctx.fillRect(0, 0, size, size)
  sctx.globalCompositeOperation = 'source-over'

  const backCanvas = document.createElement('canvas')
  backCanvas.width = size
  backCanvas.height = size
  const bctx = backCanvas.getContext('2d')
  bctx.drawImage(maskCanvas, 0, 0)
  bctx.globalCompositeOperation = 'source-in'
  const bGrad = bctx.createLinearGradient(0, 0, size, size)
  bGrad.addColorStop(0, '#464961')
  bGrad.addColorStop(0.6, '#1B1B29')
  bGrad.addColorStop(1, '#2824DC')
  bctx.fillStyle = bGrad
  bctx.fillRect(0, 0, size, size)
  bctx.globalCompositeOperation = 'source-over'

  return { frontCanvas, sideCanvas, backCanvas, size }
}

/**
 * Generates silky continuous row-by-row horizontal optical motion blur +
 * prismatic spectral RGB dispersion hugging the actual puzzle silhouette.
 * Zero stepped tiles, zero rectangular box cutoff.
 */
function renderOpticalDispersion(srcCtx, dstCtx, w, h, splitX, energy, time) {
  const startX = Math.max(0, Math.min(w - 2, Math.floor(splitX)))
  const outW = w - startX
  if (outW <= 2) return

  const srcData = srcCtx.getImageData(0, 0, w, h).data
  const outImg = dstCtx.createImageData(w, h)
  const out = outImg.data

  // Subtle organic optical rib modulation along Y (like glass refraction bands)
  const seedScale = 0.042
  for (let y = 0; y < h; y++) {
    // Check maximum luminance near split seam along this horizontal row
    let seedR = 0
    let seedG = 0
    let seedB = 0
    let seedA = 0
    let maxRowA = 0
    const rowOff = y * w * 4

    // Sample a window just left and right of split seam so smear tracks actual silhouette
    const sampleStart = Math.max(0, startX - 28)
    const sampleEnd = Math.min(w - 1, startX + 34)
    let weightSum = 0
    for (let sx = sampleStart; sx <= sampleEnd; sx += 2) {
      const p = rowOff + sx * 4
      const a = srcData[p + 3] / 255
      if (a > 0.01) {
        const dist = 1 - Math.abs(sx - startX) / 40
        const wgt = Math.max(0.05, dist) * a
        seedR += srcData[p] * wgt
        seedG += srcData[p + 1] * wgt
        seedB += srcData[p + 2] * wgt
        seedA += a * wgt
        weightSum += wgt
        if (a > maxRowA) maxRowA = a
      }
    }

    if (maxRowA < 0.025 || weightSum < 0.01) continue

    const lum = (seedR * 0.299 + seedG * 0.587 + seedB * 0.114) / weightSum / 255
    const baseStrength = Math.min(1, seedA / weightSum * 1.15) * (0.35 + lum * 0.85)

    // Smooth undulating optical length per horizontal band (soft, never boxy)
    const wave1 = Math.sin(y * seedScale + time * 1.1)
    const wave2 = Math.sin(y * 0.095 - time * 0.7) * 0.5
    const bandMod = 0.55 + 0.45 * (0.5 + 0.5 * (wave1 * 0.7 + wave2 * 0.3))
    const streakLen = Math.max(
      28,
      outW * (0.38 + 0.52 * bandMod) * Math.min(1.18, 0.58 + energy * 0.44),
    )

    // Chromatic wavelength shift varies smoothly along Y matching prismatic reference
    const phase = (y / h) * Math.PI * 3.4 + time * 0.35
    const rShift = 0.55 + 0.45 * Math.sin(phase)
    const gShift = 0.55 + 0.45 * Math.sin(phase + 2.09)
    const bShift = 0.65 + 0.35 * Math.sin(phase + 4.18)

    // Smear continuously rightward with exponential decay & R/G/B phase separation
    const invLen = 1 / streakLen
    const rDecay = 1.9 + rShift * 1.4
    const gDecay = 1.55 + gShift * 1.25
    const bDecay = 1.1 + bShift * 0.9

    const drawLimit = Math.min(w, Math.ceil(startX + streakLen * 1.28))
    for (let x = startX; x < drawLimit; x++) {
      const dx = x - startX
      const u = dx * invLen

      // Original sculpture subtly visible behind glass dispersion right past the seam
      const op = rowOff + x * 4
      const origR = srcData[op]
      const origG = srcData[op + 1]
      const origB = srcData[op + 2]
      const origA = srcData[op + 3] / 255

      // Continuous exponential horizontal motion blur
      const tailFade = Math.max(0, 1 - u / 1.28)
      const smoothFade = tailFade * tailFade
      const eR = Math.exp(-u * rDecay) * smoothFade
      const eG = Math.exp(-u * gDecay) * smoothFade
      const eB = Math.exp(-u * bDecay) * smoothFade

      // Prismatic color channels: warm peach/gold edge -> cyan/emerald -> cobalt-violet tail
      const prismR = baseStrength * (255 * eR * (0.48 + rShift * 0.65))
      const prismG = baseStrength * (242 * eG * (0.42 + gShift * 0.58))
      const prismB = baseStrength * (255 * eB * (0.72 + bShift * 0.52))

      // Subtle cobalt tail anchor so dispersion integrates into Alfan's palette
      const cobaltTail = baseStrength * Math.exp(-u * 1.6) * smoothFade * 72

      const outR = Math.min(255, origR * origA * 0.55 + prismR + cobaltTail * 0.25)
      const outG = Math.min(255, origG * origA * 0.55 + prismG + cobaltTail * 0.22)
      const outB = Math.min(255, origB * origA * 0.55 + prismB + cobaltTail * 1.35)
      const maxC = Math.max(outR, outG, outB)
      const outA = Math.min(255, Math.round(Math.max(origA * 180, maxC * 1.08)))

      if (outA < 2) continue
      out[op] = Math.round(outR)
      out[op + 1] = Math.round(outG)
      out[op + 2] = Math.round(outB)
      out[op + 3] = outA
    }
  }

  dstCtx.putImageData(outImg, 0, 0)
}

export function PuzzleSculpture3D({ className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Low-overhead internal working resolution for razor-smooth 60 FPS pixel dispersion
    const workScale = 0.68
    const sculptCanvas = document.createElement('canvas')
    const sctx = sculptCanvas.getContext('2d', { willReadFrequently: true })
    const smearCanvas = document.createElement('canvas')
    const mctx = smearCanvas.getContext('2d')

    let width = 0
    let height = 0
    let workW = 1
    let workH = 1
    let rafId = 0
    let disposed = false
    let textures = null

    const state = {
      px: 0,
      py: 0,
      tx: 0,
      ty: 0,
      lastX: 0,
      lastY: 0,
      velocity: 0,
      hoverBoost: 0,
      targetHover: 0,
    }

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.src = '/brand/mark-white.png'
    img.onload = () => {
      if (disposed) return
      textures = buildSculptTextures(img, 240)
      drawFrame(0)
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      width = Math.max(1, Math.floor(rect.width))
      height = Math.max(1, Math.floor(rect.height))
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      workW = Math.max(120, Math.min(480, Math.floor(width * workScale)))
      workH = Math.max(120, Math.min(480, Math.floor(height * workScale)))
      sculptCanvas.width = workW
      sculptCanvas.height = workH
      smearCanvas.width = workW
      smearCanvas.height = workH

      if (prefersReduced && textures) drawFrame(0)
    }

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1

      const dx = e.clientX - state.lastX
      const dy = e.clientY - state.lastY
      state.lastX = e.clientX
      state.lastY = e.clientY

      const speed = Math.min(1.6, Math.hypot(dx, dy) / 30)
      state.velocity = Math.min(1.9, state.velocity + speed * 0.6)

      const inside =
        e.clientX >= rect.left - 80 &&
        e.clientX <= rect.right + 40 &&
        e.clientY >= rect.top - 80 &&
        e.clientY <= rect.bottom + 80

      state.targetHover = inside ? 1 : 0.12
      state.tx = Math.max(-1.05, Math.min(1.05, nx))
      state.ty = Math.max(-1.05, Math.min(1.05, ny))
    }

    const onPointerLeave = () => {
      state.targetHover = 0
      state.tx = 0
      state.ty = 0
    }

    const drawFrame = (t) => {
      if (!textures) return
      const time = t * 0.001

      state.px += (state.tx - state.px) * 0.065
      state.py += (state.ty - state.py) * 0.065
      state.hoverBoost += (state.targetHover - state.hoverBoost) * 0.06
      state.velocity *= 0.91

      const energy = Math.min(1.75, 0.34 + state.hoverBoost * 0.45 + state.velocity * 1.05)

      const swayX = Math.sin(time * 0.7) * 0.1
      const swayY = Math.cos(time * 0.54) * 0.07
      const rotY = swayX + state.px * 0.46
      const rotX = swayY - state.py * 0.32
      const floatY = Math.sin(time * 0.92) * (workH * 0.015)

      const cx = workW * 0.44 + state.px * (workW * 0.025)
      const cy = workH * 0.48 + floatY + state.py * (workH * 0.02)
      const modelSize = Math.min(workW * 0.62, workH * 0.74)

      // 1. Render crisp 3D extruded puzzle sculpture
      sctx.clearRect(0, 0, workW, workH)
      const sliceCount = 26
      const depthSpan = modelSize * 0.18
      const cosY = Math.cos(rotY)
      const cosX = Math.cos(rotX)
      const sinY = Math.sin(rotY)
      const sinX = Math.sin(rotX)
      const scaleX = Math.max(0.76, cosY * 0.96 + 0.06)
      const scaleY = Math.max(0.78, cosX * 0.96 + 0.06)
      const skewX = sinY * 0.08
      const skewY = -sinX * 0.08

      for (let i = sliceCount - 1; i >= 0; i--) {
        const zNorm = i / (sliceCount - 1)
        const zOff = zNorm * depthSpan
        const ox = -sinY * zOff * 1.15
        const oy = sinX * zOff * 0.95 + zOff * 0.16
        const persp = 1 - zNorm * 0.045

        sctx.save()
        sctx.translate(cx + ox, cy + oy)
        sctx.transform(scaleX * persp, skewY * persp, skewX * persp, scaleY * persp, 0, 0)
        sctx.rotate(Math.sin(time * 0.4) * 0.025 + state.px * 0.06)

        if (i === 0) {
          sctx.drawImage(textures.frontCanvas, -modelSize / 2, -modelSize / 2, modelSize, modelSize)
        } else if (i > sliceCount - 5) {
          sctx.globalAlpha = 0.96
          sctx.drawImage(textures.backCanvas, -modelSize / 2, -modelSize / 2, modelSize, modelSize)
        } else {
          sctx.globalAlpha = 0.94
          sctx.drawImage(textures.sideCanvas, -modelSize / 2, -modelSize / 2, modelSize, modelSize)
        }
        sctx.restore()
      }

      // 2. Compute smooth silhouette-hugging horizontal prismatic motion-blur smear
      const splitWorkX = cx + modelSize * 0.015 + state.px * (workW * 0.018)
      renderOpticalDispersion(sctx, mctx, workW, workH, splitWorkX, energy, time)

      // 3. Final crisp upscale composite to display canvas
      const dispSplitX = (splitWorkX / workW) * width
      const dispCx = (cx / workW) * width
      const dispCy = (cy / workH) * height
      const dispSize = (modelSize / workH) * height

      ctx.clearRect(0, 0, width, height)

      // Subtle atmospheric cobalt backlight behind the sculpture
      const aura = ctx.createRadialGradient(
        dispCx - dispSize * 0.08,
        dispCy,
        dispSize * 0.04,
        dispCx,
        dispCy,
        dispSize * 0.85,
      )
      aura.addColorStop(0, 'rgba(40, 36, 220, 0.28)')
      aura.addColorStop(0.5, 'rgba(40, 36, 220, 0.08)')
      aura.addColorStop(1, 'rgba(11, 10, 15, 0)')
      ctx.fillStyle = aura
      ctx.fillRect(0, 0, width, height)

      // Left hemisphere: razor-sharp studio-lit monochrome 3D sculpture
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, 0, dispSplitX, height)
      ctx.clip()
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(sculptCanvas, 0, 0, width, height)
      ctx.restore()

      // Right hemisphere: smooth continuous chromatic motion-blur dispersion
      ctx.save()
      ctx.beginPath()
      ctx.rect(dispSplitX, 0, width - dispSplitX, height)
      ctx.clip()
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(smearCanvas, 0, 0, width, height)
      ctx.restore()

      // Subtle hairline optical split plane
      const topY = dispCy - dispSize * 0.44
      const botY = dispCy + dispSize * 0.44
      const lineGrad = ctx.createLinearGradient(0, topY - 12, 0, botY + 12)
      lineGrad.addColorStop(0, 'rgba(247, 246, 242, 0)')
      lineGrad.addColorStop(0.22, 'rgba(247, 246, 242, 0.24)')
      lineGrad.addColorStop(0.78, 'rgba(247, 246, 242, 0.24)')
      lineGrad.addColorStop(1, 'rgba(247, 246, 242, 0)')
      ctx.fillStyle = lineGrad
      ctx.fillRect(dispSplitX, topY - 12, 1, botY - topY + 24)

      // Minimal '+' crosshair registration mark centered directly beneath sculpture
      const crossY = Math.min(height - 16, botY + 24)
      ctx.fillStyle = 'rgba(247, 246, 242, 0.72)'
      ctx.fillRect(dispSplitX - 6, crossY, 13, 1.5)
      ctx.fillRect(dispSplitX - 0.5, crossY - 5.5, 1.5, 12.5)
    }

    const loop = (t) => {
      if (disposed) return
      drawFrame(t)
      rafId = window.requestAnimationFrame(loop)
    }

    resize()
    window.addEventListener('resize', resize)
    if (!prefersReduced) {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('pointerleave', onPointerLeave)
      rafId = window.requestAnimationFrame(loop)
    }

    return () => {
      disposed = true
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive 3D puzzle sculpture with chromatic motion dispersion"
      role="img"
      className={`block h-full w-full ${className}`}
    />
  )
}
