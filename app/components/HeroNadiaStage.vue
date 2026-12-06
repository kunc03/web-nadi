<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { motion, useMotionValue, useSpring } from 'motion-v'
import { ArrowRight, Mail, GraduationCap, MapPin, CheckSquare } from 'lucide-vue-next'
import { nadiaProfile, uiCopy } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale, theme } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const rolePaletteVibrant = ['#FF8364', '#2DD4BF', '#FBBF24', '#60A5FA']
const rolePaletteDaylight = ['#E11D48', '#0891B2', '#D97706', '#2563EB']

// Kinetic Character-by-Character Typewriter (Motion Demo #2A)
const roleIdx = ref(0)
const typedText = ref(nadiaProfile.rotatingRoles.en[0] ?? 'Project Manager')
const wibClock = ref('Semarang · WIB')
let typeTimer: ReturnType<typeof setTimeout> | null = null
let clockTimer: ReturnType<typeof setInterval> | null = null
let isDeleting = false

const currentRoleColor = computed(() => {
  const palette = theme.value === 'vibrant' ? rolePaletteVibrant : rolePaletteDaylight
  return palette[roleIdx.value % palette.length] ?? palette[0]
})

// 3D Parallax Portrait Frame (Motion Demo #2B)
const stageRef = ref<HTMLElement | null>(null)
const rawTiltX = useMotionValue(0)
const rawTiltY = useMotionValue(0)
const rotateX = useSpring(rawTiltX, { stiffness: 190, damping: 24 })
const rotateY = useSpring(rawTiltY, { stiffness: 190, damping: 24 })

const onStageMove = (e: MouseEvent) => {
  const el = stageRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const nx = (e.clientX - rect.left) / rect.width - 0.5
  const ny = (e.clientY - rect.top) / rect.height - 0.5
  rawTiltX.set(-ny * 6)
  rawTiltY.set(nx * 6)
}

const onStageLeave = () => {
  rawTiltX.set(0)
  rawTiltY.set(0)
}

const scrollTo = (id: string) => {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const updateClock = () => {
  try {
    const formatted = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jakarta',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date())
    wibClock.value = `Semarang · ${formatted} WIB`
  } catch {
    wibClock.value = 'Semarang · WIB'
  }
}

const scheduleTypewriter = (delayMs: number) => {
  if (typeTimer) clearTimeout(typeTimer)
  typeTimer = setTimeout(() => {
    const roles = nadiaProfile.rotatingRoles[locale.value]
    const fullWord = roles[roleIdx.value % roles.length] ?? 'Project Manager'

    if (isDeleting) {
      if (typedText.value.length > 0) {
        typedText.value = typedText.value.slice(0, -1)
        scheduleTypewriter(38)
      } else {
        isDeleting = false
        roleIdx.value = (roleIdx.value + 1) % roles.length
        scheduleTypewriter(240)
      }
    } else {
      if (typedText.value.length < fullWord.length) {
        typedText.value = fullWord.slice(0, typedText.value.length + 1)
        scheduleTypewriter(68)
      } else {
        isDeleting = true
        scheduleTypewriter(1650)
      }
    }
  }, delayMs)
}

onMounted(() => {
  updateClock()
  clockTimer = setInterval(updateClock, 30000)

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (prefersReduced) {
    return
  }

  // Pause briefly on initial word so first paint reads cleanly, then start backspacing & typing
  isDeleting = true
  scheduleTypewriter(1200)
})

onUnmounted(() => {
  if (typeTimer) clearTimeout(typeTimer)
  if (clockTimer) clearInterval(clockTimer)
})
</script>

<template>
  <section id="overview" class="relative flex flex-col justify-between overflow-x-clip pt-8 pb-6 sm:pt-10 sm:pb-8 lg:min-h-[94svh] lg:pt-24">
    <!-- Subtle Multi-Hue Contour Vector Background (siman.li horizon line-art homage) -->
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 420"
      fill="none"
      preserveAspectRatio="none"
      class="pointer-events-none absolute inset-x-0 bottom-10 h-64 w-full opacity-35 sm:h-80"
    >
      <path
        d="M-20 340 C 240 240, 420 360, 720 270 C 980 190, 1210 290, 1460 180"
        stroke="#2DD4BF"
        stroke-width="1.2"
        stroke-dasharray="4 6"
      />
      <path
        d="M-20 380 C 290 290, 560 220, 860 310 C 1100 380, 1280 260, 1460 290"
        stroke="#FF7A59"
        stroke-width="1.1"
        stroke-opacity="0.7"
      />
      <path
        d="M-20 260 C 310 310, 610 140, 940 230 C 1180 295, 1340 200, 1460 215"
        stroke="#60A5FA"
        stroke-width="1"
        stroke-opacity="0.55"
      />
      <circle cx="325" cy="285" r="4" fill="#FBBF24" />
      <circle cx="720" cy="270" r="4.5" fill="#2DD4BF" />
      <circle cx="1095" cy="252" r="4" fill="#FF7A59" />
    </svg>

    <div class="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-8">
      <!-- Top Micro Credentials Rail -->
      <div class="mb-6 flex flex-wrap items-center justify-between gap-2 border-b pb-3" style="border-color: var(--border)">
        <div class="flex flex-wrap items-center gap-3">
          <span class="font-mono-tech text-[11px] font-medium tracking-wider uppercase" style="color: var(--acc-bright)">
            {{ nadiaProfile.fullName }}
          </span>
          <span class="hidden text-xs sm:inline" style="color: var(--fg-faint)">/</span>
          <span class="hidden font-mono-tech text-[11px] sm:inline" style="color: var(--fg-muted)">
            {{ nadiaProfile.tagline[locale] }}
          </span>
        </div>
        <div class="inline-flex items-center gap-1.5 font-mono-tech text-[11px]" style="color: var(--emerald)">
          <CheckSquare class="h-3.5 w-3.5 shrink-0" />
          <span>{{ locale === 'en' ? 'Open to PM / Analyst' : 'Terbuka untuk PM / Analis' }}</span>
        </div>
      </div>

      <!-- Main 12-Col Hero Grid -->
      <div class="grid items-center gap-10 py-4 lg:grid-cols-12 lg:gap-12">
        <!-- Left (7 cols): Expressive Bodoni Moda Typewriter Hero -->
        <div class="min-w-0 lg:col-span-7">
          <motion.div
            :initial="{ opacity: 0, y: 18 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }"
          >
            <h1
              class="font-didone text-[2.45rem] font-normal leading-[1.03] tracking-[-0.025em] sm:text-[3.9rem] lg:text-[4.45rem]"
              style="color: var(--fg)"
            >
              <span class="italic">{{ locale === 'en' ? 'Hi, I’m Nadia,' : 'Halo, saya Nadia,' }}</span>
              <span class="mt-1 block min-h-[1.15em]">
                <span class="font-editorial text-[0.78em] font-normal" style="color: var(--fg-muted)">
                  {{ locale === 'en' ? 'a ' : 'seorang ' }}
                </span>
                <span class="italic transition-colors duration-300" :style="{ color: currentRoleColor }">
                  {{ typedText }}
                </span>
                <span
                  aria-hidden="true"
                  class="cursor-blink ml-0.5 inline-block font-normal transition-colors duration-300"
                  :style="{ color: currentRoleColor }"
                >
                  _
                </span>
              </span>
            </h1>
          </motion.div>

          <!-- Intro Prose (EB Garamond) -->
          <motion.p
            :key="`bio-${locale}`"
            :initial="{ opacity: 0, y: 14 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.55, delay: 0.14 }"
            class="font-editorial mt-6 max-w-xl text-lg leading-[1.62] sm:text-[1.24rem]"
            style="color: var(--fg-muted)"
          >
            {{ nadiaProfile.introBio[locale] }}
          </motion.p>

          <!-- Credential Highlights Pills -->
          <motion.div
            :initial="{ opacity: 0, y: 10 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.5, delay: 0.22 }"
            class="mt-6 flex flex-wrap items-center gap-2.5"
          >
            <span
              class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[11px]"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
            >
              <GraduationCap class="h-3.5 w-3.5" style="color: #60A5FA" />
              <span>{{ nadiaProfile.university }}</span>
            </span>
            <span
              class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[11px]"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
            >
              <MapPin class="h-3.5 w-3.5" style="color: #FF7A59" />
              <span>{{ nadiaProfile.location }}</span>
            </span>
          </motion.div>

          <!-- Action Buttons (Uniform h-11 44px Height) -->
          <motion.div
            :initial="{ opacity: 0, y: 14 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.55, delay: 0.28 }"
            class="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <motion.button
              type="button"
              :while-hover="{ y: -2, scale: 1.02 }"
              :while-press="{ scale: 0.97 }"
              class="group inline-flex h-11 cursor-pointer items-center justify-center gap-2.5 rounded-md px-6 font-mono-tech text-xs font-semibold leading-none uppercase tracking-wider text-white shadow-lg transition-opacity hover:opacity-95"
              style="background: linear-gradient(135deg, #e85a4f, #2563eb)"
              @click="scrollTo('projects')"
            >
              <span>{{ copy.heroExplore }}</span>
              <ArrowRight class="h-3.5 w-3.5" />
            </motion.button>

            <motion.button
              type="button"
              :while-hover="{ y: -2 }"
              :while-press="{ scale: 0.97 }"
              class="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md px-5 font-mono-tech text-xs font-semibold leading-none uppercase tracking-wider transition-colors"
              style="border: 1px solid var(--border-strong); background-color: var(--bg-subtle); color: var(--fg)"
              @click="scrollTo('contact')"
            >
              <Mail class="h-3.5 w-3.5" style="color: var(--acc-bright)" />
              <span>{{ copy.heroContact }}</span>
            </motion.button>
          </motion.div>
        </div>

        <!-- Right (5 cols): Bright Pastel Studio Portrait Card + Clear Diagonal Badges -->
        <motion.div
          :initial="{ opacity: 0, scale: 0.96, y: 18 }"
          :animate="{ opacity: 1, scale: 1, y: 0 }"
          :transition="{ duration: 0.7, delay: 0.16 }"
          class="min-w-0 lg:col-span-5"
        >
          <div
            ref="stageRef"
            class="relative mx-auto w-full max-w-[380px]"
            style="perspective: 1100px"
            @mousemove="onStageMove"
            @mouseleave="onStageLeave"
          >
            <motion.div
              :style="{
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
                backgroundColor: 'var(--bg-card)',
                border: '1px solid var(--border)',
              }"
              class="rounded-xl p-3 shadow-2xl sm:p-4"
            >
              <!-- Bright Radiant Archival Studio Backdrop behind Cutout Portrait -->
              <div
                class="relative h-[290px] w-full overflow-hidden rounded-lg sm:h-[360px]"
                style="background: radial-gradient(circle at 25% 20%, #fff4e8 0%, #e7f3fa 52%, #e6f7ef 100%); border: 1px solid rgba(19, 34, 46, 0.08)"
              >
                <img
                  :src="nadiaProfile.portraitUrl"
                  :alt="nadiaProfile.fullName"
                  class="pointer-events-none h-full w-full origin-[56%_36%] scale-[1.82] object-contain object-center select-none"
                />
              </div>

              <!-- Crisp HRD Caption Footer inside Frame -->
              <div class="mt-3 flex items-center justify-between gap-2 pt-1">
                <span class="font-mono-tech text-[10.5px] font-semibold uppercase tracking-wider" style="color: var(--fg)">
                  {{ nadiaProfile.displayName }}
                </span>
                <span
                  class="rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold"
                  style="background-color: rgba(16, 185, 129, 0.16); color: var(--emerald)"
                >
                  5 Case Studies
                </span>
              </div>
            </motion.div>

            <!-- Diagonal Badges Placed Clear of Face/Hijab -->
            <motion.div
              :animate="{ y: [0, -5, 0] }"
              :transition="{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }"
              class="absolute -left-3 top-7 hidden rounded-md px-3 py-1.5 font-mono-tech text-[10.5px] font-semibold text-white shadow-lg sm:block"
              style="background-color: #2563EB"
            >
              {{ copy.heroFloatA }}
            </motion.div>

            <motion.div
              :animate="{ y: [0, 5, 0] }"
              :transition="{ duration: 4.0, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }"
              class="absolute -right-3 bottom-16 hidden rounded-md px-3 py-1.5 font-mono-tech text-[10.5px] font-semibold text-white shadow-lg sm:block"
              style="background-color: #059669"
            >
              {{ copy.heroFloatB }}
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>

    <!-- Bottom Hairline Hero Status Bar (siman.li bottom telemetry strip) -->
    <div class="relative z-10 mx-auto mt-6 w-full max-w-6xl px-4 sm:px-8">
      <div
        class="flex flex-wrap items-center justify-between gap-2 border-t pt-3 font-mono-tech text-[10.5px]"
        style="border-color: var(--border); color: var(--fg-muted)"
      >
        <div class="flex items-center gap-2">
          <span class="h-2 w-2 rounded-full" style="background-color: #FF7A59" />
          <span>PM · System Analyst · UX Research · Python ML (98% F1)</span>
        </div>
        <div class="flex items-center gap-3">
          <span>{{ wibClock }}</span>
          <span style="color: var(--emerald)">&#8595; Scroll</span>
        </div>
      </div>
    </div>
  </section>
</template>
