<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { motion } from 'motion-v'
import { GraduationCap, MapPin, CheckSquare, ChevronUp, ChevronDown } from 'lucide-vue-next'
import { nadiaProfile, projectsData, uiCopy, type ProjectCase } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const {
  locale,
  theme,
  storyProgress,
  expandedProjectId,
  scrollToChapter,
} = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const rolePaletteVibrant = ['#FF8364', '#2DD4BF', '#FBBF24', '#60A5FA']
const rolePaletteDaylight = ['#E11D48', '#0891B2', '#D97706', '#2563EB']

// Kinetic Character-by-Character Typewriter (preserved cleanly)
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

// Manual override offset lets user click up/down on the orbital wheel if desired
const manualOrbitalIdx = ref<number | null>(null)

interface OrbitalCardItem {
  id: string
  isPortrait: boolean
  number: string
  accentHex: string
  title: string
  subtitle: string
  project: ProjectCase | null
}

const orbitalItems = computed<OrbitalCardItem[]>(() => {
  return [
    {
      id: 'nadia-studio',
      isPortrait: true,
      number: '00',
      accentHex: '#FF8364',
      title: nadiaProfile.fullName,
      subtitle: `${nadiaProfile.university} · ${nadiaProfile.location}`,
      project: null,
    },
    ...projectsData.map((p) => ({
      id: p.id,
      isPortrait: false,
      number: p.number,
      accentHex: p.accentHex,
      title: p.title,
      subtitle: p.role[locale.value],
      project: p,
    })),
  ]
})

const orbitalFocus = computed(() => {
  if (manualOrbitalIdx.value !== null && storyProgress.value < 0.02) {
    return manualOrbitalIdx.value
  }
  const scrollDriven = (storyProgress.value / 0.19) * (orbitalItems.value.length - 1)
  return Math.max(0, Math.min(orbitalItems.value.length - 1, scrollDriven))
})

const itemOrbitalStyle = (idx: number) => {
  const delta = idx - orbitalFocus.value
  const absDelta = Math.abs(delta)
  if (absDelta > 1.45) {
    return {
      opacity: 0,
      pointerEvents: 'none' as const,
      transform: `translate3d(110px, ${delta * 260}px, 0) scale(0.72)`,
    }
  }
  const angle = delta * 0.68
  const x = (1 - Math.cos(angle)) * 145
  const y = Math.sin(angle) * 270
  const scale = Math.max(0.76, 1 - absDelta * 0.16)
  const opacity = absDelta <= 0.45 ? 1 : Math.max(0, 1 - (absDelta - 0.45) * 0.95)
  const blur = absDelta > 0.2 ? Math.min(3.4, (absDelta - 0.1) * 2.4) : 0
  return {
    opacity,
    zIndex: Math.round(50 - absDelta * 18),
    pointerEvents: absDelta < 1.1 ? ('auto' as const) : ('none' as const),
    filter: blur > 0 ? `blur(${blur.toFixed(2)}px)` : 'none',
    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
  }
}

const handleOrbitalClick = (item: (typeof orbitalItems.value)[number], idx: number) => {
  if (Math.abs(idx - orbitalFocus.value) > 0.45) {
    manualOrbitalIdx.value = idx
    return
  }
  if (!item.isPortrait && 'project' in item && item.project) {
    expandedProjectId.value = item.project.id
  } else {
    scrollToChapter('about')
  }
}

const stepOrbital = (delta: number) => {
  const cur = Math.round(orbitalFocus.value)
  const next = Math.max(0, Math.min(orbitalItems.value.length - 1, cur + delta))
  manualOrbitalIdx.value = next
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

  if (!prefersReduced) {
    isDeleting = true
    scheduleTypewriter(1200)
  }
})

onUnmounted(() => {
  if (typeTimer) clearTimeout(typeTimer)
  if (clockTimer) clearInterval(clockTimer)
})
</script>

<template>
  <section
    id="overview"
    class="relative flex h-full flex-col justify-between pt-6 pb-8 lg:pt-20 lg:pb-6"
  >
    <div class="mx-auto grid w-full max-w-[1340px] flex-1 items-center gap-8 px-4 sm:px-7 lg:grid-cols-12 lg:gap-10">
      <!-- Left Column: Hero Pill, Bodoni Typewriter Statement, Dotted-Arrow CTAs & Bottom Metadata -->
      <div class="min-w-0 lg:col-span-6">
        <!-- thelonelypixel-inspired rounded pill badge with pixel dot (wraps cleanly on small mobile without clipping) -->
        <motion.div
          :initial="{ opacity: 0, y: 12 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.45 }"
          class="inline-flex max-w-full items-center gap-2 rounded-2xl px-3.5 py-1.5 font-mono-tech text-[10px] font-medium leading-snug sm:rounded-full sm:text-[11px]"
          style="border: 1px solid var(--border); background-color: var(--bg-subtle); color: var(--fg)"
        >
          <span class="h-1.5 w-1.5 shrink-0" style="background-color: #FF8364" />
          <span>{{ nadiaProfile.tagline[locale] }}</span>
        </motion.div>

        <!-- Display Statement with Live Typewriter -->
        <motion.div
          :initial="{ opacity: 0, y: 16 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.6, delay: 0.08 }"
          class="mt-5"
        >
          <h1
            class="font-didone text-[2.35rem] font-normal leading-[1.02] tracking-[-0.03em] sm:text-[3.5rem] lg:text-[3.85rem]"
            style="color: var(--fg)"
          >
            <span class="italic">{{ locale === 'en' ? 'Hi, I’m Nadia,' : 'Halo, saya Nadia,' }}</span>
            <span class="mt-1 block min-h-[1.15em]">
              <span class="font-editorial text-[0.76em] font-normal" style="color: var(--fg-muted)">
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

        <motion.p
          :key="`hero-bio-${locale}`"
          :initial="{ opacity: 0, y: 12 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.5, delay: 0.16 }"
          class="font-editorial mt-5 max-w-xl text-base leading-[1.6] sm:text-[1.16rem]"
          style="color: var(--fg-muted)"
        >
          {{ nadiaProfile.introBio[locale] }}
        </motion.p>

        <!-- Dual Signature Dotted-Arrow Actions (above mobile fold & clear of bottom Dock) -->
        <motion.div
          :initial="{ opacity: 0, y: 12 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.5, delay: 0.24 }"
          class="mt-6 flex flex-wrap items-center gap-4 sm:gap-6"
        >
          <button
            type="button"
            class="group inline-flex h-11 cursor-pointer items-center gap-3 rounded-md px-5 font-mono-tech text-xs font-semibold uppercase tracking-wider text-white transition-opacity hover:opacity-95"
            style="background: linear-gradient(135deg, #e85a4f, #2563eb)"
            @click="scrollToChapter('projects')"
          >
            <span>{{ copy.heroExplore }}</span>
            <PixelArrow color="#ffffff" />
          </button>

          <button
            type="button"
            class="group inline-flex h-11 cursor-pointer items-center gap-3 px-2 font-mono-tech text-xs font-semibold uppercase tracking-wider transition-opacity hover:opacity-85"
            style="color: var(--fg)"
            @click="scrollToChapter('contact')"
          >
            <span class="underline decoration-dotted underline-offset-4">{{ copy.heroContact }}</span>
            <PixelArrow :color="currentRoleColor" />
          </button>
        </motion.div>

        <!-- Mobile Studio Portrait Card + Horizontal .work-strip (placed cleanly below CTAs) -->
        <div class="mt-6 space-y-4 lg:hidden">
          <div
            class="flex items-center gap-4 rounded-xl p-3"
            style="background-color: var(--bg-card); border: 1px solid var(--border)"
          >
            <div
              class="h-20 w-20 shrink-0 overflow-hidden rounded-lg"
              style="background: radial-gradient(circle at 30% 20%, #fff4e8 0%, #e7f3fa 58%, #e6f7ef 100%)"
            >
              <img
                :src="nadiaProfile.portraitUrl"
                :alt="nadiaProfile.fullName"
                class="h-full w-full origin-[56%_32%] scale-[1.85] object-contain"
              />
            </div>
            <div class="min-w-0 flex-1">
              <div class="font-editorial text-lg font-medium" style="color: var(--fg)">
                {{ nadiaProfile.fullName }}
              </div>
              <div class="mt-0.5 flex flex-wrap gap-x-3 gap-y-1 font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                <span class="inline-flex items-center gap-1"><GraduationCap class="h-3 w-3" style="color: #60A5FA" />BINUS CS</span>
                <span class="inline-flex items-center gap-1"><MapPin class="h-3 w-3" style="color: #FF8364" />Semarang</span>
              </div>
            </div>
          </div>

          <!-- Horizontal .work-strip on Mobile -->
          <div class="flex gap-3 overflow-x-auto pb-1">
            <button
              v-for="p in projectsData"
              :key="`mob-strip-${p.id}`"
              type="button"
              class="flex w-60 shrink-0 cursor-pointer items-center gap-3 rounded-lg p-2.5 text-left"
              style="background-color: var(--bg-card); border: 1px solid var(--border)"
              @click="expandedProjectId = p.id"
            >
              <span
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded font-mono-tech text-xs font-bold text-white"
                :style="{ backgroundColor: p.accentHex }"
              >
                {{ p.number }}
              </span>
              <span class="min-w-0">
                <span class="block truncate font-editorial text-base font-medium" style="color: var(--fg)">{{ p.title }}</span>
                <span class="block truncate font-mono-tech text-[10px]" style="color: var(--fg-muted)">{{ p.metrics[0]?.value }}</span>
              </span>
            </button>
          </div>
        </div>

        <!-- Bottom-left Micro Status with Rotating Minimalist Globe (thelonelypixel .hs-earth homage) -->
        <div class="mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-4" style="border-color: var(--border)">
          <div class="flex items-center gap-2.5 font-mono-tech text-[11px]" style="color: var(--fg-muted)">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" class="animate-spin-slow shrink-0" style="color: #2DD4BF" aria-hidden="true">
              <circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2" />
              <ellipse cx="8" cy="8" rx="3" ry="6.5" stroke="currentColor" stroke-width="1" />
              <line x1="1.5" y1="8" x2="14.5" y2="8" stroke="currentColor" stroke-width="1" />
            </svg>
            <span>{{ nadiaProfile.university }} · {{ wibClock }}</span>
          </div>
          <span class="inline-flex items-center gap-1.5 font-mono-tech text-[11px]" style="color: var(--emerald)">
            <CheckSquare class="h-3.5 w-3.5" />
            <span>{{ locale === 'en' ? 'Open to Roles' : 'Terbuka Kolaborasi' }}</span>
          </span>
        </div>
      </div>

      <!-- Right Column (Desktop >= 1024px): Scroll-Driven Curved Dotted Orbital Wheel -->
      <div class="relative hidden h-[490px] items-center justify-end lg:col-span-6 lg:flex">
        <!-- Curved Dotted Orbital Arc SVG Behind Cards -->
        <svg
          aria-hidden="true"
          viewBox="0 0 460 500"
          fill="none"
          class="pointer-events-none absolute right-0 top-0 h-full w-[460px]"
        >
          <circle
            cx="400"
            cy="250"
            r="265"
            stroke="currentColor"
            stroke-width="1.2"
            stroke-dasharray="2 6"
            style="color: var(--fg-faint)"
          />
        </svg>

        <!-- Manual Step Controls on Orbital Wheel -->
        <div class="absolute right-0 top-1/2 z-50 flex -translate-y-1/2 flex-col gap-1.5">
          <button
            type="button"
            aria-label="Previous orbital card"
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-85"
            style="background-color: var(--bg-card); border: 1px solid var(--border); color: var(--fg)"
            @click="stepOrbital(-1)"
          >
            <ChevronUp class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="Next orbital card"
            class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-85"
            style="background-color: var(--bg-card); border: 1px solid var(--border); color: var(--fg)"
            @click="stepOrbital(1)"
          >
            <ChevronDown class="h-3.5 w-3.5" />
          </button>
        </div>

        <!-- Orbital Cards Synced Frame-by-Frame to Scroll Progress -->
        <div class="relative mr-10 flex h-[280px] w-[350px] items-center justify-center">
          <div
            v-for="(item, idx) in orbitalItems"
            :key="item.id"
            role="button"
            tabindex="0"
            class="group absolute inset-x-0 cursor-pointer transition-all duration-150 ease-out"
            :style="itemOrbitalStyle(idx)"
            @click="handleOrbitalClick(item, idx)"
            @keydown.enter="handleOrbitalClick(item, idx)"
          >
            <!-- Opaque Card Container + Caption (prevents text bleed-through over background cards) -->
            <div
              class="overflow-hidden rounded-xl p-3 shadow-xl"
              style="background-color: var(--bg-card); border: 1px solid var(--border)"
            >
              <div
                v-if="item.isPortrait"
                class="relative h-[185px] w-full overflow-hidden rounded-lg"
                style="background: radial-gradient(circle at 25% 20%, #fff4e8 0%, #e7f3fa 55%, #e6f7ef 100%)"
              >
                <img
                  :src="nadiaProfile.portraitUrl"
                  :alt="nadiaProfile.fullName"
                  class="pointer-events-none h-full w-full origin-[56%_32%] scale-[1.82] object-contain select-none"
                />
                <span
                  class="absolute left-3 top-3 rounded px-2 py-0.5 font-mono-tech text-[9.5px] font-semibold text-white"
                  style="background-color: #2563EB"
                >
                  {{ copy.heroFloatA }}
                </span>
                <span
                  class="absolute bottom-3 right-3 rounded px-2 py-0.5 font-mono-tech text-[9.5px] font-semibold text-white"
                  style="background-color: #059669"
                >
                  {{ copy.heroFloatB }}
                </span>
              </div>

              <div
                v-else
                class="flex h-[170px] w-full flex-col justify-between rounded-lg p-3.5"
                :style="{
                  background: `linear-gradient(135deg, ${item.accentHex}24, transparent 78%)`,
                }"
              >
                <div class="flex items-center justify-between gap-2">
                  <span
                    class="rounded px-2 py-0.5 font-mono-tech text-[10px] font-bold text-white"
                    :style="{ backgroundColor: item.accentHex }"
                  >
                    {{ item.number }} · {{ item.project?.metrics[0]?.value }}
                  </span>
                  <PixelArrow :color="item.accentHex" />
                </div>

                <div class="space-y-2">
                  <div class="flex flex-wrap gap-1.5">
                    <span
                      v-for="t in item.project?.stack.slice(0, 3)"
                      :key="t"
                      class="rounded px-2 py-0.5 font-mono-tech text-[9.5px]"
                      style="background-color: var(--bg-subtle); color: var(--fg); border: 1px solid var(--border)"
                    >
                      {{ t }}
                    </span>
                  </div>
                  <div class="line-clamp-2 text-xs leading-relaxed" style="color: var(--fg-muted)">
                    {{ item.project?.overview[locale] }}
                  </div>
                </div>
              </div>

              <!-- Caption Enclosed Inside Opaque Card Plate -->
              <div class="mt-2.5 border-t pt-2" style="border-color: var(--border)">
                <div class="truncate font-editorial text-lg font-medium leading-tight" style="color: var(--fg)">
                  {{ item.title }}
                </div>
                <div class="mt-0.5 truncate font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">
                  {{ item.subtitle }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
