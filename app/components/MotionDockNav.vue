<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence, useMotionValue } from 'motion-v'
import {
  Home,
  FolderKanban,
  User,
  SlidersHorizontal,
  Mail,
  Sun,
  Moon,
  ArrowUpRight,
} from 'lucide-vue-next'
import { usePortfolioState, type StorySectionId } from '~/composables/usePortfolioState'

const {
  content,
  locale,
  theme,
  motionEnabled,
  activeSection,
  isScrolledPastHero,
  toggleTheme,
  toggleMotion,
  setLocale,
  scrollToSection,
} = usePortfolioState()
const profile = computed(() => content.value.profile)
const copy = computed(() => content.value.uiCopy[locale.value])

const mouseX = useMotionValue(Infinity)

const dockIcons: { id: StorySectionId; icon: unknown; colorHex: string }[] = [
  { id: 'overview', icon: Home, colorHex: '#2563EB' },
  { id: 'work', icon: FolderKanban, colorHex: '#0891B2' },
  { id: 'about', icon: User, colorHex: '#059669' },
  { id: 'playground', icon: SlidersHorizontal, colorHex: '#D97706' },
  { id: 'contact', icon: Mail, colorHex: '#E85A4F' },
]

const navSections: { id: StorySectionId; dotColor: string }[] = [
  { id: 'work', dotColor: '#2563EB' },
  { id: 'about', dotColor: '#0891B2' },
  { id: 'playground', dotColor: '#059669' },
  { id: 'contact', dotColor: '#E85A4F' },
]

const sectionOrder: StorySectionId[] = ['overview', 'intro', 'work', 'about', 'playground', 'contact']

const handleDockMove = (e: MouseEvent) => {
  if (import.meta.client && !window.matchMedia('(pointer: fine)').matches) return
  mouseX.set(e.clientX)
}

const handleDockLeave = () => {
  mouseX.set(Infinity)
}

const syncScrollState = () => {
  if (!import.meta.client) return

  isScrolledPastHero.value = window.scrollY > 140

  const scrollPos = window.scrollY + window.innerHeight * 0.34
  if (window.scrollY < 100) {
    activeSection.value = 'overview'
    return
  }

  let current: StorySectionId = 'overview'
  for (const id of sectionOrder) {
    const el = document.getElementById(id)
    if (el && el.getBoundingClientRect().top + window.scrollY <= scrollPos) {
      current = id
    }
  }
  activeSection.value = current
}

const goTo = (id: StorySectionId) => {
  mouseX.set(Infinity)
  scrollToSection(id)
}

const labelFor = (id: string) => {
  return copy.value.navItems.find((n) => n.id === id)?.label ?? id
}

onMounted(() => {
  syncScrollState()
  window.addEventListener('scroll', syncScrollState, { passive: true })
  window.addEventListener('resize', syncScrollState, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', syncScrollState)
  window.removeEventListener('resize', syncScrollState)
})
</script>

<template>
  <div class="relative z-[70]">
    <!-- Top Hero Navigation Bar (Visible at top of page; fades out on Desktop when scrolled so only the frosted pill shows; scrolls away on Mobile) -->
    <header
      :class="
        isScrolledPastHero
          ? 'lg:pointer-events-none lg:-translate-y-3 lg:opacity-0'
          : 'lg:pointer-events-auto lg:translate-y-0 lg:opacity-100'
      "
      class="relative inset-x-0 top-0 z-40 transition-all duration-300 lg:absolute"
    >
      <div class="container-gallery flex h-16 items-center justify-between gap-4 sm:h-20">
        <!-- Architectural Wordmark (vandanar.design stacked name motif) -->
        <a
          href="#overview"
          class="group flex min-w-0 items-center gap-3"
          @click.prevent="goTo('overview')"
        >
          <span
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-didone text-sm leading-none transition-transform duration-300 group-hover:scale-105"
            style="background-color: var(--fg); color: var(--bg)"
          >
            <span>N</span><span class="italic" style="color: #E85A4F">S</span>
          </span>
          <span class="flex min-w-0 flex-col leading-[1.06]">
            <span class="truncate text-xs font-semibold uppercase tracking-[0.14em]" style="color: var(--fg)">
              {{ profile.displayName }}
            </span>
            <span class="hidden truncate font-mono-tech text-[10px] sm:block" style="color: var(--fg-muted)">
              {{ profile.rotatingRoles[locale]?.slice(0, 2).join(' · ') || 'PM · System & Data Analyst' }}
            </span>
          </span>
        </a>

        <!-- Desktop Top Links -->
        <nav aria-label="Primary Navigation" class="hidden items-center gap-6 lg:flex">
          <button
            v-for="link in navSections"
            :key="link.id"
            type="button"
            class="editorial-label relative flex h-8 cursor-pointer items-center gap-1.5 transition-opacity hover:opacity-75"
            :style="{ color: activeSection === link.id ? 'var(--fg)' : 'var(--fg-muted)' }"
            @click="goTo(link.id)"
          >
            <span
              class="h-1.5 w-1.5 rounded-full transition-transform duration-200"
              :class="activeSection === link.id ? 'scale-100' : 'scale-0'"
              :style="{ backgroundColor: link.dotColor }"
            />
            <span>{{ labelFor(link.id) }}</span>
          </button>
        </nav>

        <!-- Uniform 32px Controls -->
        <div class="flex shrink-0 items-center gap-2">
          <!-- Motion Toggle Switch (vandanar.design .motion-sw motif) -->
          <button
            type="button"
            :aria-pressed="motionEnabled"
            :aria-label="motionEnabled ? 'Disable animations' : 'Enable animations'"
            class="hidden h-8 cursor-pointer items-center gap-2 rounded-full px-2.5 font-mono-tech text-[10px] font-medium uppercase tracking-wider transition-colors sm:inline-flex"
            style="border: 1px solid var(--border); background-color: var(--bg-subtle); color: var(--fg-muted)"
            @click="toggleMotion"
          >
            <span>Motion</span>
            <span
              class="relative inline-flex h-3.5 w-6 items-center rounded-full transition-colors"
              :style="{ backgroundColor: motionEnabled ? 'var(--acc)' : 'var(--border-strong)' }"
            >
              <span
                class="inline-block h-2.5 w-2.5 rounded-full bg-white transition-transform duration-200"
                :class="motionEnabled ? 'translate-x-3' : 'translate-x-0.5'"
              />
            </span>
          </button>

          <!-- EN / ID Segmented Switch (h-8) -->
          <div
            class="inline-flex h-8 items-center rounded-full p-0.5 font-mono-tech text-[10.5px] font-semibold"
            style="border: 1px solid var(--border); background-color: var(--bg-subtle)"
          >
            <button
              v-for="lang in (['en', 'id'] as const)"
              :key="lang"
              type="button"
              class="relative inline-flex h-full cursor-pointer items-center justify-center rounded-full px-2.5 uppercase leading-none transition-colors"
              :style="{ color: locale === lang ? 'var(--bg)' : 'var(--fg-muted)' }"
              @click="setLocale(lang)"
            >
              <motion.span
                v-if="locale === lang"
                layout-id="nadia-locale-pill"
                :transition="{ type: 'spring', stiffness: 420, damping: 32 }"
                class="absolute inset-0 z-0 rounded-full"
                style="background-color: var(--fg)"
              />
              <span class="relative z-10">{{ lang }}</span>
            </button>
          </div>

          <!-- Theme Switch (h-8) -->
          <button
            type="button"
            :aria-label="theme === 'daylight' ? 'Switch to Obsidian Dark mode' : 'Switch to Gallery Light mode'"
            class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-80"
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
                <Moon v-if="theme === 'daylight'" class="h-3.5 w-3.5" />
                <Sun v-else class="h-3.5 w-3.5" style="color: #FBBF24" />
              </motion.span>
            </AnimatePresence>
          </button>

          <!-- Hire CTA (h-8) -->
          <button
            type="button"
            class="pill-solid hidden h-8 cursor-pointer px-3.5 font-mono-tech text-[10.5px] font-semibold uppercase tracking-wider sm:inline-flex"
            @click="goTo('contact')"
          >
            <span>{{ copy.topCta }}</span>
            <ArrowUpRight class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>

    <!-- Desktop Scrolled Frosted-Glass Pill Dock (vandanar.design .dock motif; Desktop >= 1024px ONLY) -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-2 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 -translate-y-2 scale-95"
    >
      <nav
        v-if="isScrolledPastHero"
        aria-label="Scrolled Floating Header"
        class="glass-dock fixed right-6 top-5 z-50 hidden h-11 items-center gap-1.5 rounded-full pl-4 pr-1.5 lg:flex"
      >
        <button
          type="button"
          class="mr-1 cursor-pointer font-didone text-sm font-medium tracking-tight transition-opacity hover:opacity-75"
          style="color: var(--fg)"
          @click="goTo('overview')"
        >
          NS<span class="italic" style="color: #E85A4F">.</span>
        </button>

        <span class="h-3.5 w-px" style="background-color: var(--border)" />

        <button
          v-for="link in navSections"
          :key="`pill-${link.id}`"
          type="button"
          class="relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 font-mono-tech text-[10.5px] font-medium uppercase tracking-wider hover:opacity-85"
          :style="{
            color: activeSection === link.id ? 'var(--bg)' : 'var(--fg)',
          }"
          @click="goTo(link.id)"
        >
          <span
            v-if="activeSection === link.id"
            class="absolute inset-0 z-0 rounded-full"
            style="background-color: var(--fg)"
          />
          <span class="relative z-10">{{ labelFor(link.id) }}</span>
        </button>

        <span class="h-3.5 w-px" style="background-color: var(--border)" />

        <!-- Compact Locale + Theme controls (uniform h-8) -->
        <button
          type="button"
          class="inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-2.5 font-mono-tech text-[10.5px] font-semibold uppercase transition-colors hover:opacity-80"
          style="color: var(--fg)"
          @click="setLocale(locale === 'en' ? 'id' : 'en')"
        >
          {{ locale.toUpperCase() }}
        </button>

        <button
          type="button"
          :aria-label="theme === 'daylight' ? 'Switch to Obsidian Dark mode' : 'Switch to Gallery Light mode'"
          class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-80"
          style="background-color: var(--bg-subtle); color: var(--fg)"
          @click="toggleTheme"
        >
          <Moon v-if="theme === 'daylight'" class="h-3.5 w-3.5" />
          <Sun v-else class="h-3.5 w-3.5" style="color: #FBBF24" />
        </button>
      </nav>
    </Transition>

    <!-- Mobile & Tablet Floating Bottom Dock Navbar (hidden cleanly on Desktop >= 1024px) -->
    <div class="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-3 lg:hidden">
      <nav
        aria-label="Dock navigation"
        class="glass-dock pointer-events-auto flex max-w-full items-end gap-2 rounded-full px-3.5 pt-2 pb-1.5 sm:gap-3 sm:px-4"
        @mousemove="handleDockMove"
        @mouseleave="handleDockLeave"
      >
        <DockIconItem
          v-for="item in dockIcons"
          :key="item.id"
          :mouse-x="mouseX"
          :label="labelFor(item.id)"
          :active="activeSection === item.id || (item.id === 'overview' && activeSection === 'intro')"
          :accent-hex="item.colorHex"
          @select="goTo(item.id)"
        >
          <component :is="item.icon" class="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
        </DockIconItem>
      </nav>
    </div>
  </div>
</template>
