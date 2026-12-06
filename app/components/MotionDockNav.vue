<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence, useMotionValue, useScroll, useSpring } from 'motion-v'
import {
  Home,
  FolderKanban,
  SlidersHorizontal,
  Kanban,
  Mail,
  Sun,
  Moon,
  ArrowUpRight,
} from 'lucide-vue-next'
import { nadiaProfile, uiCopy } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale, theme, headerTone, activeSection, toggleTheme, setLocale } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const { scrollYProgress } = useScroll()
const progressScale = useSpring(scrollYProgress, { stiffness: 220, damping: 30 })

const mouseX = useMotionValue(Infinity)

const dockIcons = [
  { id: 'overview', icon: Home, colorHex: '#FF775C' },
  { id: 'projects', icon: FolderKanban, colorHex: '#2563EB' },
  { id: 'skills', icon: SlidersHorizontal, colorHex: '#0891B2' },
  { id: 'workflow', icon: Kanban, colorHex: '#059669' },
  { id: 'contact', icon: Mail, colorHex: '#E11D48' },
]

const headerLinks = [
  { id: 'projects', dotColor: '#2563EB' },
  { id: 'skills', dotColor: '#0891B2' },
  { id: 'workflow', dotColor: '#059669' },
  { id: 'contact', dotColor: '#E11D48' },
]

const handleDockMove = (e: MouseEvent) => {
  if (import.meta.client && !window.matchMedia('(pointer: fine)').matches) return
  mouseX.set(e.clientX)
}

const handleDockLeave = () => {
  mouseX.set(Infinity)
}

const handleScroll = () => {
  const paperEl = document.getElementById('paper-sheet')
  const paperTop = paperEl ? paperEl.getBoundingClientRect().top : window.innerHeight

  // Header adapts tone smoothly as the sunlit #paper-sheet curtain reaches the top rail
  if (paperEl) {
    headerTone.value = theme.value === 'daylight' ? 'paper' : paperTop <= 36 ? 'paper' : 'curtain'
  }

  // Hero stays Overview active until #paper-sheet rises well into viewport
  if (window.scrollY < 120 || paperTop > window.innerHeight * 0.48) {
    activeSection.value = 'overview'
    return
  }

  const sectionIds = ['projects', 'skills', 'workflow', 'contact']
  const threshold = window.innerHeight * 0.38
  let current = 'projects'
  for (const id of sectionIds) {
    const el = document.getElementById(id)
    if (el && el.getBoundingClientRect().top <= threshold) {
      current = id
    }
  }
  activeSection.value = current
}

const scrollTo = (id: string) => {
  mouseX.set(Infinity)
  activeSection.value = id
  if (id === 'overview') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  const el = document.getElementById(id)
  if (el) {
    const targetY = el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: Math.max(0, targetY), behavior: 'smooth' })
  }
}

const labelFor = (id: string) => {
  return copy.value.navItems.find((n) => n.id === id)?.label ?? id
}

const headerSurfaceClass = computed(() => {
  if (theme.value === 'daylight') return 'surface-paper'
  return headerTone.value === 'paper' ? 'surface-paper' : 'surface-curtain'
})

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', handleScroll)
})
</script>

<template>
  <div class="relative z-40">
    <!-- Multi-Hue Scroll Progress Hairline -->
    <div class="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px]">
      <motion.div
        class="h-full origin-left"
        :style="{
          scaleX: progressScale,
          background: 'linear-gradient(90deg, #FF775C, #2563EB, #059669, #D97706)',
        }"
      />
    </div>

    <!-- Adaptive Navigation Bar: static top utility on Mobile, sticky fixed Header on Desktop -->
    <header
      :class="headerSurfaceClass"
      class="relative inset-x-0 top-0 z-40 transition-colors duration-300 lg:fixed"
      style="background-color: var(--bg-glass); border-bottom: 1px solid var(--border); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px)"
    >
      <div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
        <!-- NS Monogram + Live Availability Indicator -->
        <a
          href="#overview"
          class="group flex min-w-0 items-center gap-2.5"
          @click.prevent="scrollTo('overview')"
        >
          <span class="font-didone inline-flex items-baseline text-[24px] leading-none tracking-tight select-none">
            <span style="color: var(--fg)">N</span>
            <span
              class="italic transition-transform duration-300 group-hover:translate-x-[2px]"
              style="color: var(--acc); margin-left: -0.14em"
            >
              S
            </span>
          </span>
          <span class="editorial-label hidden truncate sm:inline-block" style="color: var(--fg)">
            {{ nadiaProfile.displayName }}
          </span>
          <span
            class="hidden items-center gap-1 rounded-full px-2 py-0.5 font-mono-tech text-[9.5px] font-semibold md:inline-flex"
            style="background-color: rgba(16, 185, 129, 0.14); color: var(--emerald)"
          >
            <span class="h-1.5 w-1.5 rounded-full" style="background-color: var(--emerald)" />
            <span>Open to Roles</span>
          </span>
        </a>

        <!-- Desktop Roman Numeral Navigation Links -->
        <nav aria-label="Editorial Navigation" class="hidden items-center gap-5 lg:flex">
          <button
            v-for="link in headerLinks"
            :key="link.id"
            type="button"
            class="editorial-label relative flex cursor-pointer items-center gap-1.5 py-1 transition-colors"
            :style="{ color: activeSection === link.id ? 'var(--fg)' : 'var(--fg-muted)' }"
            @click="scrollTo(link.id)"
          >
            <motion.span
              v-if="activeSection === link.id"
              layout-id="nadia-header-dot"
              :transition="{ type: 'spring', stiffness: 420, damping: 32 }"
              class="h-1.5 w-1.5 rounded-full"
              :style="{ backgroundColor: link.dotColor }"
            />
            <span>{{ labelFor(link.id) }}</span>
          </button>
        </nav>

        <!-- Locale + Ground Theme Toggle + HRD CTA (Uniform 32px h-8 Height) -->
        <div class="flex shrink-0 items-center gap-2">
          <!-- EN / ID Toggle -->
          <div
            class="inline-flex h-8 items-center rounded-md p-0.5 font-mono-tech text-[10.5px] font-semibold"
            style="border: 1px solid var(--border); background-color: var(--bg-subtle)"
          >
            <button
              v-for="lang in (['en', 'id'] as const)"
              :key="lang"
              type="button"
              class="relative inline-flex h-full cursor-pointer items-center justify-center rounded px-2.5 uppercase leading-none transition-colors"
              :style="{ color: locale === lang ? 'var(--acc-contrast)' : 'var(--fg-muted)' }"
              @click="setLocale(lang)"
            >
              <motion.span
                v-if="locale === lang"
                layout-id="nadia-locale-pill"
                :transition="{ type: 'spring', stiffness: 420, damping: 32 }"
                class="absolute inset-0 z-0 rounded"
                style="background-color: var(--acc)"
              />
              <span class="relative z-10">{{ lang }}</span>
            </button>
          </div>

          <!-- Midnight Hero vs Full Bright Paper Switch -->
          <motion.button
            type="button"
            :aria-label="theme === 'vibrant' ? 'Switch to Bright Daylight Hero' : 'Switch to Midnight Petrol Hero'"
            :while-hover="{ scale: 1.05 }"
            :while-press="{ scale: 0.92 }"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md transition-colors"
            style="border: 1px solid var(--border); background-color: var(--bg-subtle); color: var(--fg)"
            @click="toggleTheme"
          >
            <AnimatePresence mode="wait">
              <motion.span
                :key="theme"
                :initial="{ rotate: -45, opacity: 0, scale: 0.75 }"
                :animate="{ rotate: 0, opacity: 1, scale: 1 }"
                :exit="{ rotate: 45, opacity: 0, scale: 0.75 }"
                :transition="{ duration: 0.16 }"
                class="flex items-center justify-center"
              >
                <Sun v-if="theme === 'vibrant'" class="h-3.5 w-3.5" style="color: var(--acc)" />
                <Moon v-else class="h-3.5 w-3.5" style="color: var(--acc)" />
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <!-- Colorful CTA Pill -->
          <button
            type="button"
            class="hidden h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3.5 font-mono-tech text-[10.5px] font-semibold leading-none uppercase tracking-wider text-white transition-opacity hover:opacity-90 sm:inline-flex"
            style="background: linear-gradient(135deg, #e85a4f, #2563eb)"
            @click="scrollTo('contact')"
          >
            <span>{{ copy.topCta }}</span>
            <ArrowUpRight class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>

    <!-- Floating Bottom Navbar (Mobile & Tablet only; hidden on Desktop where sticky header serves nav) -->
    <div class="surface-paper pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:px-4 lg:hidden">
      <nav
        aria-label="Dock navigation"
        class="glass-panel pointer-events-auto flex max-w-full items-end gap-2 rounded-full px-3.5 pt-2 pb-1.5 shadow-[0_14px_38px_rgba(19,34,46,0.16)] sm:gap-3 sm:px-4"
        style="background-color: rgba(255, 255, 255, 0.9); border-color: rgba(19, 34, 46, 0.14)"
        @mousemove="handleDockMove"
        @mouseleave="handleDockLeave"
      >
        <DockIconItem
          v-for="item in dockIcons"
          :key="item.id"
          :mouse-x="mouseX"
          :label="labelFor(item.id)"
          :active="activeSection === item.id"
          :accent-hex="item.colorHex"
          @select="scrollTo(item.id)"
        >
          <component :is="item.icon" class="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
        </DockIconItem>
      </nav>
    </div>
  </div>
</template>
