<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { usePortfolioState } from '~/composables/usePortfolioState'

interface Props {
  interactive?: boolean
  variant?: 'hero' | 'footer'
}

const props = withDefaults(defineProps<Props>(), {
  interactive: true,
  variant: 'hero',
})

const { theme, motionEnabled } = usePortfolioState()
const canvasRef = ref<HTMLCanvasElement | null>(null)

interface InkDrop {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  maxRadius: number
  alpha: number
  hue: 'ink' | 'cobalt' | 'coral' | 'teal'
}

let drops: InkDrop[] = []
let rafId: number | null = null
let lastMoveTs = 0
let width = 0
let height = 0

const getPalette = () => {
  if (theme.value === 'daylight') {
    return {
      ink: 'rgba(17, 19, 21,',
      cobalt: 'rgba(37, 99, 235,',
      coral: 'rgba(232, 90, 79,',
      teal: 'rgba(8, 145, 178,',
    }
  }
  return {
    ink: 'rgba(240, 239, 233,',
    cobalt: 'rgba(96, 165, 250,',
    coral: 'rgba(255, 131, 100,',
    teal: 'rgba(45, 212, 191,',
  }
}

const seedAmbientDrops = () => {
  if (!width || !height) return
  const w = width
  const h = height
  drops = [
    {
      x: w * 0.62,
      y: h * 0.44,
      vx: 0.14,
      vy: 0.08,
      radius: Math.min(w, h) * 0.24,
      maxRadius: Math.min(w, h) * 0.36,
      alpha: 0.09,
      hue: 'cobalt',
    },
    {
      x: w * 0.35,
      y: h * 0.62,
      vx: -0.12,
      vy: 0.06,
      radius: Math.min(w, h) * 0.2,
      maxRadius: Math.min(w, h) * 0.32,
      alpha: 0.08,
      hue: 'ink',
    },
    {
      x: w * 0.78,
      y: h * 0.68,
      vx: -0.1,
      vy: -0.07,
      radius: Math.min(w, h) * 0.16,
      maxRadius: Math.min(w, h) * 0.28,
      alpha: 0.07,
      hue: props.variant === 'hero' ? 'teal' : 'coral',
    },
  ]
}

const spawnDrop = (x: number, y: number, strength = 1) => {
  const hues: InkDrop['hue'][] = ['ink', 'cobalt', 'teal', 'coral']
  const hue = hues[Math.floor(Math.random() * hues.length)] ?? 'ink'
  drops.push({
    x,
    y,
    vx: (Math.random() - 0.5) * 0.65 * strength,
    vy: (Math.random() - 0.5) * 0.55 * strength,
    radius: 18 * strength,
    maxRadius: (95 + Math.random() * 110) * strength,
    alpha: 0.11,
    hue,
  })
  if (drops.length > 26) {
    drops = drops.slice(-26)
  }
}

const drawFrame = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx || !width || !height) return

  ctx.clearRect(0, 0, width, height)
  const palette = getPalette()

  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i]!
    if (motionEnabled.value) {
      d.x += d.vx
      d.y += d.vy
      d.radius += (d.maxRadius - d.radius) * 0.015
      if (i >= 3) {
        d.alpha *= 0.985
      } else {
        // Bounce ambient wisps softly inside stage
        if (d.x < width * 0.1 || d.x > width * 0.9) d.vx *= -1
        if (d.y < height * 0.1 || d.y > height * 0.9) d.vy *= -1
      }
    }

    if (d.alpha < 0.008 && i >= 3) {
      drops.splice(i, 1)
      continue
    }

    const colorPrefix = palette[d.hue]
    const grad = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.radius)
    grad.addColorStop(0, `${colorPrefix}${d.alpha.toFixed(3)})`)
    grad.addColorStop(0.55, `${colorPrefix}${(d.alpha * 0.42).toFixed(3)})`)
    grad.addColorStop(1, `${colorPrefix}0)`)

    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2)
    ctx.fill()
  }

  if (motionEnabled.value) {
    rafId = requestAnimationFrame(drawFrame)
  }
}

const resize = () => {
  const canvas = canvasRef.value
  if (!canvas || !canvas.parentElement) return
  const rect = canvas.parentElement.getBoundingClientRect()
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  width = Math.max(1, rect.width)
  height = Math.max(1, rect.height)
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  const ctx = canvas.getContext('2d')
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  if (drops.length === 0) seedAmbientDrops()
  drawFrame()
}

const handlePointerMove = (e: PointerEvent) => {
  if (!props.interactive || !motionEnabled.value) return
  const now = performance.now()
  if (now - lastMoveTs < 90) return
  lastMoveTs = now
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  spawnDrop(e.clientX - rect.left, e.clientY - rect.top, 0.72)
}

const handleClick = (e: MouseEvent) => {
  if (!props.interactive || !motionEnabled.value) return
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  spawnDrop(e.clientX - rect.left, e.clientY - rect.top, 1.35)
}

onMounted(() => {
  resize()
  window.addEventListener('resize', resize, { passive: true })
  const parent = canvasRef.value?.parentElement
  if (parent && props.interactive) {
    parent.addEventListener('pointermove', handlePointerMove, { passive: true })
    parent.addEventListener('click', handleClick)
  }
})

watch([theme, motionEnabled], () => {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = null
  drawFrame()
})

onUnmounted(() => {
  window.removeEventListener('resize', resize)
  const parent = canvasRef.value?.parentElement
  if (parent && props.interactive) {
    parent.removeEventListener('pointermove', handlePointerMove)
    parent.removeEventListener('click', handleClick)
  }
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<template>
  <canvas
    ref="canvasRef"
    aria-hidden="true"
    class="pointer-events-none absolute inset-0 h-full w-full select-none"
  />
</template>
