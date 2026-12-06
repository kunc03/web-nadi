<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { motion } from 'motion-v'
import { ArrowDown, ArrowRight, CheckSquare, MapPin } from 'lucide-vue-next'
import { nadiaProfile, uiCopy } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const {
  locale,
  theme,
  motionEnabled,
  scrollToSection,
} = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const rolePaletteDaylight = ['#2563EB', '#0891B2', '#E85A4F', '#059669']
const rolePaletteObsidian = ['#60A5FA', '#2DD4BF', '#FF8364', '#34D399']

// Character-by-Character Kinetic Typewriter
const roleIdx = ref(0)
const typedText = ref(nadiaProfile.rotatingRoles.en[0] ?? 'Project Manager')
const wibClock = ref('Semarang · WIB')
let typeTimer: ReturnType<typeof setTimeout> | null = null
let clockTimer: ReturnType<typeof setInterval> | null = null
let isDeleting = false

const currentRoleColor = computed(() => {
  const palette = theme.value === 'daylight' ? rolePaletteDaylight : rolePaletteObsidian
  return palette[roleIdx.value % palette.length] ?? palette[0]
})

const scheduleTypewriter = (delayMs: number) => {
  if (typeTimer) clearTimeout(typeTimer)
  typeTimer = setTimeout(() => {
    const roles = nadiaProfile.rotatingRoles[locale.value]
    const fullWord = roles[roleIdx.value % roles.length] ?? 'Project Manager'

    if (!motionEnabled.value) {
      typedText.value = fullWord
      return
    }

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

const updateClock = () => {
  try {
    const formatted = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jakarta',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date())
    wibClock.value = `${formatted} WIB`
  } catch {
    wibClock.value = 'WIB'
  }
}

onMounted(() => {
  updateClock()
  clockTimer = setInterval(updateClock, 30000)

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (!prefersReduced && motionEnabled.value) {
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
    class="relative flex min-h-[calc(100svh-4rem)] w-full flex-col justify-between overflow-hidden pt-6 pb-20 sm:pb-16 lg:min-h-[100svh] lg:pt-28 lg:pb-12"
  >
    <!-- Interactive Ink Wash Background (vandanar.design fluid stage atmosphere) -->
    <InkCanvasStage variant="hero" />

    <!-- Hero Central Architectural Statement (ZERO projects in Intro) -->
    <div class="container-gallery relative z-10 my-auto flex flex-col">
      <!-- Availability Eyebrow -->
      <motion.div
        :initial="{ opacity: 0, y: 12 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ duration: 0.45 }"
        class="inline-flex max-w-full self-start items-center gap-2 rounded-2xl px-3.5 py-1.5 font-mono-tech text-[10px] font-medium uppercase leading-snug tracking-wider sm:rounded-full sm:text-[11px]"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
      >
        <span class="relative flex h-2 w-2 shrink-0">
          <span
            v-if="motionEnabled"
            class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75"
            style="background-color: var(--emerald)"
          />
          <span class="relative inline-flex h-2 w-2 rounded-full" style="background-color: var(--emerald)" />
        </span>
        <span>{{ nadiaProfile.tagline[locale] }}</span>
      </motion.div>

      <!-- Staggered Giant Editorial Typography + Live Typewriter Role (vandanar.design composition) -->
      <motion.div
        :initial="{ opacity: 0, y: 18 }"
        :animate="{ opacity: 1, y: 0 }"
        :transition="{ duration: 0.6, delay: 0.08 }"
        class="mt-6 sm:mt-8"
      >
        <h1 class="leading-[0.9] tracking-[-0.03em]">
          <span
            class="block text-[2.45rem] font-normal uppercase sm:text-[4.4rem] lg:text-[6rem]"
            style="color: var(--fg)"
          >
            {{ locale === 'en' ? 'Nadia Septiani' : 'Nadia Septiani' }}
          </span>

          <span
            class="mt-2 block text-[2.15rem] font-normal sm:mt-3 sm:ml-[10%] sm:text-[3.85rem] lg:ml-[18%] lg:text-[5.25rem]"
          >
            <span class="font-editorial text-[0.68em] italic" style="color: var(--fg-muted)">
              {{ locale === 'en' ? 'as ' : 'sebagai ' }}
            </span>
            <span
              class="font-didone italic transition-colors duration-300"
              :style="{ color: currentRoleColor }"
            >
              {{ typedText }}
            </span>
            <span
              aria-hidden="true"
              class="cursor-blink ml-1 inline-block font-light transition-colors duration-300"
              :style="{ color: currentRoleColor }"
            >
              _
            </span>
          </span>
        </h1>
      </motion.div>

      <!-- Clean Executive Summary + Action Pills -->
      <div class="mt-8 grid items-end gap-6 lg:mt-12 lg:grid-cols-12">
        <motion.p
          :key="`hero-bio-${locale}`"
          :initial="{ opacity: 0, y: 14 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.5, delay: 0.16 }"
          class="max-w-2xl text-base leading-[1.65] sm:text-lg lg:col-span-7"
          style="color: var(--fg-muted)"
        >
          {{ nadiaProfile.introBio[locale] }}
        </motion.p>

        <motion.div
          :initial="{ opacity: 0, y: 14 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.5, delay: 0.24 }"
          class="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end"
        >
          <button
            type="button"
            class="pill-solid h-11 cursor-pointer px-5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
            @click="scrollToSection('work')"
          >
            <span>{{ copy.heroExplore }}</span>
            <ArrowRight class="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            class="pill-outline h-11 cursor-pointer px-5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
            @click="scrollToSection('contact')"
          >
            <span>{{ copy.heroContact }}</span>
          </button>
        </motion.div>
      </div>
    </div>

    <!-- Bottom 3-Column Hero Anchor (vandanar.design foot composition) -->
    <div class="container-gallery relative z-10 mt-8 hairline-t pt-5">
      <div class="flex flex-wrap items-center justify-between gap-4 font-mono-tech text-[10.5px] uppercase tracking-[0.09em]">
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1" style="color: var(--fg-muted)">
          <span class="font-semibold" style="color: var(--fg)">{{ nadiaProfile.university }}</span>
          <span class="inline-flex items-center gap-1">
            <MapPin class="h-3 w-3" style="color: #E85A4F" />
            <span>Semarang · {{ wibClock }}</span>
          </span>
          <span class="inline-flex items-center gap-1" style="color: var(--emerald)">
            <CheckSquare class="h-3 w-3" />
            <span>{{ locale === 'en' ? 'Onsite & Remote Ready' : 'Siap Onsite & Remote' }}</span>
          </span>
        </div>

        <span class="hidden lg:inline-block" style="color: var(--fg-faint)">
          {{ copy.heroHint }}
        </span>

        <button
          type="button"
          class="inline-flex cursor-pointer items-center gap-1.5 font-semibold transition-opacity hover:opacity-70"
          style="color: var(--fg)"
          @click="scrollToSection('intro')"
        >
          <span>Scroll</span>
          <ArrowDown class="h-3.5 w-3.5 animate-bounce" />
        </button>
      </div>
    </div>
  </section>
</template>
