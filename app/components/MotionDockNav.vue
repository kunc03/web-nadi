<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence, useMotionValue } from 'motion-v'
import {
  Home,
  User,
  FolderKanban,
  SlidersHorizontal,
  Mail,
  Sun,
  Moon,
  ArrowUpRight,
} from 'lucide-vue-next'
import { nadiaProfile, uiCopy } from '~/data/portfolio'
import {
  usePortfolioState,
  type StoryChapterId,
} from '~/composables/usePortfolioState'

const {
  locale,
  theme,
  headerTone,
  activeSection,
  storyProgress,
  toggleTheme,
  setLocale,
  scrollToChapter,
} = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const mouseX = useMotionValue(Infinity)

const dockIcons: { id: StoryChapterId; icon: unknown; colorHex: string }[] = [
  { id: 'overview', icon: Home, colorHex: '#FF775C' },
  { id: 'about', icon: User, colorHex: '#0891B2' },
  { id: 'projects', icon: FolderKanban, colorHex: '#2563EB' },
  { id: 'skills', icon: SlidersHorizontal, colorHex: '#059669' },
  { id: 'contact', icon: Mail, colorHex: '#E11D48' },
]

const headerLinks: { id: StoryChapterId; dotColor: string }[] = [
  { id: 'about', dotColor: '#0891B2' },
  { id: 'projects', dotColor: '#2563EB' },
  { id: 'skills', dotColor: '#059669' },
  { id: 'workflow', dotColor: '#D97706' },
  { id: 'contact', dotColor: '#E11D48' },
]

const chapterOrder: StoryChapterId[] = ['overview', 'about', 'projects', 'skills', 'workflow', 'contact']

const handleDockMove = (e: MouseEvent) => {
  if (import.meta.client && !window.matchMedia('(pointer: fine)').matches) return
  mouseX.set(e.clientX)
}

const handleDockLeave = () => {
  mouseX.set(Infinity)
}

const syncScrollState = () => {
  if (!import.meta.client) return

  if (window.innerWidth >= 1024) {
    const trackEl = document.getElementById('story-track')
    if (trackEl) {
      const rect = trackEl.getBoundingClientRect()
      const maxScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight)
      const p = Math.max(0, Math.min(1, -rect.top / maxScroll))
      storyProgress.value = p

      // Map scroll progress cleanly to active chapter (matches CHAPTER_PROGRESS_TARGETS)
      let current: StoryChapterId = 'overview'
      if (p >= 0.85) current = 'contact'
      else if (p >= 0.72) current = 'workflow'
      else if (p >= 0.56) current = 'skills'
      else if (p >= 0.37) current = 'projects'
      else if (p >= 0.21) current = 'about'
      else current = 'overview'

      activeSection.value = current
      headerTone.value = theme.value === 'daylight' ? 'paper' : p >= 0.20 ? 'paper' : 'curtain'
      return
    }
  }

  // Mobile flowing sections detection
  const scrollPos = window.scrollY + window.innerHeight * 0.35
  const isTop = window.scrollY < 100
  if (isTop) {
    activeSection.value = 'overview'
    headerTone.value = theme.value === 'daylight' ? 'paper' : 'curtain'
    return
  }

  let current: StoryChapterId = 'overview'
  for (const id of chapterOrder) {
    const el = document.getElementById(id)
    if (el && el.getBoundingClientRect().top + window.scrollY <= scrollPos) {
      current = id
    }
  }
  activeSection.value = current
  const aboutEl = document.getElementById('about')
  const aboutTop = aboutEl ? aboutEl.getBoundingClientRect().top : 999
  headerTone.value = theme.value === 'daylight' ? 'paper' : aboutTop <= 80 ? 'paper' : 'curtain'
}

const goTo = (id: StoryChapterId) => {
  mouseX.set(Infinity)
  scrollToChapter(id)
}

const labelFor = (id: string) => {
  return copy.value.navItems.find((n) => n.id === id)?.label ?? id
}

const headerSurfaceClass = computed(() => {
  if (theme.value === 'daylight') return 'surface-paper'
  return headerTone.value === 'paper' ? 'surface-paper' : 'surface-curtain'
})

// Story track progress indicator ratio
const desktopProgressWidth = computed(() => `${Math.round(storyProgress.value * 100)}%`)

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
    <!-- Top Bezel Navigation Header: static utility strip on Mobile, fixed inner bezel bar on Desktop -->
    <header
      :class="headerSurfaceClass"
      class="relative inset-x-0 top-0 z-50 rounded-t-[var(--frame-radius)] transition-colors duration-300 lg:fixed lg:inset-x-[var(--frame-inset)] lg:top-[var(--frame-inset)]"
      style="background-color: var(--bg-glass); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px)"
    >
      <div class="mx-auto flex h-14 max-w-[1340px] items-center justify-between gap-3 px-4 sm:px-7">
        <!-- Hexagonal NS Monogram Badge (thelonelypixel hex nod) + Availability -->
        <a
          href="#overview"
          class="group flex min-w-0 items-center gap-2.5"
          @click.prevent="goTo('overview')"
        >
          <span
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-didone text-base leading-none tracking-tight transition-transform duration-300 group-hover:scale-105"
            style="background-color: var(--fg); color: var(--bg)"
          >
            <span>N</span><span class="italic" style="color: #FF8364">S</span>
          </span>
          <span class="editorial-label hidden truncate sm:inline-block" style="color: var(--fg)">
            {{ nadiaProfile.displayName }}
          </span>
        </a>

        <!-- Desktop Pinned Chapter Links with Bracket Counts -->
        <nav aria-label="Chapter Navigation" class="hidden items-center gap-5 lg:flex">
          <button
            v-for="link in headerLinks"
            :key="link.id"
            type="button"
            class="editorial-label relative flex cursor-pointer items-center gap-1.5 py-1 transition-colors"
            :style="{ color: activeSection === link.id ? 'var(--fg)' : 'var(--fg-muted)' }"
            @click="goTo(link.id)"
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

        <!-- Uniform 32px Right Controls: Email hint (desktop) + EN/ID + Theme + CTA -->
        <div class="flex shrink-0 items-center gap-2">
          <a
            :href="`mailto:${nadiaProfile.email}`"
            class="hidden items-center gap-1.5 pr-2 font-mono-tech text-[10.5px] transition-opacity hover:opacity-80 xl:inline-flex"
            style="color: var(--fg-muted)"
          >
            <span style="color: var(--fg-faint)">Enquiries:</span>
            <span class="underline decoration-dotted underline-offset-4" style="color: var(--fg)">
              {{ nadiaProfile.email }}
            </span>
          </a>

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

          <!-- Midnight Curtain vs Bright Paper Switch -->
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

          <!-- Uniform 32px CTA -->
          <button
            type="button"
            class="hidden h-8 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3.5 font-mono-tech text-[10.5px] font-semibold leading-none uppercase tracking-wider text-white transition-opacity hover:opacity-90 sm:inline-flex"
            style="background: linear-gradient(135deg, #e85a4f, #2563eb)"
            @click="goTo('contact')"
          >
            <span>{{ copy.topCta }}</span>
            <ArrowUpRight class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <!-- Subtle Pixel-Dotted Bottom Rule + Live Desktop Story Progress Bar -->
      <div class="relative px-4 sm:px-7">
        <div class="dot-rule-h" />
        <div
          class="hidden h-[2px] transition-all duration-150 lg:block"
          :style="{
            width: desktopProgressWidth,
            background: 'linear-gradient(90deg, #FF775C, #2563EB, #059669)',
          }"
        />
      </div>
    </header>

    <!-- Desktop Right-Side Chapter Indicator Dots (interactive quick-scrub matching pinned story chapters) -->
    <div
      class="fixed right-8 top-1/2 z-[75] hidden -translate-y-1/2 flex-col items-center gap-2.5 lg:flex"
      aria-label="Scroll chapter progress"
    >
      <button
        v-for="(chId, idx) in chapterOrder"
        :key="`rail-${chId}`"
        type="button"
        :title="labelFor(chId)"
        :aria-label="`Jump to ${labelFor(chId)}`"
        class="group relative flex h-5 w-5 cursor-pointer items-center justify-center"
        @click="goTo(chId)"
      >
        <span
          class="rounded-full transition-all duration-200"
          :class="activeSection === chId ? 'h-2.5 w-2.5 scale-110' : 'h-1.5 w-1.5 opacity-45 group-hover:opacity-90'"
          :style="{
            backgroundColor:
              activeSection === chId
                ? ['#FF775C', '#0891B2', '#2563EB', '#059669', '#D97706', '#E11D48'][idx]
                : headerTone === 'curtain' && theme === 'vibrant'
                  ? '#FDFAF3'
                  : '#13222E',
          }"
        />
      </button>
    </div>

    <!-- Mobile & Tablet Floating Bottom Dock Navbar (hidden on Desktop >= 1024px) -->
    <div class="surface-paper pointer-events-none fixed inset-x-0 bottom-5 z-[75] flex justify-center px-3 lg:hidden">
      <nav
        aria-label="Dock navigation"
        class="glass-panel pointer-events-auto flex max-w-full items-end gap-2 rounded-full px-3.5 pt-2 pb-1.5 shadow-[0_14px_38px_rgba(19,34,46,0.18)] sm:gap-3 sm:px-4"
        style="background-color: rgba(255, 255, 255, 0.92); border-color: rgba(19, 34, 46, 0.14)"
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
          @select="goTo(item.id)"
        >
          <component :is="item.icon" class="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
        </DockIconItem>
      </nav>
    </div>
  </div>
</template>
