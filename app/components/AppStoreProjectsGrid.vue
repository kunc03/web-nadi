<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { X, ArrowUpRight, CheckCircle2, ExternalLink, Layers, LayoutGrid, List, Orbit } from 'lucide-vue-next'
import {
  projectsData,
  uiCopy,
  type ProjectCategory,
  type ProjectCase,
} from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale, storyProgress, expandedProjectId } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const activeCategory = ref<ProjectCategory>('all')
// Desktop supports 3D Helical Sweep ('helix'), Gallery Grid ('cards'), and Index Ledger ('index')
const localMode = ref<'helix' | 'cards' | 'index'>('helix')
const manualHelixOffset = ref<number | null>(null)

const categories: ProjectCategory[] = ['all', 'pm-systems', 'iot-mobile', 'data-ml']

const filteredCases = computed(() => {
  if (activeCategory.value === 'all') return projectsData
  return projectsData.filter((p) => p.category === activeCategory.value)
})

const expandedCase = computed<ProjectCase | null>(() => {
  if (!expandedProjectId.value) return null
  return projectsData.find((p) => p.id === expandedProjectId.value) ?? null
})

// Scroll-driven focal index inside Chapter 2 (0.37 -> 0.56)
const helixFocus = computed(() => {
  if (manualHelixOffset.value !== null) return manualHelixOffset.value
  const normalized = (storyProgress.value - 0.37) / 0.17
  const clamped = Math.max(0, Math.min(1, normalized))
  return clamped * Math.max(0, filteredCases.value.length - 1)
})

const helixCardStyle = (idx: number) => {
  const delta = idx - helixFocus.value
  const absDelta = Math.abs(delta)
  const x = delta * 230
  const y = delta * -46
  const rotY = Math.max(-42, Math.min(42, delta * -18))
  const scale = Math.max(0.76, 1 - absDelta * 0.13)
  const opacity = Math.max(0.2, 1 - absDelta * 0.34)
  const blur = absDelta > 0.25 ? Math.min(2.5, absDelta * 1.4) : 0
  return {
    zIndex: Math.round(60 - absDelta * 15),
    opacity,
    filter: blur > 0 ? `blur(${blur.toFixed(1)}px) brightness(${Math.max(0.84, 1 - absDelta * 0.08).toFixed(2)})` : 'none',
    transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(1100px) rotateY(${rotY.toFixed(1)}deg) scale(${scale.toFixed(3)})`,
  }
}

const handleHelixClick = (project: ProjectCase, idx: number) => {
  if (Math.abs(idx - helixFocus.value) > 0.4) {
    manualHelixOffset.value = idx
    return
  }
  openCase(project)
}

const openCase = (project: ProjectCase) => {
  expandedProjectId.value = project.id
}

const closeModal = () => {
  expandedProjectId.value = null
}

const selectMode = (mode: 'helix' | 'cards' | 'index') => {
  manualHelixOffset.value = null
  localMode.value = mode
}

watch(activeCategory, () => {
  manualHelixOffset.value = 0
})

watch(expandedCase, (val) => {
  if (import.meta.client) {
    document.body.style.overflow = val ? 'hidden' : ''
  }
})

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && expandedCase.value) closeModal()
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <section id="projects" class="relative border-t py-14 lg:border-t-0 lg:pt-[74px] lg:pb-4" style="border-color: var(--border)">
    <div class="mx-auto w-full max-w-[1340px] px-4 sm:px-7">
      <!-- Top Rail: Section Marker + 3-Way Switcher (3D Sweep / Gallery / Index) -->
      <div class="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5" style="border-color: var(--border)">
        <span class="editorial-label font-semibold" style="color: #2563EB">
          02 · {{ copy.projectsEyebrow }}
        </span>

        <div class="flex flex-wrap items-center gap-2">
          <!-- Mode Toggle (Uniform 36px h-9) -->
          <div
            class="inline-flex h-9 items-center rounded-lg p-1 font-mono-tech text-[11px] font-semibold"
            style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
          >
            <button
              type="button"
              class="hidden h-full cursor-pointer items-center gap-1.5 rounded-md px-2.5 leading-none transition-colors lg:inline-flex"
              :style="{
                backgroundColor: localMode === 'helix' ? '#0891B2' : 'transparent',
                color: localMode === 'helix' ? '#ffffff' : 'var(--fg-muted)',
              }"
              @click="selectMode('helix')"
            >
              <Orbit class="h-3.5 w-3.5" />
              <span>3D Helix</span>
            </button>
            <button
              type="button"
              class="inline-flex h-full cursor-pointer items-center gap-1.5 rounded-md px-2.5 leading-none transition-colors"
              :style="{
                backgroundColor: localMode === 'cards' ? '#2563EB' : 'transparent',
                color: localMode === 'cards' ? '#ffffff' : 'var(--fg-muted)',
              }"
              @click="selectMode('cards')"
            >
              <LayoutGrid class="h-3.5 w-3.5" />
              <span>{{ locale === 'en' ? 'Gallery' : 'Galeri' }}</span>
            </button>
            <button
              type="button"
              class="inline-flex h-full cursor-pointer items-center gap-1.5 rounded-md px-2.5 leading-none transition-colors"
              :style="{
                backgroundColor: localMode === 'index' ? '#13222E' : 'transparent',
                color: localMode === 'index' ? '#ffffff' : 'var(--fg-muted)',
              }"
              @click="selectMode('index')"
            >
              <List class="h-3.5 w-3.5" />
              <span>{{ locale === 'en' ? 'Index' : 'Indeks' }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Heading & Category Filters (compact vertical cadence for Desktop Stage fit) -->
      <div class="mt-3 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
        <div class="max-w-xl">
          <h2 class="font-didone text-2xl font-normal tracking-tight lg:text-[1.85rem]" style="color: var(--fg)">
            <span class="italic">{{ copy.projectsTitle }}</span>
          </h2>
        </div>

        <div
          class="grid w-full shrink-0 grid-cols-2 gap-1 self-start rounded-lg p-1 sm:inline-flex sm:h-9 sm:w-auto sm:flex-nowrap sm:items-center"
          style="background-color: var(--bg-card); border: 1px solid var(--border)"
        >
          <button
            v-for="cat in categories"
            :key="cat"
            type="button"
            class="relative inline-flex h-8 min-w-0 shrink-0 cursor-pointer items-center justify-center rounded-md px-3 font-mono-tech text-[11px] font-semibold leading-none transition-colors sm:h-full sm:whitespace-nowrap sm:px-3.5"
            :style="{ color: activeCategory === cat ? '#ffffff' : 'var(--fg-muted)' }"
            @click="activeCategory = cat"
          >
            <motion.span
              v-if="activeCategory === cat"
              layout-id="nadia-project-filter"
              :transition="{ type: 'spring', stiffness: 420, damping: 32 }"
              class="absolute inset-0 z-0 rounded-md"
              style="background: linear-gradient(135deg, #2563EB, #0891B2)"
            />
            <span class="relative z-10">{{ copy.filterLabels[cat] }}</span>
          </button>
        </div>
      </div>

      <!-- MODE A (Desktop Default): 3D Diagonal Helical Scroll Sweep (thelonelypixel Chapter 2 pattern) -->
      <div v-if="localMode === 'helix'" class="hidden lg:block">
        <div class="relative mt-4 flex h-[395px] items-center justify-center overflow-hidden">
          <!-- Dotted Helical Path Background SVG -->
          <svg
            aria-hidden="true"
            viewBox="0 0 1100 380"
            fill="none"
            class="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          >
            <path
              d="M-40 310 C 260 290, 420 205, 550 190 C 690 175, 860 95, 1140 70"
              stroke="rgba(19, 34, 46, 0.28)"
              stroke-width="1.3"
              stroke-dasharray="3 6"
            />
          </svg>

          <!-- Centered Editorial Highlight Behind/Beside Orbiting Cards -->
          <div class="pointer-events-none absolute left-6 bottom-6 z-0 max-w-xs">
            <span class="font-mono-tech text-[10px] font-semibold uppercase tracking-wider" style="color: #0891B2">
              {{ locale === 'en' ? 'Scroll or click any card' : 'Gulir atau klik kartu' }}
            </span>
            <p class="font-editorial mt-1 text-xl italic" style="color: var(--fg)">
              {{ locale === 'en' ? 'End-to-end delivery across 5 shipped case studies.' : 'Pengiriman end-to-end pada 5 studi kasus nyata.' }}
            </p>
          </div>

          <!-- 3D Helical Card Stack -->
          <div
            v-for="(project, idx) in filteredCases"
            :key="`helix-${project.id}`"
            role="button"
            tabindex="0"
            class="card-surface absolute flex h-[320px] w-[320px] cursor-pointer flex-col justify-between rounded-xl p-5 shadow-xl transition-all duration-200 ease-out"
            :style="helixCardStyle(idx)"
            @click="handleHelixClick(project, idx)"
            @keydown.enter="handleHelixClick(project, idx)"
          >
            <div>
              <div class="flex min-w-0 items-center justify-between gap-2">
                <span
                  class="inline-flex h-6 min-w-0 items-center truncate rounded px-2 font-mono-tech text-[9.5px] font-bold leading-none text-white"
                  :style="{ backgroundColor: project.accentHex }"
                >
                  {{ project.number }} · {{ project.contextTag[locale] }}
                </span>
                <ArrowUpRight class="h-4 w-4 shrink-0" :style="{ color: project.accentHex }" />
              </div>

              <div
                class="mt-3 rounded-lg p-3"
                :style="{ backgroundColor: `${project.accentHex}12`, border: `1px solid ${project.accentHex}28` }"
              >
                <div class="font-didone text-lg font-medium" :style="{ color: project.accentHex }">
                  {{ project.metrics[0]?.value }}
                </div>
                <div class="font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                  {{ project.metrics[0]?.label[locale] }} · {{ project.metrics[1]?.value }}
                </div>
              </div>

              <h3 class="font-editorial mt-3.5 text-xl font-medium leading-tight" style="color: var(--fg)">
                {{ project.title }}
              </h3>
              <p class="mt-1 line-clamp-2 text-xs leading-relaxed" style="color: var(--fg-muted)">
                {{ project.overview[locale] }}
              </p>
            </div>

            <div class="flex items-center justify-between border-t pt-2.5" style="border-color: var(--border)">
              <span class="font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                {{ project.stack.slice(0, 2).join(' · ') }}
              </span>
              <span class="font-mono-tech text-[10.5px] font-semibold" :style="{ color: project.accentHex }">
                {{ copy.projectsHint }} &rarr;
              </span>
            </div>
          </div>

          <!-- Helical Dot Selector Controls -->
          <div class="absolute bottom-3 right-6 z-50 flex items-center gap-1.5 rounded-full px-3 py-1.5" style="background-color: var(--bg-card); border: 1px solid var(--border)">
            <button
              v-for="(p, pIdx) in filteredCases"
              :key="`hdot-${p.id}`"
              type="button"
              :aria-label="p.title"
              class="h-2.5 cursor-pointer rounded-full transition-all"
              :class="Math.round(helixFocus) === pIdx ? 'w-6' : 'w-2.5 opacity-40 hover:opacity-80'"
              :style="{ backgroundColor: p.accentHex }"
              @click="manualHelixOffset = pIdx"
            />
          </div>
        </div>
      </div>

      <!-- MODE B: Colorful Bento Gallery Grid (Fits all 5 cards cleanly inside 1280x800 pinned stage) -->
      <div
        v-if="localMode === 'cards' || localMode === 'helix'"
        :class="localMode === 'helix' ? 'mt-3.5 grid gap-3.5 md:grid-cols-2 lg:hidden' : 'mt-3.5 grid gap-3.5 md:grid-cols-2 lg:grid-cols-3'"
      >
        <div
          v-for="project in filteredCases"
          :key="`card-${project.id}`"
          role="button"
          tabindex="0"
          class="card-surface group flex h-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-xl p-3.5 shadow-sm transition-shadow hover:shadow-xl"
          @click="openCase(project)"
          @keydown.enter="openCase(project)"
        >
          <div>
            <!-- Compact Telemetry Plate (Uniform 24px badge header) -->
            <div
              class="relative flex h-[74px] w-full flex-col justify-between overflow-hidden rounded-lg p-2.5"
              :style="{
                background: `linear-gradient(135deg, ${project.accentHex}1f, ${project.accentHex}08 75%)`,
                border: `1px solid ${project.accentHex}29`,
              }"
            >
              <div class="flex min-w-0 items-center justify-between gap-2">
                <span
                  class="inline-flex h-6 min-w-0 items-center truncate rounded px-2 font-mono-tech text-[9.5px] font-bold leading-none tracking-[-0.01em] text-white"
                  :style="{ backgroundColor: project.accentHex }"
                >
                  {{ project.number }} · {{ project.contextTag[locale] }}
                </span>
                <ArrowUpRight class="h-3.5 w-3.5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" :style="{ color: project.accentHex }" />
              </div>

              <div class="flex items-baseline justify-between gap-2 rounded px-2 py-1" style="background-color: var(--bg-card); border: 1px solid var(--border)">
                <span class="font-didone text-sm font-medium leading-none" :style="{ color: project.accentHex }">
                  {{ project.metrics[0]?.value }}
                </span>
                <span class="font-mono-tech text-[9.5px] leading-none" style="color: var(--fg-muted)">
                  {{ project.metrics[1]?.value }}
                </span>
              </div>
            </div>

            <h3 class="font-editorial mt-2 flex min-h-[1.6rem] items-center text-[1.2rem] font-medium leading-[1.2]" style="color: var(--fg)">
              {{ project.title }}
            </h3>
            <p class="mt-0.5 min-h-[1.95rem] font-mono-tech text-[10px] font-semibold leading-[1.38]" :style="{ color: project.accentHex }">
              {{ project.role[locale] }}
            </p>
            <p class="mt-1 line-clamp-2 text-[11.5px] leading-[1.4]" style="color: var(--fg-muted)">
              {{ project.overview[locale] }}
            </p>
          </div>

          <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t pt-2" style="border-color: var(--border)">
            <div class="flex flex-wrap gap-1">
              <span
                v-for="tech in project.stack.slice(0, 3)"
                :key="tech"
                class="rounded px-1.5 py-0.5 font-mono-tech text-[9px]"
                style="background-color: var(--bg-subtle); color: var(--fg-muted); border: 1px solid var(--border)"
              >
                {{ tech }}
              </span>
            </div>
            <span class="font-mono-tech text-[10px] font-semibold" :style="{ color: project.accentHex }">
              {{ copy.projectsHint }} &rarr;
            </span>
          </div>
        </div>
      </div>

      <!-- MODE C: Ruled Index Ledger -->
      <div v-else class="mt-6 border-t" style="border-color: var(--border)">
        <button
          v-for="project in filteredCases"
          :key="`idx-${project.id}`"
          type="button"
          class="group flex w-full cursor-pointer flex-wrap items-center justify-between gap-4 border-b py-3.5 text-left transition-colors hover:bg-black/[0.02]"
          style="border-color: var(--border)"
          @click="openCase(project)"
        >
          <div class="flex min-w-0 items-center gap-3.5">
            <span
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded font-mono-tech text-[11px] font-bold text-white"
              :style="{ backgroundColor: project.accentHex }"
            >
              {{ project.number }}
            </span>
            <div class="min-w-0">
              <div class="font-editorial text-xl leading-tight transition-all group-hover:italic" style="color: var(--fg)">
                {{ project.title }}
              </div>
              <div class="mt-0.5 font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">
                {{ project.role[locale] }}
              </div>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <span
              class="rounded-full px-2.5 py-0.5 font-mono-tech text-[10.5px] font-semibold"
              :style="{ backgroundColor: `${project.accentHex}16`, color: project.accentHex }"
            >
              {{ project.metrics[0]?.value }}
            </span>
            <ArrowUpRight class="h-4 w-4" :style="{ color: project.accentHex }" />
          </div>
        </button>
      </div>
    </div>

    <!-- Global Accessible App-Store Case Study Modal (Above Viewport Frame Bezel) -->
    <Teleport to="body">
      <AnimatePresence>
        <motion.div
          v-if="expandedCase"
          key="nadia-case-backdrop"
          :initial="{ opacity: 0 }"
          :animate="{ opacity: 1 }"
          :exit="{ opacity: 0 }"
          :transition="{ duration: 0.18 }"
          class="fixed inset-0 z-[920] bg-slate-950/65 backdrop-blur-md"
          @click="closeModal"
        />
      </AnimatePresence>

      <AnimatePresence>
        <div
          v-if="expandedCase"
          class="surface-paper fixed inset-0 z-[930] flex items-center justify-center p-4 sm:p-6"
          @click.self="closeModal"
        >
          <motion.div
            :key="`expanded-${expandedCase.id}`"
            :initial="{ opacity: 0, scale: 0.94, y: 16 }"
            :animate="{ opacity: 1, scale: 1, y: 0 }"
            :exit="{ opacity: 0, scale: 0.95, y: 10 }"
            :transition="{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }"
            role="dialog"
            aria-modal="true"
            class="card-surface relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-2xl"
          >
            <!-- Cohesive Pastel Header Wash -->
            <div
              class="flex shrink-0 items-start justify-between gap-4 border-b px-5 py-4 sm:px-8 sm:py-5"
              :style="{
                borderColor: 'var(--border)',
                background: `linear-gradient(135deg, ${expandedCase.accentHex}10, transparent 70%)`,
              }"
            >
              <div class="min-w-0">
                <span
                  class="inline-block rounded px-2 py-0.5 font-mono-tech text-[11px] font-bold text-white"
                  :style="{ backgroundColor: expandedCase.accentHex }"
                >
                  {{ expandedCase.number }} · {{ expandedCase.contextTag[locale] }}
                </span>
                <h3 class="font-editorial mt-2 text-2xl font-medium italic leading-tight sm:text-3xl" style="color: var(--fg)">
                  {{ expandedCase.title }}
                </h3>
                <p class="mt-1 text-xs font-medium sm:text-sm" style="color: var(--fg-muted)">
                  {{ expandedCase.subtitle[locale] }}
                </p>
              </div>

              <button
                type="button"
                :aria-label="copy.modalClose"
                class="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-85"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border-strong); color: var(--fg)"
                @click="closeModal"
              >
                <X class="h-4 w-4" />
              </button>
            </div>

            <div class="modal-scroll flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
              <div class="grid grid-cols-3 gap-2 sm:gap-3">
                <div
                  v-for="m in expandedCase.metrics"
                  :key="m.label.en"
                  class="rounded-lg p-3 sm:p-3.5"
                  :style="{ backgroundColor: `${expandedCase.accentHex}10`, border: `1px solid ${expandedCase.accentHex}30` }"
                >
                  <div class="font-didone text-base font-medium sm:text-xl" :style="{ color: expandedCase.accentHex }">
                    {{ m.value }}
                  </div>
                  <div class="mt-0.5 font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                    {{ m.label[locale] }}
                  </div>
                </div>
              </div>

              <div class="mt-6">
                <div class="editorial-label text-[10.5px]" :style="{ color: expandedCase.accentHex }">
                  {{ copy.modalRole }}
                </div>
                <div class="font-editorial mt-1 text-lg font-medium italic" style="color: var(--fg)">
                  {{ expandedCase.role[locale] }}
                </div>
                <p class="mt-3 text-sm leading-relaxed" style="color: var(--fg-muted)">
                  {{ expandedCase.overview[locale] }}
                </p>
              </div>

              <div class="mt-6">
                <div class="editorial-label text-[10.5px]" :style="{ color: expandedCase.accentHex }">
                  {{ expandedCase.highlightsTitle[locale] }}
                </div>
                <ul class="mt-3 space-y-2.5">
                  <li
                    v-for="(h, hIdx) in expandedCase.highlights[locale]"
                    :key="hIdx"
                    class="flex items-start gap-2.5 text-sm leading-relaxed"
                    style="color: var(--fg)"
                  >
                    <CheckCircle2 class="mt-0.5 h-4 w-4 shrink-0" style="color: var(--emerald)" />
                    <span>{{ h }}</span>
                  </li>
                </ul>
              </div>

              <div class="mt-6">
                <div class="editorial-label flex items-center gap-1.5 text-[10.5px]" style="color: var(--fg-muted)">
                  <Layers class="h-3.5 w-3.5" />
                  <span>{{ copy.modalStack }}</span>
                </div>
                <div class="mt-2.5 flex flex-wrap gap-2">
                  <span
                    v-for="s in expandedCase.stack"
                    :key="s"
                    class="rounded-md px-3 py-1 font-mono-tech text-xs font-medium"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  >
                    {{ s }}
                  </span>
                </div>
              </div>

              <div v-if="expandedCase.externalUrl" class="mt-7 flex justify-end border-t pt-5" style="border-color: var(--border)">
                <a
                  :href="expandedCase.externalUrl"
                  target="_blank"
                  rel="noopener"
                  class="wavy-link font-mono-tech text-xs font-semibold"
                  :style="{ color: expandedCase.accentHex }"
                >
                  <span>{{ copy.modalVisit }} ({{ expandedCase.externalLabel }})</span>
                  <ExternalLink class="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </AnimatePresence>
    </Teleport>
  </section>
</template>
