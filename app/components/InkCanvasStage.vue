<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { usePortfolioState } from '~/composables/usePortfolioState'

interface Props {
  interactive?: boolean
  fixed?: boolean
  variant?: 'global' | 'hero' | 'footer'
}

const props = withDefaults(defineProps<Props>(), {
  interactive: true,
  fixed: true,
  variant: 'global',
})

const { theme, motionEnabled } = usePortfolioState()
const canvasRef = ref<HTMLCanvasElement | null>(null)

type InkHue = 'ink' | 'cobalt' | 'coral' | 'teal' | 'emerald' | 'amber'

interface AmbientWisp {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  maxRadius: number
  alpha: number
  parallax: number
  hue: InkHue
}

interface InkDroplet {
  x: number
  y: number
  vx: number
  vy: number
  bloomRadius: number
  maxBloomRadius: number
  bloomAlpha: number
  coreRadius: number
  coreAlpha: number
  hue: InkHue
}

interface InkSplatter {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
  hue: InkHue
}

let wisps: AmbientWisp[] = []
let droplets: InkDroplet[] = []
let splatters: InkSplatter[] = []
let rafId: number | null = null
let lastMoveTs = 0
let lastMoveX = -999
let lastMoveY = -999
let width = 0
let height = 0
let scrollOffset = 0

const hues: InkHue[] = ['cobalt', 'teal', 'coral', 'ink', 'emerald', 'amber']

const pickHue = (): InkHue => {
  const pool: InkHue[] = ['cobalt', 'teal', 'coral', 'ink', 'cobalt', 'emerald', 'teal', 'amber']
  return pool[Math.floor(Math.random() * pool.length)] ?? 'cobalt'
}

const getPalette = (): Record<InkHue, string> => {
  if (theme.value === 'daylight') {
    return {
      ink: 'rgba(17, 19, 21,',
      cobalt: 'rgba(37, 99, 235,',
      coral: 'rgba(232, 90, 79,',
      teal: 'rgba(8, 145, 178,',
      emerald: 'rgba(5, 150, 105,',
      amber: 'rgba(217, 119, 6,',
    }
  }
  return {
    ink: 'rgba(240, 239, 233,',
    cobalt: 'rgba(96, 165, 250,',
    coral: 'rgba(255, 131, 100,',
    teal: 'rgba(45, 212, 191,',
    emerald: 'rgba(52, 211, 153,',
    amber: 'rgba(251, 191, 36,',
  }
}

const seedAmbientWisps = () => {
  if (!width || !height) return
  const base = Math.min(width, height)
  wisps = [
    {
      x: width * 0.68,
      y: height * 0.34,
      vx: 0.14,
      vy: 0.08,
      radius: base * 0.25,
      maxRadius: base * 0.38,
      alpha: 0.085,
      parallax: 0.035,
      hue: 'cobalt',
    },
    {
      x: width * 0.24,
      y: height * 0.66,
      vx: -0.12,
      vy: 0.07,
      radius: base * 0.22,
      maxRadius: base * 0.34,
      alpha: 0.075,
      parallax: -0.028,
      hue: 'teal',
    },
    {
      x: width * 0.82,
      y: height * 0.74,
      vx: -0.1,
      vy: -0.08,
      radius: base * 0.18,
      maxRadius: base * 0.3,
      alpha: 0.068,
      parallax: 0.022,
      hue: props.variant === 'footer' ? 'coral' : 'ink',
    },
    {
      x: width * 0.16,
      y: height * 0.24,
      vx: 0.09,
      vy: -0.06,
      radius: base * 0.16,
      maxRadius: base * 0.27,
      alpha: 0.06,
      parallax: -0.02,
      hue: 'coral',
    },
  ]
}

const spawnInkDroplet = (x: number, y: number, isClick: boolean) => {
  const hue = pickHue()
  const strength = isClick ? 1.4 : 0.75

  droplets.push({
    x,
    y,
    vx: (Math.random() - 0.5) * (isClick ? 0.38 : 0.55) * strength,
    vy: (Math.random() - 0.5) * (isClick ? 0.34 : 0.48) * strength,
    bloomRadius: isClick ? 14 : 10,
    maxBloomRadius: isClick ? 125 + Math.random() * 65 : 68 + Math.random() * 48,
    bloomAlpha: isClick ? 0.16 : 0.095,
    coreRadius: isClick ? 4.4 : 2.2,
    coreAlpha: isClick ? 0.38 : 0.18,
    hue,
  })

  if (isClick) {
    const count = 4
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.9
      const speed = 1.0 + Math.random() * 1.3
      splatters.push({
        x: x + Math.cos(angle) * 6,
        y: y + Math.sin(angle) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.7 + Math.random() * 1.4,
        alpha: 0.4,
        hue: Math.random() > 0.4 ? hue : hues[Math.floor(Math.random() * hues.length)] ?? hue,
      })
    }
  }

  if (droplets.length > 30) {
    droplets = droplets.slice(-30)
  }
  if (splatters.length > 40) {
    splatters = splatters.slice(-40)
  }
}

const drawFrame = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx || !width || !height) return

  ctx.clearRect(0, 0, width, height)
  const palette = getPalette()

  // 1. Soft Ambient Ink Wash Wisps with gentle scroll parallax
  for (const w of wisps) {
    if (motionEnabled.value) {
      w.x += w.vx
      w.y += w.vy
      w.radius += (w.maxRadius - w.radius) * 0.012
      if (w.x < width * 0.08 || w.x > width * 0.92) w.vx *= -1
      if (w.y < height * 0.08 || w.y > height * 0.92) w.vy *= -1
    }

    const shiftedY = ((w.y + scrollOffset * w.parallax) % height + height) % height
    const colorPrefix = palette[w.hue]
    const grad = ctx.createRadialGradient(w.x, shiftedY, 0, w.x, shiftedY, w.radius)
    grad.addColorStop(0, `${colorPrefix}${w.alpha.toFixed(3)})`)
    grad.addColorStop(0.55, `${colorPrefix}${(w.alpha * 0.42).toFixed(3)})`)
    grad.addColorStop(1, `${colorPrefix}0)`)

    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(w.x, shiftedY, w.radius, 0, Math.PI * 2)
    ctx.fill()
  }

  // 2. Interactive Ink Droplet Blooms & Cores (No ripples)
  for (let i = droplets.length - 1; i >= 0; i--) {
    const d = droplets[i]!
    if (motionEnabled.value) {
      d.x += d.vx
      d.y += d.vy
      d.vx *= 0.985
      d.vy *= 0.985
      d.bloomRadius += (d.maxBloomRadius - d.bloomRadius) * 0.028
      d.bloomAlpha *= 0.984
      d.coreRadius += 0.14
      d.coreAlpha *= 0.935
    }

    if (d.bloomAlpha < 0.005 && d.coreAlpha < 0.008) {
      droplets.splice(i, 1)
      continue
    }

    const colorPrefix = palette[d.hue]

    if (d.bloomAlpha > 0.005) {
      const grad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.bloomRadius)
      grad.addColorStop(0, `${colorPrefix}${d.bloomAlpha.toFixed(3)})`)
      grad.addColorStop(0.52, `${colorPrefix}${(d.bloomAlpha * 0.45).toFixed(3)})`)
      grad.addColorStop(1, `${colorPrefix}0)`)
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(d.x, d.y, d.bloomRadius, 0, Math.PI * 2)
      ctx.fill()
    }

    if (d.coreAlpha > 0.01) {
      ctx.fillStyle = `${colorPrefix}${d.coreAlpha.toFixed(3)})`
      ctx.beginPath()
      ctx.arc(d.x, d.y, d.coreRadius, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // 3. Click Splatter Ink Micro-Dots
  for (let i = splatters.length - 1; i >= 0; i--) {
    const s = splatters[i]!
    if (motionEnabled.value) {
      s.x += s.vx
      s.y += s.vy
      s.vx *= 0.94
      s.vy *= 0.94
      s.alpha *= 0.945
    }
    if (s.alpha < 0.01) {
      splatters.splice(i, 1)
      continue
    }
    ctx.fillStyle = `${palette[s.hue]}${s.alpha.toFixed(3)})`
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2)
    ctx.fill()
  }

  if (motionEnabled.value) {
    rafId = requestAnimationFrame(drawFrame)
  }
}

const resize = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  if (props.fixed) {
    width = Math.max(1, window.innerWidth)
    height = Math.max(1, window.innerHeight)
  } else if (canvas.parentElement) {
    const rect = canvas.parentElement.getBoundingClientRect()
    width = Math.max(1, rect.width)
    height = Math.max(1, rect.height)
  }
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  const ctx = canvas.getContext('2d')
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  if (wisps.length === 0) seedAmbientWisps()
  if (rafId) cancelAnimationFrame(rafId)
  rafId = null
  drawFrame()
}

const resolvePoint = (clientX: number, clientY: number): { x: number; y: number } | null => {
  if (props.fixed) {
    return { x: clientX, y: clientY }
  }
  const canvas = canvasRef.value
  if (!canvas) return null
  const rect = canvas.getBoundingClientRect()
  return { x: clientX - rect.left, y: clientY - rect.top }
}

const handlePointerMove = (e: PointerEvent) => {
  if (!props.interactive || !motionEnabled.value) return
  const now = performance.now()
  if (now - lastMoveTs < 70) return
  const dx = e.clientX - lastMoveX
  const dy = e.clientY - lastMoveY
  if (dx * dx + dy * dy < 100) return
  lastMoveTs = now
  lastMoveX = e.clientX
  lastMoveY = e.clientY
  const pt = resolvePoint(e.clientX, e.clientY)
  if (pt) spawnInkDroplet(pt.x, pt.y, false)
}

const handlePointerDown = (e: PointerEvent) => {
  if (!props.interactive || !motionEnabled.value) return
  if (e.pointerType === 'mouse' && e.button !== 0) return
  const target = e.target as HTMLElement | null
  if (target?.closest('[role="dialog"]')) return
  const pt = resolvePoint(e.clientX, e.clientY)
  if (pt) spawnInkDroplet(pt.x, pt.y, true)
}

const handleScroll = () => {
  if (!props.fixed) return
  scrollOffset = window.scrollY || 0
}

onMounted(() => {
  scrollOffset = window.scrollY || 0
  resize()
  window.addEventListener('resize', resize, { passive: true })
  if (props.fixed) {
    window.addEventListener('scroll', handleScroll, { passive: true })
  }
  if (props.interactive) {
    const target: EventTarget | null = props.fixed ? window : (canvasRef.value?.parentElement ?? null)
    if (target) {
      target.addEventListener('pointermove', handlePointerMove as EventListener, { passive: true })
      target.addEventListener('pointerdown', handlePointerDown as EventListener, { passive: true })
    }
  }
})

watch([theme, motionEnabled], () => {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = null
  drawFrame()
})

onUnmounted(() => {
  window.removeEventListener('resize', resize)
  if (props.fixed) {
    window.removeEventListener('scroll', handleScroll)
  }
  if (props.interactive) {
    const target: EventTarget | null = props.fixed ? window : (canvasRef.value?.parentElement ?? null)
    if (target) {
      target.removeEventListener('pointermove', handlePointerMove as EventListener)
      target.removeEventListener('pointerdown', handlePointerDown as EventListener)
    }
  }
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<template>
  <canvas
    ref="canvasRef"
    aria-hidden="true"
    :class="fixed ? 'fixed z-0' : 'absolute z-0'"
    class="pointer-events-none inset-0 h-full w-full select-none"
  />
</template>
