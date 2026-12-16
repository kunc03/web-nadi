<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import {
  X,
  ArrowUpRight,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Layers,
  LayoutGrid,
  MonitorPlay,
  ChevronLeft,
  ChevronRight,
} from 'lucide-vue-next'
import {
  getSafeImageSrc,
  type ProjectCategory,
  type ProjectCase,
} from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'
import { useModalScrollLock } from '~/composables/useModalScrollLock'

const { content, locale, theme, motionEnabled, workViewMode, expandedProjectId } = usePortfolioState()
const copy = computed(() => content.value.uiCopy[locale.value])
const projectsList = computed(() => content.value.projects)

const workSectionRef = ref<HTMLElement | null>(null)
const activeCategory = ref<ProjectCategory>('all')
const spotlightIdx = ref(0)
const hoveredDotIdx = ref<number | null>(null)
const gridPage = ref(1)
const GRID_PAGE_SIZE = 6

const categories = computed<ProjectCategory[]>(() => {
  const ordered: Exclude<ProjectCategory, 'all'>[] = ['pm-systems', 'iot-mobile', 'data-ml']
  const populated = ordered.filter((cat) => projectsList.value.some((p) => p.category === cat))
  return populated.length > 1 ? ['all', ...populated] : ['all']
})

const filteredCases = computed(() => {
  if (activeCategory.value === 'all') return projectsList.value
  return projectsList.value.filter((p) => p.category === activeCategory.value)
})

// Grid Pagination (keeps grid clean & compact even with 12+ projects)
const totalGridPages = computed(() =>
  Math.max(1, Math.ceil(filteredCases.value.length / GRID_PAGE_SIZE)),
)

const paginatedGridCases = computed(() => {
  const start = (gridPage.value - 1) * GRID_PAGE_SIZE
  return filteredCases.value.slice(start, start + GRID_PAGE_SIZE)
})

const visibleGridPages = computed<(number | 'ellipsis-left' | 'ellipsis-right')[]>(() => {
  const total = totalGridPages.value
  const current = gridPage.value
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }
  const pages: (number | 'ellipsis-left' | 'ellipsis-right')[] = [1]
  if (current > 3) pages.push('ellipsis-left')
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let p = start; p <= end; p++) pages.push(p)
  if (current < total - 2) pages.push('ellipsis-right')
  pages.push(total)
  return pages
})

const gridRangeText = computed(() => {
  const total = filteredCases.value.length
  if (total === 0) return '00 / 00'
  const start = (gridPage.value - 1) * GRID_PAGE_SIZE + 1
  const end = Math.min(total, gridPage.value * GRID_PAGE_SIZE)
  return `${String(start).padStart(2, '0')}–${String(end).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
})

const gridCardSpanClass = (idx: number, total: number) => {
  const mdSpan = total % 2 === 1 && idx === 0 ? 'md:col-span-2' : ''
  if (total === 1) return 'md:col-span-2 lg:col-span-3'
  if (total === 2 || total === 4) return `${mdSpan} lg:col-span-3`.trim()
  if (total % 3 === 1 && idx < total - 3) return `${mdSpan} lg:col-span-3`.trim()
  if (total % 3 === 2 && idx < 2) return `${mdSpan} lg:col-span-3`.trim()
  return `${mdSpan} lg:col-span-2`.trim()
}

const formatCardStack = (stack: string[]) => {
  if (!stack.length) return ''
  const shown = stack.slice(0, 2).join(' · ')
  return stack.length > 2 ? `${shown} +${stack.length - 2}` : shown
}

const scrollWorkSectionIntoView = () => {
  if (typeof window === 'undefined' || !workSectionRef.value) return
  // Section already provides py-16/sm:py-20 top padding, so 44px offset leaves crisp breathing room below the 64px sticky navbar
  const stickyHeaderClearance = 44
  const targetY = Math.max(
    0,
    workSectionRef.value.getBoundingClientRect().top + window.scrollY - stickyHeaderClearance,
  )
  if (Math.abs(window.scrollY - targetY) > 12) {
    window.scrollTo({
      top: targetY,
      behavior: motionEnabled.value ? 'smooth' : 'auto',
    })
  }
}

const goToGridPage = async (nextPage: number) => {
  const clamped = Math.max(1, Math.min(totalGridPages.value, nextPage))
  if (clamped === gridPage.value) return
  gridPage.value = clamped
  await nextTick()
  scrollWorkSectionIntoView()
}

// Spotlight State & Scalable Capsule Dots (max 7 dots visible even with 20+ projects)
const brokenImageIds = ref<Record<string, boolean>>({})

const resolvedProjectImage = (project: ProjectCase | undefined): string => {
  if (!project || brokenImageIds.value[project.id]) return ''
  return getSafeImageSrc(project.imageUrl)
}

const markImageBroken = (projectId: string) => {
  brokenImageIds.value = { ...brokenImageIds.value, [projectId]: true }
}

const currentSpotlight = computed<ProjectCase | undefined>(
  () => filteredCases.value[spotlightIdx.value] ?? filteredCases.value[0] ?? projectsList.value[0],
)
const spotlightImageSrc = computed(() => resolvedProjectImage(currentSpotlight.value))

const nextSpotlight = computed<ProjectCase | undefined>(() => {
  const len = filteredCases.value.length
  if (len <= 1) return undefined
  return filteredCases.value[(spotlightIdx.value + 1) % len]
})

const visibleSpotlightIndices = computed<number[]>(() => {
  const len = filteredCases.value.length
  if (len <= 7) return Array.from({ length: len }, (_, i) => i)
  const windowSize = 7
  let start = Math.max(0, spotlightIdx.value - 3)
  if (start + windowSize > len) start = len - windowSize
  return Array.from({ length: windowSize }, (_, i) => start + i)
})

const expandedCase = computed<ProjectCase | null>(() => {
  if (!expandedProjectId.value) return null
  return projectsList.value.find((p) => p.id === expandedProjectId.value) ?? null
})
const expandedImageSrc = computed(() => resolvedProjectImage(expandedCase.value ?? undefined))
const isModalOpen = computed(() => Boolean(expandedCase.value))
useModalScrollLock(isModalOpen)

const stepSpotlight = (delta: number) => {
  const len = filteredCases.value.length
  if (len <= 1) return
  spotlightIdx.value = (spotlightIdx.value + delta + len) % len
}

const openCase = (project: ProjectCase) => {
  expandedProjectId.value = project.id
}

const closeModal = () => {
  expandedProjectId.value = null
}

watch(categories, (next) => {
  if (!next.includes(activeCategory.value)) {
    activeCategory.value = 'all'
  }
})

watch(activeCategory, () => {
  spotlightIdx.value = 0
  gridPage.value = 1
})

watch(projectsList, () => {
  brokenImageIds.value = {}
}, { deep: true })

watch(totalGridPages, (maxPage) => {
  if (gridPage.value > maxPage) gridPage.value = maxPage
})

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && expandedCase.value) {
    closeModal()
    return
  }
  if (expandedCase.value || workViewMode.value !== 'spotlight') return
  const activeEl = document.activeElement
  if (activeEl && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl.tagName)) return
  if (e.key === 'ArrowRight') stepSpotlight(1)
  if (e.key === 'ArrowLeft') stepSpotlight(-1)
}

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<template>
  <section id="work" ref="workSectionRef" class="relative hairline-t py-16 sm:py-20">
    <div class="container-gallery">
      <!-- Clean Header Rail -->
      <div class="flex flex-col justify-between gap-4 hairline-b pb-5 lg:flex-row lg:items-end">
        <div>
          <div class="flex items-center gap-3">
            <span class="h-px w-8" style="background-color: var(--border-strong)" />
            <span class="editorial-label font-semibold" style="color: #2563EB">
              {{ copy.projectsEyebrow }}
            </span>
            <span
              class="rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold tabular-nums"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
            >
              {{
                workViewMode === 'spotlight'
                  ? `${String(spotlightIdx + 1).padStart(2, '0')} / ${String(filteredCases.length).padStart(2, '0')}`
                  : `${String(filteredCases.length).padStart(2, '0')} ${locale === 'id' ? 'Proyek' : 'Projects'}`
              }}
            </span>
          </div>
          <h2 class="mt-2.5 text-2xl font-normal tracking-tight sm:text-3xl lg:text-4xl" style="color: var(--fg)">
            <span class="font-didone font-medium italic">{{ copy.projectsTitle }}</span>
          </h2>
        </div>

        <!-- Single-Row Filter & View Toolbar -->
        <div class="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
          <div v-if="categories.length > 1" class="flex flex-wrap items-center gap-1.5">
            <button
              v-for="cat in categories"
              :key="cat"
              type="button"
              class="inline-flex h-8 cursor-pointer items-center rounded-full px-3 font-mono-tech text-[10.5px] font-medium leading-none transition-colors"
              :style="{
                backgroundColor: activeCategory === cat ? 'var(--fg)' : 'transparent',
                color: activeCategory === cat ? 'var(--bg)' : 'var(--fg-muted)',
                border: `1px solid ${activeCategory === cat ? 'var(--fg)' : 'var(--border)'}`,
              }"
              @click="activeCategory = cat"
            >
              {{ copy.filterLabels[cat] }}
            </button>
          </div>

          <div
            class="hidden h-8 items-center rounded-full p-0.5 font-mono-tech text-[10.5px] font-semibold lg:inline-flex"
            style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
          >
            <button
              type="button"
              class="inline-flex h-full cursor-pointer items-center gap-1.5 rounded-full px-3 leading-none transition-colors"
              :style="{
                backgroundColor: workViewMode === 'grid' ? 'var(--fg)' : 'transparent',
                color: workViewMode === 'grid' ? 'var(--bg)' : 'var(--fg-muted)',
              }"
              @click="workViewMode = 'grid'"
            >
              <LayoutGrid class="h-3 w-3" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              class="inline-flex h-full cursor-pointer items-center gap-1.5 rounded-full px-3 leading-none transition-colors"
              :style="{
                backgroundColor: workViewMode === 'spotlight' ? 'var(--fg)' : 'transparent',
                color: workViewMode === 'spotlight' ? 'var(--bg)' : 'var(--fg-muted)',
              }"
              @click="workViewMode = 'spotlight'"
            >
              <MonitorPlay class="h-3 w-3" />
              <span>Spotlight</span>
            </button>
          </div>
        </div>
      </div>

      <!-- MODE A: Paginated Scannable Grid (6 per page, smooth page switch + aligned scroll) -->
      <div
        :class="
          workViewMode === 'grid'
            ? 'mt-7'
            : 'mt-7 lg:hidden'
        "
      >
        <Transition
          mode="out-in"
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-1.5"
        >
          <div
            :key="`grid-page-${activeCategory}-${gridPage}`"
            class="grid gap-4 md:grid-cols-2 lg:grid-cols-6"
          >
            <div
              v-for="(project, pIdx) in paginatedGridCases"
              :key="`card-${project.id}`"
              role="button"
              tabindex="0"
              :class="gridCardSpanClass(pIdx, paginatedGridCases.length)"
              class="card-surface group flex h-full min-w-0 cursor-pointer flex-col justify-between rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-6"
              @click="openCase(project)"
              @keydown.enter="openCase(project)"
            >
              <!-- Clear Reading Spine: Eyebrow -> Optional Media -> Headline -> Role -> Summary -->
              <div class="min-w-0">
                <div class="flex min-w-0 items-center justify-between gap-3">
                  <div class="flex min-w-0 items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-wider">
                    <span
                      class="inline-block h-1.5 w-1.5 shrink-0 rounded-full"
                      :style="{ backgroundColor: project.accentHex }"
                    />
                    <span class="shrink-0 font-bold tabular-nums" :style="{ color: project.accentHex }">
                      {{ project.number }}
                    </span>
                    <span aria-hidden="true" style="color: var(--fg-faint)">&middot;</span>
                    <span class="truncate font-medium" style="color: var(--fg-muted)">
                      {{ project.contextTag[locale] }}
                    </span>
                  </div>
                  <ArrowUpRight
                    class="h-4 w-4 shrink-0 opacity-60 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                    :style="{ color: project.accentHex }"
                  />
                </div>

                <div
                  v-if="resolvedProjectImage(project)"
                  class="mt-3.5 aspect-[16/9] w-full overflow-hidden rounded-xl"
                  style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                >
                  <img
                    :src="resolvedProjectImage(project)"
                    :alt="project.title"
                    loading="lazy"
                    class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    @error="markImageBroken(project.id)"
                  />
                </div>

                <h3 class="mt-3.5 text-lg font-semibold leading-snug tracking-tight sm:text-[1.2rem]" style="color: var(--fg)">
                  {{ project.title }}
                </h3>
                <p class="mt-1 line-clamp-2 text-xs font-medium leading-snug" style="color: var(--fg-muted)">
                  {{ project.role[locale] }}
                </p>
                <p
                  class="mt-3 text-[13px] leading-[1.65]"
                  :class="resolvedProjectImage(project) ? 'line-clamp-2' : 'line-clamp-3'"
                  style="color: var(--fg-muted)"
                >
                  {{ project.overview[locale] }}
                </p>
              </div>

              <!-- Dedicated Metrics Band + Clear Bottom CTA -->
              <div class="mt-5 shrink-0">
                <div
                  v-if="project.metrics.length"
                  class="grid grid-cols-2 gap-3 hairline-t py-3.5"
                >
                  <div
                    v-for="(m, mIdx) in project.metrics.slice(0, 2)"
                    :key="`${project.id}-gm-${mIdx}`"
                    class="min-w-0"
                    :class="mIdx === 1 ? 'border-l pl-3' : ''"
                    :style="mIdx === 1 ? { borderColor: 'var(--border)' } : undefined"
                  >
                    <div
                      class="truncate font-didone text-lg font-semibold leading-tight tabular-nums"
                      :style="{ color: project.accentHex }"
                    >
                      {{ m.value }}
                    </div>
                    <div
                      class="mt-0.5 line-clamp-2 text-[11px] leading-snug"
                      style="color: var(--fg-muted)"
                    >
                      {{ m.label[locale] }}
                    </div>
                  </div>
                </div>

                <div class="flex items-center justify-between gap-3 hairline-t pt-3">
                  <span class="min-w-0 truncate font-mono-tech text-[10px]" style="color: var(--fg-faint)">
                    {{ formatCardStack(project.stack) }}
                  </span>
                  <span
                    class="inline-flex shrink-0 items-center gap-1 font-mono-tech text-[10.5px] font-semibold transition-transform duration-200 group-hover:translate-x-0.5"
                    style="color: var(--fg)"
                  >
                    <span>{{ copy.projectsHint }}</span>
                    <span aria-hidden="true">&rarr;</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Transition>

        <!-- Simple Grid Pagination (only renders when > 6 projects) -->
        <div
          v-if="totalGridPages > 1"
          class="mt-6 flex flex-wrap items-center justify-between gap-3 hairline-t pt-4"
        >
          <span class="font-mono-tech text-[11px] tabular-nums" style="color: var(--fg-muted)">
            {{ gridRangeText }}
          </span>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              :disabled="gridPage === 1"
              aria-label="Previous projects page"
              class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-30"
              style="border: 1px solid var(--border); color: var(--fg)"
              @click="goToGridPage(gridPage - 1)"
            >
              <ChevronLeft class="h-3.5 w-3.5" />
            </button>

            <template v-for="item in visibleGridPages" :key="`gp-${item}`">
              <span
                v-if="item === 'ellipsis-left' || item === 'ellipsis-right'"
                class="px-1 font-mono-tech text-xs"
                style="color: var(--fg-faint)"
              >
                &hellip;
              </span>
              <button
                v-else
                type="button"
                class="inline-flex h-8 min-w-[2rem] cursor-pointer items-center justify-center rounded-full px-2 font-mono-tech text-[11px] font-semibold tabular-nums transition-colors"
                :style="{
                  backgroundColor: gridPage === item ? 'var(--fg)' : 'transparent',
                  color: gridPage === item ? 'var(--bg)' : 'var(--fg-muted)',
                  border: `1px solid ${gridPage === item ? 'var(--fg)' : 'var(--border)'}`,
                }"
                @click="goToGridPage(item)"
              >
                {{ String(item).padStart(2, '0') }}
              </button>
            </template>

            <button
              type="button"
              :disabled="gridPage === totalGridPages"
              aria-label="Next projects page"
              class="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-30"
              style="border: 1px solid var(--border); color: var(--fg)"
              @click="goToGridPage(gridPage + 1)"
            >
              <ChevronRight class="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <!-- MODE B (Desktop Spotlight): Clean Editorial Stage + Simple Scalable Pagination Rail -->
      <div v-if="workViewMode === 'spotlight' && currentSpotlight" class="hidden lg:block">
        <Transition
          mode="out-in"
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 translate-y-1.5"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition duration-125 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-1.5"
        >
          <div
            :key="`${currentSpotlight.id}-${locale}`"
            class="grid items-center gap-10 py-8 lg:grid-cols-12"
          >
            <!-- Left Column (5 cols): Clean Editorial Summary & Hairline Metrics -->
            <div class="min-w-0 space-y-5 lg:col-span-5">
              <span
                class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[10.5px] font-semibold text-white"
                :style="{ backgroundColor: currentSpotlight.accentHex }"
              >
                <span>{{ currentSpotlight.number }}</span>
                <span>·</span>
                <span>{{ currentSpotlight.contextTag[locale] }}</span>
              </span>

              <div>
                <h3 class="text-3xl font-normal leading-[1.05] tracking-[-0.02em] xl:text-4xl" style="color: var(--fg)">
                  {{ currentSpotlight.title }}
                </h3>
                <p class="mt-2 font-mono-tech text-[11px] font-semibold" :style="{ color: currentSpotlight.accentHex }">
                  {{ currentSpotlight.role[locale] }}
                </p>
              </div>

              <p class="line-clamp-3 text-sm leading-[1.65]" style="color: var(--fg-muted)">
                {{ currentSpotlight.overview[locale] }}
              </p>

              <!-- Clean Architectural Hairline Metrics Strip (Zero card boxes) -->
              <div class="grid grid-cols-3 divide-x hairline-t hairline-b py-3.5" style="border-color: var(--border)">
                <div
                  v-for="(m, mIdx) in currentSpotlight.metrics"
                  :key="m.label.en"
                  class="min-w-0"
                  :class="mIdx === 0 ? 'pr-3' : mIdx === 1 ? 'px-3' : 'pl-3'"
                  style="border-color: var(--border)"
                >
                  <div class="truncate font-didone text-base font-semibold leading-tight tabular-nums" :style="{ color: currentSpotlight.accentHex }">
                    {{ m.value }}
                  </div>
                  <div class="mt-0.5 truncate font-mono-tech text-[9.5px]" style="color: var(--fg-muted)">
                    {{ m.label[locale] }}
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  class="pill-solid h-10 cursor-pointer px-5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
                  @click="openCase(currentSpotlight)"
                >
                  <span>{{ copy.projectsHint }}</span>
                  <ArrowRight class="h-3.5 w-3.5" />
                </button>

                <a
                  v-if="currentSpotlight.externalUrl"
                  :href="currentSpotlight.externalUrl"
                  target="_blank"
                  rel="noopener"
                  class="pill-outline h-10 px-4 font-mono-tech text-[10.5px] font-semibold uppercase tracking-wider"
                >
                  <span>{{ currentSpotlight.externalLabel }}</span>
                  <ExternalLink class="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <!-- Right Column (7 cols): Interactive Preview Frame -->
            <div class="min-w-0 lg:col-span-7">
              <div
                role="button"
                tabindex="0"
                class="card-surface group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:shadow-lg"
                :style="{
                  background: `radial-gradient(circle at 85% 15%, ${currentSpotlight.accentHex}16, var(--bg-card) 68%)`,
                }"
                @click="openCase(currentSpotlight)"
                @keydown.enter="openCase(currentSpotlight)"
              >
                <div class="flex h-full flex-col justify-between gap-3">
                  <div class="flex shrink-0 items-center justify-between gap-3">
                    <div class="flex items-center gap-2">
                      <span class="h-2.5 w-2.5 rounded-full" style="background-color: #E85A4F" />
                      <span class="h-2.5 w-2.5 rounded-full" style="background-color: #FBBF24" />
                      <span class="h-2.5 w-2.5 rounded-full" style="background-color: #059669" />
                      <span class="ml-2 font-mono-tech text-[11px] font-semibold" style="color: var(--fg-muted)">
                        {{ currentSpotlight.impactBadge[locale] }}
                      </span>
                    </div>
                    <ArrowUpRight
                      class="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      :style="{ color: currentSpotlight.accentHex }"
                    />
                  </div>

                  <div
                    v-if="spotlightImageSrc"
                    class="min-h-0 flex-1 overflow-hidden rounded-xl"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                  >
                    <img
                      :src="spotlightImageSrc"
                      :alt="currentSpotlight.title"
                      class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      @error="markImageBroken(currentSpotlight.id)"
                    />
                  </div>

                  <div v-else class="my-auto py-4">
                    <SpotlightPreviewPlate :project="currentSpotlight" :locale="locale" />
                  </div>

                  <div class="flex shrink-0 flex-wrap items-center gap-1.5 hairline-t pt-3.5">
                    <span
                      v-for="tech in currentSpotlight.stack"
                      :key="tech"
                      class="rounded-full px-2.5 py-0.5 font-mono-tech text-[10px]"
                      style="background-color: var(--bg-subtle); color: var(--fg-muted); border: 1px solid var(--border)"
                    >
                      {{ tech }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Transition>

        <!-- Simple, Scalable Spotlight Switcher & Capsule Pagination Rail -->
        <div
          v-if="filteredCases.length > 1"
          class="flex flex-wrap items-center justify-between gap-4 hairline-t pt-5"
        >
          <!-- Left: Prev / Next + Compact Index (plus direct jump select if > 6 projects) -->
          <div class="flex items-center gap-2.5">
            <button
              type="button"
              aria-label="Previous project"
              class="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-75"
              style="border: 1px solid var(--border); color: var(--fg)"
              @click="stepSpotlight(-1)"
            >
              <ChevronLeft class="h-4 w-4" />
            </button>

            <span class="min-w-[3.75rem] text-center font-mono-tech text-[11px] font-semibold tabular-nums" style="color: var(--fg)">
              {{ String(spotlightIdx + 1).padStart(2, '0') }} / {{ String(filteredCases.length).padStart(2, '0') }}
            </span>

            <button
              type="button"
              aria-label="Next project"
              class="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-75"
              style="border: 1px solid var(--border); color: var(--fg)"
              @click="stepSpotlight(1)"
            >
              <ChevronRight class="h-4 w-4" />
            </button>

            <select
              v-if="filteredCases.length > 6"
              :value="spotlightIdx"
              aria-label="Jump to project"
              class="ml-1 h-9 max-w-[200px] cursor-pointer rounded-full px-3 font-mono-tech text-[11px] focus:outline-none"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
              @change="spotlightIdx = Number(($event.target as HTMLSelectElement).value)"
            >
              <option
                v-for="(p, pIdx) in filteredCases"
                :key="`jump-${p.id}`"
                :value="pIdx"
              >
                {{ p.number }} · {{ p.title }}
              </option>
            </select>
          </div>

          <!-- Center: Minimal Interactive Capsule Dots (capped to max 7 visible slots) -->
          <div class="flex items-center gap-2" role="tablist" aria-label="Project selector">
            <div
              v-for="idx in visibleSpotlightIndices"
              :key="`cap-${filteredCases[idx]!.id}`"
              class="relative flex items-center"
            >
              <!-- Subtle Hover Title Tooltip -->
              <span
                v-if="hoveredDotIdx === idx"
                class="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-1 font-mono-tech text-[10px] font-medium shadow-md"
                style="background-color: var(--fg); color: var(--bg)"
              >
                {{ filteredCases[idx]!.number }} · {{ filteredCases[idx]!.title }}
              </span>

              <button
                type="button"
                role="tab"
                :aria-selected="spotlightIdx === idx"
                :aria-label="`${filteredCases[idx]!.number} ${filteredCases[idx]!.title}`"
                class="h-2 cursor-pointer rounded-full transition-all duration-300"
                :style="{
                  width: spotlightIdx === idx ? '28px' : '8px',
                  backgroundColor: spotlightIdx === idx ? filteredCases[idx]!.accentHex : 'var(--border-strong)',
                  opacity: spotlightIdx === idx ? 1 : 0.65,
                }"
                @mouseenter="hoveredDotIdx = idx"
                @mouseleave="hoveredDotIdx = null"
                @click="spotlightIdx = idx"
              />
            </div>
          </div>

          <!-- Right: Next Project Preview Link (1-click advance) -->
          <button
            v-if="nextSpotlight"
            type="button"
            class="group inline-flex cursor-pointer items-center gap-2 font-mono-tech text-[11px] transition-opacity hover:opacity-75"
            style="color: var(--fg-muted)"
            @click="stepSpotlight(1)"
          >
            <span class="uppercase tracking-wider">{{ locale === 'id' ? 'Berikutnya' : 'Next' }}:</span>
            <span class="max-w-[190px] truncate font-semibold" style="color: var(--fg)">
              {{ nextSpotlight.title }}
            </span>
            <ArrowRight
              class="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              :style="{ color: nextSpotlight.accentHex }"
            />
          </button>
        </div>
      </div>
    </div>

    <!-- Case Study Detail Modal (full context on click) -->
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
          @wheel.prevent
          @touchmove.prevent
        />
      </AnimatePresence>

      <AnimatePresence>
        <div
          v-if="expandedCase"
          :class="theme === 'daylight' ? 'surface-paper' : 'surface-obsidian'"
          class="fixed inset-0 z-[930] flex items-center justify-center overscroll-contain p-4 sm:p-6"
          @click.self="closeModal"
          @wheel.self.prevent
          @touchmove.self.prevent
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
            <div
              class="flex shrink-0 items-start justify-between gap-4 hairline-b px-5 py-4 sm:px-8 sm:py-5"
              :style="{
                background: `linear-gradient(135deg, ${expandedCase.accentHex}14, transparent 70%)`,
              }"
            >
              <div class="min-w-0">
                <span
                  class="inline-block rounded-full px-2.5 py-0.5 font-mono-tech text-[10.5px] font-bold text-white"
                  :style="{ backgroundColor: expandedCase.accentHex }"
                >
                  {{ expandedCase.number }} · {{ expandedCase.contextTag[locale] }}
                </span>
                <h3 class="mt-2 text-2xl font-medium leading-tight sm:text-3xl" style="color: var(--fg)">
                  {{ expandedCase.title }}
                </h3>
                <p class="mt-1 text-xs font-medium sm:text-sm" style="color: var(--fg-muted)">
                  {{ expandedCase.subtitle[locale] }}
                </p>
              </div>

              <button
                type="button"
                :aria-label="copy.modalClose"
                class="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-80"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border-strong); color: var(--fg)"
                @click="closeModal"
              >
                <X class="h-4 w-4" />
              </button>
            </div>

            <div class="modal-scroll flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-8 sm:py-6">
              <div
                v-if="expandedImageSrc"
                class="mb-5 aspect-[16/10] w-full overflow-hidden rounded-xl"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <img
                  :src="expandedImageSrc"
                  :alt="expandedCase.title"
                  class="h-full w-full object-cover"
                  @error="markImageBroken(expandedCase.id)"
                />
              </div>

              <div class="grid grid-cols-3 gap-2 sm:gap-3">
                <div
                  v-for="m in expandedCase.metrics"
                  :key="m.label.en"
                  class="rounded-xl p-3 sm:p-3.5"
                  :style="{ backgroundColor: `${expandedCase.accentHex}10`, border: `1px solid ${expandedCase.accentHex}30` }"
                >
                  <div class="font-didone text-base font-semibold tabular-nums sm:text-xl" :style="{ color: expandedCase.accentHex }">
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
                <div class="font-editorial mt-1 text-lg font-semibold" style="color: var(--fg)">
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
                    class="rounded-full px-3 py-1 font-mono-tech text-xs font-medium"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  >
                    {{ s }}
                  </span>
                </div>
              </div>

              <div v-if="expandedCase.externalUrl" class="mt-7 flex justify-end hairline-t pt-5">
                <a
                  :href="expandedCase.externalUrl"
                  target="_blank"
                  rel="noopener"
                  class="pill-outline h-9 px-4 font-mono-tech text-xs font-semibold"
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
