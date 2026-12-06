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

const { locale, theme, activeSection, toggleTheme, setLocale } = usePortfolioState()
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

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <div>
    <!-- Scroll Progress Hairline -->
    <div class="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px]">
      <motion.div
        class="h-full origin-left bg-gradient-to-r from-violet-500 via-indigo-400 to-emerald-400"
        :style="{ scaleX: progressScale }"
      />
    </div>

    <!-- Clean Minimalist Top Identity Bar -->
    <header class="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6">
      <div
        class="glass-panel mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-2xl px-3 py-2 shadow-sm sm:px-4 sm:py-2.5"
      >
        <a
          href="#overview"
          class="flex min-w-0 items-center gap-2 sm:gap-2.5"
          @click.prevent="scrollTo('overview')"
        >
          <span
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold text-white shadow-sm"
            style="background: linear-gradient(135deg, var(--iris), #4f46e5)"
          >
            NS
          </span>
          <div class="min-w-0 leading-tight">
            <div class="truncate font-display text-sm font-bold" style="color: var(--fg)">
              {{ nadiaProfile.displayName }}
            </div>
            <div class="hidden truncate font-mono-tech text-[10px] sm:block" style="color: var(--fg-muted)">
              {{ nadiaProfile.university }}
            </div>
          </div>
        </a>

        <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <!-- EN / ID Toggle -->
          <div
            class="flex items-center rounded-full p-0.5 text-[11px] font-semibold"
            style="border: 1px solid var(--border); background-color: var(--bg-subtle)"
          >
            <button
              v-for="lang in (['en', 'id'] as const)"
              :key="lang"
              type="button"
              class="relative cursor-pointer rounded-full px-2.5 py-1 uppercase transition-colors"
              :style="{ color: locale === lang ? '#ffffff' : 'var(--fg-muted)' }"
              @click="setLocale(lang)"
            >
              <motion.span
                v-if="locale === lang"
                layout-id="nadia-locale-pill"
                :transition="{ type: 'spring', stiffness: 420, damping: 30 }"
                class="absolute inset-0 z-0 rounded-full"
                style="background-color: var(--iris)"
              />
              <span class="relative z-10">{{ lang }}</span>
            </button>
          </div>

          <!-- Light / Dark Theme Toggle -->
          <motion.button
            type="button"
            aria-label="Toggle color theme"
            :while-hover="{ scale: 1.06 }"
            :while-press="{ scale: 0.92 }"
            class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full"
            style="border: 1px solid var(--border); background-color: var(--bg-subtle); color: var(--fg)"
            @click="toggleTheme"
          >
            <AnimatePresence mode="wait">
              <motion.span
                :key="theme"
                :initial="{ rotate: -60, opacity: 0, scale: 0.7 }"
                :animate="{ rotate: 0, opacity: 1, scale: 1 }"
                :exit="{ rotate: 60, opacity: 0, scale: 0.7 }"
                :transition="{ duration: 0.18 }"
                class="flex items-center justify-center"
              >
                <Sun v-if="theme === 'dark'" class="h-3.5 w-3.5" />
                <Moon v-else class="h-3.5 w-3.5" />
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <button
            type="button"
            class="hidden cursor-pointer items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 sm:inline-flex"
            style="background-color: var(--iris)"
            @click="scrollTo('contact')"
          >
            <span>{{ copy.topCta }}</span>
            <ArrowUpRight class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>

    <!-- Bottom Floating macOS-Style Magnification Dock (Motion Demo #1) -->
    <div class="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 sm:px-4">
      <nav
        aria-label="Dock navigation"
        class="glass-panel pointer-events-auto flex max-w-full items-end gap-2 rounded-3xl px-3 pt-2.5 pb-1.5 shadow-[0_18px_50px_rgba(11,10,18,0.45)] sm:gap-3.5 sm:px-4"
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
