<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import {
  Home,
  FolderKanban,
  Briefcase,
  Layers,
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
  activeSection,
  isScrolledPastHero,
  toggleTheme,
  setLocale,
  scrollToSection,
} = usePortfolioState()
const profile = computed(() => content.value.profile)
const copy = computed(() => content.value.uiCopy[locale.value])

const navSections: { id: StorySectionId; dotColor: string }[] = [
  { id: 'work', dotColor: '#2563EB' },
  { id: 'about', dotColor: '#0891B2' },
  { id: 'playground', dotColor: '#059669' },
  { id: 'contact', dotColor: '#E85A4F' },
]

const mobileItems: { id: StorySectionId; icon: unknown; colorHex: string }[] = [
  { id: 'overview', icon: Home, colorHex: '#2563EB' },
  { id: 'work', icon: FolderKanban, colorHex: '#0891B2' },
  { id: 'about', icon: Briefcase, colorHex: '#059669' },
  { id: 'playground', icon: Layers, colorHex: '#D97706' },
  { id: 'contact', icon: Mail, colorHex: '#E85A4F' },
]

const sectionOrder: StorySectionId[] = ['overview', 'intro', 'work', 'about', 'playground', 'contact']

const syncScrollState = () => {
  if (!import.meta.client) return

  isScrolledPastHero.value = window.scrollY > 24

  const scrollPos = window.scrollY + window.innerHeight * 0.32
  if (window.scrollY < 80) {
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
  scrollToSection(id)
}

const labelFor = (id: StorySectionId) => {
  if (id === 'playground') {
    return locale.value === 'id' ? 'Keahlian' : 'Skills'
  }
  if (id === 'about') {
    return locale.value === 'id' ? 'Pengalaman' : 'Experience'
  }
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
  <div class="sticky top-0 z-[70]">
    <!-- Single Clean Sticky Top Bar (zero overlapping floating pills) -->
    <header
      class="w-full transition-all duration-200"
      :style="{
        backgroundColor: isScrolledPastHero ? 'var(--bg-glass)' : 'transparent',
        borderBottom: isScrolledPastHero ? '1px solid var(--border)' : '1px solid transparent',
        backdropFilter: isScrolledPastHero ? 'blur(14px) saturate(150%)' : 'none',
        WebkitBackdropFilter: isScrolledPastHero ? 'blur(14px) saturate(150%)' : 'none',
      }"
    >
      <div class="container-gallery flex h-16 items-center justify-between gap-4">
        <!-- Clean Minimal Wordmark -->
        <a
          href="#overview"
          class="group flex min-w-0 items-center gap-2.5"
          @click.prevent="goTo('overview')"
        >
          <span
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-didone text-sm font-semibold leading-none transition-transform duration-200 group-hover:scale-105"
            style="background-color: var(--fg); color: var(--bg)"
          >
            <span>N</span><span style="color: #E85A4F">S</span>
          </span>
          <span class="truncate text-xs font-semibold uppercase tracking-[0.14em]" style="color: var(--fg)">
            {{ profile.displayName }}
          </span>
        </a>

        <!-- Desktop Links -->
        <nav aria-label="Primary Navigation" class="hidden items-center gap-7 lg:flex">
          <button
            v-for="link in navSections"
            :key="link.id"
            type="button"
            class="editorial-label relative flex h-8 cursor-pointer items-center gap-1.5 transition-opacity hover:opacity-80"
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

        <!-- Compact Controls -->
        <div class="flex shrink-0 items-center gap-2">
          <!-- EN / ID Switch -->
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

          <!-- Theme Switch -->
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

          <!-- Hire / Contact CTA -->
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

    <!-- Mobile & Tablet Compact Bottom Navigation Bar -->
    <div class="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 lg:hidden">
      <nav
        aria-label="Mobile Navigation"
        class="glass-dock pointer-events-auto flex items-center gap-1.5 rounded-full px-2.5 py-1.5"
      >
        <button
          v-for="item in mobileItems"
          :key="item.id"
          type="button"
          :aria-label="labelFor(item.id)"
          class="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors"
          :style="{
            backgroundColor:
              activeSection === item.id || (item.id === 'overview' && activeSection === 'intro')
                ? item.colorHex
                : 'transparent',
            color:
              activeSection === item.id || (item.id === 'overview' && activeSection === 'intro')
                ? '#ffffff'
                : 'var(--fg)',
          }"
          @click="goTo(item.id)"
        >
          <component :is="item.icon" class="h-4 w-4" />
        </button>
      </nav>
    </div>
  </div>
</template>
