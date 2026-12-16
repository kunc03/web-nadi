<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { usePortfolioState } from '~/composables/usePortfolioState'

interface Props {
  fixed?: boolean
  variant?: 'global' | 'hero' | 'footer'
}

const props = withDefaults(defineProps<Props>(), {
  fixed: true,
  variant: 'global',
})

const { theme, motionEnabled } = usePortfolioState()
const canvasRef = ref<HTMLCanvasElement | null>(null)

type InkHue = 'ink' | 'cobalt' | 'coral' | 'teal'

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

let wisps: AmbientWisp[] = []
let rafId: number | null = null
let width = 0
let height = 0
let scrollOffset = 0

const getPalette = (): Record<InkHue, string> => {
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

const seedAmbientWisps = () => {
  if (!width || !height) return
  const base = Math.min(width, height)
  wisps = [
    {
      x: width * 0.7,
      y: height * 0.3,
      vx: 0.1,
      vy: 0.06,
      radius: base * 0.25,
      maxRadius: base * 0.36,
      alpha: 0.06,
      parallax: 0.03,
      hue: 'cobalt',
    },
    {
      x: width * 0.22,
      y: height * 0.68,
      vx: -0.09,
      vy: 0.05,
      radius: base * 0.22,
      maxRadius: base * 0.32,
      alpha: 0.055,
      parallax: -0.025,
      hue: 'teal',
    },
    {
      x: width * 0.18,
      y: height * 0.22,
      vx: 0.07,
      vy: -0.05,
      radius: base * 0.16,
      maxRadius: base * 0.25,
      alpha: 0.045,
      parallax: -0.018,
      hue: 'coral',
    },
  ]
}

const drawFrame = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx || !width || !height) return

  ctx.clearRect(0, 0, width, height)
  const palette = getPalette()

  for (const w of wisps) {
    if (motionEnabled.value) {
      w.x += w.vx
      w.y += w.vy
      w.radius += (w.maxRadius - w.radius) * 0.01
      if (w.x < width * 0.08 || w.x > width * 0.92) w.vx *= -1
      if (w.y < height * 0.08 || w.y > height * 0.92) w.vy *= -1
    }

    const shiftedY = ((w.y + scrollOffset * w.parallax) % height + height) % height
    const colorPrefix = palette[w.hue]
    const grad = ctx.createRadialGradient(w.x, shiftedY, 0, w.x, shiftedY, w.radius)
    grad.addColorStop(0, `${colorPrefix}${w.alpha.toFixed(3)})`)
    grad.addColorStop(0.55, `${colorPrefix}${(w.alpha * 0.4).toFixed(3)})`)
    grad.addColorStop(1, `${colorPrefix}0)`)

    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(w.x, shiftedY, w.radius, 0, Math.PI * 2)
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
