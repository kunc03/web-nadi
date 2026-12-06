<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence, useMotionValue, useScroll, useSpring } from 'motion-v'
import {
  Home,
  SlidersHorizontal,
  Kanban,
  FolderKanban,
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
  { id: 'overview', icon: Home },
  { id: 'skills', icon: SlidersHorizontal },
  { id: 'workflow', icon: Kanban },
  { id: 'projects', icon: FolderKanban },
  { id: 'contact', icon: Mail },
]

const headerLinks = ['skills', 'workflow', 'projects', 'contact']

const handleDockMove = (e: MouseEvent) => {
  if (import.meta.client && !window.matchMedia('(pointer: fine)').matches) return
  mouseX.set(e.clientX)
}

const handleDockLeave = () => {
  mouseX.set(Infinity)
}

const handleScroll = () => {
  const ids = dockIcons.map((d) => d.id)
  const scrollPos = window.scrollY + window.innerHeight * 0.35
  for (let i = ids.length - 1; i >= 0; i--) {
    const id = ids[i]
    if (!id) continue
    const el = document.getElementById(id)
    if (el && el.offsetTop <= scrollPos) {
      activeSection.value = id
      break
    }
  }

  // Flip header ground smoothly when Warm Ivory lower half reaches header midpoint
  const ivoryEl = document.getElementById('ivory-ground')
  if (ivoryEl) {
    const top = ivoryEl.getBoundingClientRect().top
    headerTone.value = theme.value === 'espresso' ? 'dark' : top <= 32 ? 'light' : 'dark'
  }
}

const scrollTo = (id: string) => {
  mouseX.set(Infinity)
  activeSection.value = id
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const labelFor = (id: string) => {
  return copy.value.navItems.find((n) => n.id === id)?.label ?? id
}

const headerGroundClass = computed(() => {
  if (theme.value === 'espresso') return 'ground-dark'
  return headerTone.value === 'light' ? 'ground-light' : 'ground-dark'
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
    <!-- Scroll Progress Hairline -->
    <div class="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px]">
      <motion.div
        class="h-full origin-left"
        :style="{ scaleX: progressScale, background: 'linear-gradient(90deg, #c5a06a, #8e6946)' }"
      />
    </div>

    <!-- Adaptive Editorial Sticky Top Bar (mirrors nadia-p dual-ground tone shift) -->
    <header
      :class="headerGroundClass"
      class="fixed inset-x-0 top-0 z-40 transition-colors duration-500"
      style="background-color: var(--bg-glass); border-bottom: 1px solid var(--border); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px)"
    >
      <div class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
        <!-- NS Bodoni Monogram -->
        <a
          href="#overview"
          class="group flex min-w-0 items-center gap-3"
          @click.prevent="scrollTo('overview')"
        >
          <span class="font-didone inline-flex items-baseline text-[25px] leading-none tracking-tight select-none">
            <span style="color: var(--fg)">N</span>
            <span
              class="italic transition-transform duration-300 group-hover:translate-x-[2px]"
              style="color: var(--acc); margin-left: -0.14em"
            >
              S
            </span>
          </span>
          <span class="editorial-label hidden truncate sm:inline-block" style="color: var(--fg-muted)">
            {{ nadiaProfile.displayName }}
          </span>
        </a>

        <!-- Desktop Minimalist Editorial Anchor Links with Animated Dot -->
        <nav aria-label="Editorial Navigation" class="hidden items-center gap-6 lg:flex">
          <button
            v-for="id in headerLinks"
            :key="id"
            type="button"
            class="editorial-label relative flex cursor-pointer items-center gap-1.5 py-1 transition-colors"
            :style="{ color: activeSection === id ? 'var(--fg)' : 'var(--fg-muted)' }"
            @click="scrollTo(id)"
          >
            <motion.span
              v-if="activeSection === id"
              layout-id="nadia-header-dot"
              :transition="{ type: 'spring', stiffness: 420, damping: 32 }"
              class="h-1 w-1 rounded-full"
              style="background-color: var(--acc)"
            />
            <span>{{ labelFor(id) }}</span>
          </button>
        </nav>

        <!-- Locale + Ground Mode + Editorial CTA -->
        <div class="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <!-- EN / ID Minimal Selector -->
          <div
            class="flex items-center p-0.5 text-[11px] font-semibold tracking-wider"
            style="border: 1px solid var(--border); background-color: var(--bg-subtle)"
          >
            <button
              v-for="lang in (['en', 'id'] as const)"
              :key="lang"
              type="button"
              class="relative cursor-pointer px-2 py-0.5 uppercase transition-colors"
              :style="{ color: locale === lang ? 'var(--acc-contrast)' : 'var(--fg-muted)' }"
              @click="setLocale(lang)"
            >
              <motion.span
                v-if="locale === lang"
                layout-id="nadia-locale-pill"
                :transition="{ type: 'spring', stiffness: 420, damping: 32 }"
                class="absolute inset-0 z-0"
                style="background-color: var(--acc)"
              />
              <span class="relative z-10">{{ lang }}</span>
            </button>
          </div>

          <!-- Dual-Ground / Espresso Mode Switch -->
          <motion.button
            type="button"
            :aria-label="theme === 'dual' ? 'Switch to Full Espresso Night Mode' : 'Switch to Dual Espresso & Ivory Mode'"
            :while-hover="{ scale: 1.05 }"
            :while-press="{ scale: 0.92 }"
            class="flex h-8 w-8 cursor-pointer items-center justify-center transition-colors"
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
                <Moon v-if="theme === 'dual'" class="h-3.5 w-3.5" style="color: var(--acc)" />
                <Sun v-else class="h-3.5 w-3.5" style="color: var(--acc)" />
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <!-- Subtle Hairline CTA -->
          <button
            type="button"
            class="editorial-label hidden cursor-pointer items-center gap-1 px-3 py-1.5 transition-colors hover:opacity-85 sm:inline-flex"
            style="border: 1px solid var(--border-strong); color: var(--acc)"
            @click="scrollTo('contact')"
          >
            <span>{{ copy.topCta }}</span>
            <ArrowUpRight class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>

    <!-- Bottom Floating macOS-Style Magnification Dock (Motion Demo #1 · Harmonized Espresso Pill) -->
    <div class="ground-dark pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:px-4">
      <nav
        aria-label="Dock navigation"
        class="glass-panel pointer-events-auto flex max-w-full items-end gap-2 rounded-full px-3.5 pt-2 pb-1.5 shadow-[0_18px_46px_rgba(24,14,10,0.42)] sm:gap-3 sm:px-4"
        style="border-color: rgba(197, 160, 106, 0.36)"
        @mousemove="handleDockMove"
        @mouseleave="handleDockLeave"
      >
        <DockIconItem
          v-for="item in dockIcons"
          :key="item.id"
          :mouse-x="mouseX"
          :label="labelFor(item.id)"
          :active="activeSection === item.id"
          @select="scrollTo(item.id)"
        >
          <component :is="item.icon" class="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
        </DockIconItem>
      </nav>
    </div>
  </div>
</template>
