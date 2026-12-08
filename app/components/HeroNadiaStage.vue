<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { motion } from 'motion-v'
import { ArrowDown, ArrowRight, CheckSquare, Download, MapPin } from 'lucide-vue-next'
import { usePortfolioState } from '~/composables/usePortfolioState'

const {
  content,
  locale,
  theme,
  motionEnabled,
  cvHref,
  cvDownloadName,
  cvIsDirect,
  scrollToSection,
} = usePortfolioState()
const profile = computed(() => content.value.profile)
const copy = computed(() => content.value.uiCopy[locale.value])

const rolePaletteDaylight = ['#2563EB', '#0891B2', '#E85A4F', '#059669']
const rolePaletteObsidian = ['#60A5FA', '#2DD4BF', '#FF8364', '#34D399']

const hoveredPortrait = ref(false)

// Character-by-Character Kinetic Typewriter
const roleIdx = ref(0)
const typedText = ref(profile.value.rotatingRoles.en[0] ?? 'Project Manager')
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
    const rawRoles = profile.value.rotatingRoles[locale.value]
    const roles = rawRoles.length > 0 ? rawRoles : ['Project Manager']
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

watch(
  () => profile.value.rotatingRoles[locale.value],
  (roles) => {
    if (!motionEnabled.value && roles.length > 0) {
      typedText.value = roles[0] ?? ''
    }
  },
)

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

    <!-- Hero Central Architectural Statement (Profile Picture Placed Right of Name in Intro; Zero Projects) -->
    <div class="container-gallery relative z-10 my-auto flex flex-col">
      <div class="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <!-- Left Column (8 cols): Eyebrow, Name (+ Mobile Portrait Right of Name), Typewriter Role, Bio & CTAs -->
        <div class="min-w-0 lg:col-span-8">
          <!-- Availability Eyebrow -->
          <motion.div
            :initial="{ opacity: 0, y: 12 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.45 }"
            class="inline-flex max-w-full items-center gap-2 rounded-2xl px-3.5 py-1.5 font-mono-tech text-[10px] font-medium uppercase leading-snug tracking-wider sm:rounded-full sm:text-[11px]"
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
            <span>{{ profile.tagline[locale] }}</span>
          </motion.div>

          <!-- Staggered Giant Editorial Typography + Live Typewriter Role + Mobile Portrait Right of Name -->
          <motion.div
            :initial="{ opacity: 0, y: 18 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.6, delay: 0.08 }"
            class="mt-5 sm:mt-7"
          >
            <h1 class="leading-[0.9] tracking-[-0.03em]">
              <!-- Top Headline Row: Name + Compact Mobile Portrait Card at Right -->
              <span class="flex items-center justify-between gap-3.5 lg:block">
                <span
                  class="text-[2.1rem] font-normal uppercase sm:text-[3.75rem] lg:text-[4.85rem]"
                  style="color: var(--fg)"
                >
                  {{ profile.displayName }}
                </span>

                <!-- Mobile / Tablet Profile Picture Positioned Right of Name (drag-locked) -->
                <span
                  class="card-surface inline-block h-[92px] w-[76px] shrink-0 select-none overflow-hidden rounded-xl p-1 shadow-sm sm:h-[112px] sm:w-[92px] lg:hidden"
                  @dragstart.prevent
                >
                  <span
                    class="relative block h-full w-full overflow-hidden rounded-lg select-none"
                    style="background: radial-gradient(circle at 30% 20%, #f5efe6 0%, #e5eef5 58%, #e4f3eb 100%)"
                  >
                    <img
                      :src="profile.portraitUrl"
                      :alt="profile.fullName"
                      draggable="false"
                      class="pointer-events-none h-full w-full origin-[56%_32%] scale-[1.82] select-none object-contain"
                      style="-webkit-user-drag: none; user-select: none; -webkit-touch-callout: none"
                      @dragstart.prevent
                    />
                    <span
                      aria-hidden="true"
                      class="absolute inset-0 z-20 select-none"
                      @dragstart.prevent
                    />
                  </span>
                </span>
              </span>

              <span
                class="mt-2.5 block text-[2rem] font-normal sm:mt-3 sm:ml-[8%] sm:text-[3.4rem] lg:ml-[10%] lg:text-[4.35rem]"
              >
                <span class="font-didone text-[0.68em] font-normal italic" style="color: var(--fg-muted)">
                  {{ locale === 'en' ? 'as ' : 'sebagai ' }}
                </span>
                <span
                  class="font-didone font-medium italic transition-colors duration-300"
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

          <!-- Clean Executive Bio -->
          <motion.p
            :key="`hero-bio-${locale}`"
            :initial="{ opacity: 0, y: 14 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.5, delay: 0.16 }"
            class="mt-6 max-w-2xl text-base leading-[1.65] sm:text-[1.06rem]"
            style="color: var(--fg-muted)"
          >
            {{ profile.introBio[locale] }}
          </motion.p>

          <!-- Action Pills (Uniform h-11) -->
          <motion.div
            :initial="{ opacity: 0, y: 14 }"
            :animate="{ opacity: 1, y: 0 }"
            :transition="{ duration: 0.5, delay: 0.24 }"
            class="mt-6 flex flex-wrap items-center gap-3 sm:mt-7"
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

            <a
              v-if="cvHref"
              :href="cvHref"
              :download="cvIsDirect ? cvDownloadName : undefined"
              :target="cvIsDirect ? undefined : '_blank'"
              :rel="cvIsDirect ? undefined : 'noopener noreferrer'"
              class="pill-outline h-11 cursor-pointer px-5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
            >
              <Download class="h-3.5 w-3.5" />
              <span>{{ copy.heroDownloadCv }}</span>
            </a>
          </motion.div>
        </div>

        <!-- Right Column (Desktop >= 1024px, 4 cols): Profile Picture Positioned Right of Name -->
        <motion.div
          :initial="{ opacity: 0, y: 18, scale: 0.97 }"
          :animate="{ opacity: 1, y: 0, scale: 1 }"
          :transition="{ duration: 0.6, delay: 0.14 }"
          class="hidden lg:col-span-4 lg:flex lg:justify-end"
        >
          <div
            class="group w-full max-w-[310px] select-none"
            @mouseenter="hoveredPortrait = true"
            @mouseleave="hoveredPortrait = false"
            @dragstart.prevent
          >
            <div class="card-surface overflow-hidden rounded-2xl p-3 shadow-md transition-shadow duration-300 hover:shadow-xl">
              <div
                class="relative aspect-[4/5] w-full select-none overflow-hidden rounded-xl"
                style="background: radial-gradient(circle at 30% 20%, #f5efe6 0%, #e5eef5 58%, #e4f3eb 100%)"
              >
                <div
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-0 opacity-20"
                  style="background-image: radial-gradient(rgba(17,19,21,0.38) 1px, transparent 1px); background-size: 6px 6px"
                />
                <img
                  :src="profile.portraitUrl"
                  :alt="profile.fullName"
                  draggable="false"
                  class="pointer-events-none relative z-10 h-full w-full origin-[56%_34%] scale-[1.82] select-none object-contain transition-all duration-500"
                  :style="{
                    filter: hoveredPortrait ? 'grayscale(0%) contrast(1.02)' : 'grayscale(28%) contrast(1.04)',
                    WebkitUserDrag: 'none',
                    userSelect: 'none',
                    WebkitTouchCallout: 'none',
                  }"
                  @dragstart.prevent
                />
                <div
                  aria-hidden="true"
                  class="absolute inset-0 z-20 select-none"
                  @dragstart.prevent
                />
              </div>
              <div class="mt-2.5 flex items-center justify-between px-1 font-mono-tech text-[10px] uppercase tracking-wider" style="color: var(--fg-muted)">
                <span>{{ profile.displayName }}</span>
                <span style="color: var(--emerald)">BINUS CS</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>

    <!-- Bottom 3-Column Hero Anchor (vandanar.design foot composition) -->
    <div class="container-gallery relative z-10 mt-8 hairline-t pt-5">
      <div class="flex flex-wrap items-center justify-between gap-4 font-mono-tech text-[10.5px] uppercase tracking-[0.09em]">
        <div class="flex flex-wrap items-center gap-x-4 gap-y-1" style="color: var(--fg-muted)">
          <span class="font-semibold" style="color: var(--fg)">{{ profile.university }}</span>
          <span class="inline-flex items-center gap-1">
            <MapPin class="h-3 w-3" style="color: #E85A4F" />
            <span>{{ profile.location.split(',')[0] }} · {{ wibClock }}</span>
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
