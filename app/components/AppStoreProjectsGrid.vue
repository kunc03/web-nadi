<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { X, ArrowUpRight, CheckCircle2, ExternalLink, Layers, LayoutGrid, List } from 'lucide-vue-next'
import {
  projectsData,
  uiCopy,
  type ProjectCategory,
  type ProjectCase,
} from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale, projectViewMode, modalReturning } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const activeCategory = ref<ProjectCategory>('all')
const expandedCase = ref<ProjectCase | null>(null)
const returningCaseId = ref<string | null>(null)
let returnTimer: ReturnType<typeof setTimeout> | null = null

const categories: ProjectCategory[] = ['all', 'pm-systems', 'iot-mobile', 'data-ml']

const filteredCases = computed(() => {
  if (activeCategory.value === 'all') return projectsData
  return projectsData.filter((p) => p.category === activeCategory.value)
})

const openCase = (project: ProjectCase) => {
  if (returnTimer) clearTimeout(returnTimer)
  returningCaseId.value = null
  modalReturning.value = false
  expandedCase.value = project
}

const closeModal = () => {
  const closingId = expandedCase.value?.id ?? null
  returningCaseId.value = closingId
  modalReturning.value = Boolean(closingId && projectViewMode.value === 'cards')
  expandedCase.value = null
  if (returnTimer) clearTimeout(returnTimer)
  returnTimer = setTimeout(() => {
    returningCaseId.value = null
    modalReturning.value = false
  }, 550)
}

const handleCardLayoutComplete = (id: string) => {
  if (!expandedCase.value && returningCaseId.value === id) {
    returningCaseId.value = null
    modalReturning.value = false
    if (returnTimer) clearTimeout(returnTimer)
  }
}

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && expandedCase.value) closeModal()
}

watch(expandedCase, (val) => {
  if (import.meta.client) {
    document.body.style.overflow = val ? 'hidden' : ''
  }
})

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown)
  if (returnTimer) clearTimeout(returnTimer)
  modalReturning.value = false
  if (import.meta.client) document.body.style.overflow = ''
})
</script>

<template>
  <section id="projects" class="relative py-16 sm:py-24">
    <div class="mx-auto max-w-6xl px-4 sm:px-8">
      <!-- Top Rail: Section Index Label + Gallery/Index Toggle (siman.li motif) -->
      <div class="flex flex-wrap items-center justify-between gap-4 border-b pb-4" style="border-color: var(--border)">
        <span class="editorial-label font-semibold" style="color: #2563EB">
          {{ copy.projectsEyebrow }}
        </span>

        <!-- Gallery / Index View Toggle (Uniform 36px h-9 Height) -->
        <div
          class="inline-flex h-9 items-center rounded-lg p-1 font-mono-tech text-[11px] font-semibold"
          style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
        >
          <button
            type="button"
            class="inline-flex h-full cursor-pointer items-center gap-1.5 rounded-md px-2.5 leading-none transition-colors"
            :style="{
              backgroundColor: projectViewMode === 'cards' ? '#2563EB' : 'transparent',
              color: projectViewMode === 'cards' ? '#ffffff' : 'var(--fg-muted)',
            }"
            @click="projectViewMode = 'cards'"
          >
            <LayoutGrid class="h-3.5 w-3.5" />
            <span>{{ locale === 'en' ? 'Gallery' : 'Galeri' }}</span>
          </button>
          <button
            type="button"
            class="inline-flex h-full cursor-pointer items-center gap-1.5 rounded-md px-2.5 leading-none transition-colors"
            :style="{
              backgroundColor: projectViewMode === 'index' ? '#13222E' : 'transparent',
              color: projectViewMode === 'index' ? '#ffffff' : 'var(--fg-muted)',
            }"
            @click="projectViewMode = 'index'"
          >
            <List class="h-3.5 w-3.5" />
            <span>{{ locale === 'en' ? 'Index' : 'Indeks' }}</span>
          </button>
        </div>
      </div>

      <!-- Editorial Headline & Category Filters -->
      <div class="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <motion.div
          :initial="{ opacity: 0, y: 16 }"
          :while-in-view="{ opacity: 1, y: 0 }"
          :in-view-options="{ once: true, amount: 0.25 }"
          class="max-w-xl"
        >
          <h2 class="font-didone text-3xl font-normal tracking-tight sm:text-[2.65rem]" style="color: var(--fg)">
            <span class="italic">{{ copy.projectsTitle }}</span>
          </h2>
          <p class="font-editorial mt-3 text-base leading-relaxed sm:text-lg" style="color: var(--fg-muted)">
            {{ copy.projectsSubtitle }}
          </p>
        </motion.div>

        <!-- Category Tabs with Colorful Shared Pill (Uniform 36px h-9 Desktop) -->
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

      <!-- MODE 1: Colorful Bento Gallery Cards (Motion Demo #5) -->
      <motion.div
        v-if="projectViewMode === 'cards'"
        layout
        :style="{
          position: 'relative',
          zIndex: returningCaseId ? 90 : undefined,
        }"
        class="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          <motion.div
            v-for="(project, idx) in filteredCases"
            :key="project.id"
            layout
            :layout-id="`case-${project.id}`"
            :initial="{ opacity: 0, y: 18, scale: 0.97 }"
            :animate="{
              opacity: expandedCase?.id === project.id ? 0 : 1,
              y: 0,
              scale: 1,
            }"
            :exit="{ opacity: 0, scale: 0.95 }"
            :while-hover="expandedCase || returningCaseId ? undefined : { y: -5 }"
            :transition="{
              layout: { type: 'spring', stiffness: 320, damping: 28 },
              opacity:
                returningCaseId === project.id
                  ? { duration: 0, delay: 0 }
                  : expandedCase?.id === project.id
                    ? { duration: 0.08, delay: 0 }
                    : { duration: 0.25, delay: idx * 0.025 },
              default: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
            }"
            :on-layout-animation-complete="() => handleCardLayoutComplete(project.id)"
            :style="{
              zIndex: returningCaseId === project.id ? 90 : 1,
              position: 'relative',
            }"
            class="card-surface group flex h-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-xl p-4 shadow-sm transition-shadow hover:shadow-xl sm:p-5"
            :class="idx === 0 && activeCategory === 'all' ? 'md:col-span-2 lg:col-span-2' : ''"
            @click="openCase(project)"
          >
            <div>
              <!-- Vibrant Pastel Wash Telemetry Plate -->
              <div
                class="relative flex h-40 w-full flex-col justify-between overflow-hidden rounded-lg p-4"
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
                  <ArrowUpRight class="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" :style="{ color: project.accentHex }" />
                </div>

                <!-- Mini-Widgets -->
                <div v-if="project.preview === 'pugo'" class="grid grid-cols-3 gap-2">
                  <div
                    v-for="row in [
                      { name: 'SPL #204', status: 'Approved' },
                      { name: 'SPL #205', status: 'Tier-2 OK' },
                      { name: 'SPL #206', status: 'Synced' },
                    ]"
                    :key="row.name"
                    class="rounded-md p-2.5"
                    style="background-color: var(--bg-card); border: 1px solid var(--border)"
                  >
                    <div class="font-mono-tech text-[10px] font-bold" style="color: var(--fg)">{{ row.name }}</div>
                    <div class="mt-1 font-mono-tech text-[9px] font-semibold" style="color: var(--emerald)">{{ row.status }}</div>
                  </div>
                </div>

                <div v-else-if="project.preview === 'aquasense'" class="grid grid-cols-4 gap-1.5">
                  <div
                    v-for="sensor in [
                      { label: 'pH', val: '7.2' },
                      { label: 'NTU', val: '5' },
                      { label: 'Hum', val: '20%' },
                      { label: 'Lvl', val: '75%' },
                    ]"
                    :key="sensor.label"
                    class="rounded-md p-2 text-center"
                    style="background-color: var(--bg-card); border: 1px solid var(--border)"
                  >
                    <div class="font-mono-tech text-[9px]" style="color: var(--fg-muted)">{{ sensor.label }}</div>
                    <div class="font-didone mt-0.5 text-sm font-medium" :style="{ color: project.accentHex }">{{ sensor.val }}</div>
                  </div>
                </div>

                <div
                  v-else-if="project.preview === 'beautybank'"
                  class="flex items-center justify-between gap-3 rounded-md p-3"
                  style="background-color: var(--bg-card); border: 1px solid var(--border)"
                >
                  <div>
                    <div class="font-editorial text-sm font-semibold" style="color: var(--fg)">Lip Tint Catalog</div>
                    <div class="font-mono-tech text-[10px]" :style="{ color: project.accentHex }">Rp62.100 · Kotlin Sync</div>
                  </div>
                  <div class="flex items-center gap-1.5 font-mono-tech text-xs font-bold" style="color: var(--fg)">
                    <span class="rounded px-1.5 py-0.5" style="background-color: var(--bg-subtle)">-</span>
                    <span>1</span>
                    <span class="rounded px-1.5 py-0.5 text-white" :style="{ backgroundColor: project.accentHex }">+</span>
                  </div>
                </div>

                <div v-else-if="project.preview === 'aqi'" class="space-y-1.5">
                  <div class="flex justify-between font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                    <span>Kelapa Gading F1</span>
                    <span class="font-bold" style="color: var(--emerald)">0.98 (98%)</span>
                  </div>
                  <div class="h-2 overflow-hidden rounded-full" style="background-color: var(--bg-card)">
                    <div class="h-full w-[98%] rounded-full" :style="{ backgroundColor: project.accentHex }" />
                  </div>
                  <div class="font-mono-tech text-[9px]" style="color: var(--fg-muted)">
                    5 Jakarta Regions · O3 · NO2 · PM10
                  </div>
                </div>

                <div
                  v-else
                  class="flex items-end gap-1.5 rounded-md p-2.5"
                  style="background-color: var(--bg-card); border: 1px solid var(--border)"
                >
                  <div
                    v-for="(h, bIdx) in ['38%', '64%', '82%', '56%', '92%', '70%']"
                    :key="bIdx"
                    class="flex h-10 flex-1 items-end"
                  >
                    <div class="w-full rounded-t" :style="{ height: h, backgroundColor: project.accentHex, opacity: 0.85 }" />
                  </div>
                  <span class="ml-2 font-mono-tech text-[10px] font-bold" :style="{ color: project.accentHex }">SVM App</span>
                </div>
              </div>

              <!-- Serif Title & Role (Uniform Fixed Heights Across Row) -->
              <h3 class="font-editorial mt-4 flex min-h-[2rem] items-center text-[1.35rem] font-medium leading-[1.25] lg:text-[1.4rem]" style="color: var(--fg)">
                {{ project.title }}
              </h3>
              <p class="mt-1 min-h-[2.25rem] font-mono-tech text-[11px] font-semibold leading-[1.45]" :style="{ color: project.accentHex }">
                {{ project.role[locale] }}
              </p>
              <p class="mt-2 line-clamp-3 text-sm leading-relaxed" style="color: var(--fg-muted)">
                {{ project.overview[locale] }}
              </p>
            </div>

            <div class="mt-5 border-t pt-3.5" style="border-color: var(--border)">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap gap-1.5">
                  <span
                    v-for="tech in project.stack.slice(0, 3)"
                    :key="tech"
                    class="rounded px-2 py-0.5 font-mono-tech text-[10px]"
                    style="background-color: var(--bg-subtle); color: var(--fg-muted); border: 1px solid var(--border)"
                  >
                    {{ tech }}
                  </span>
                </div>
                <span class="font-mono-tech text-[11px] font-semibold" :style="{ color: project.accentHex }">
                  {{ copy.projectsHint }} &rarr;
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      <!-- MODE 2: Crisp Hairline Editorial Index Ledger (inspired by siman.li Index view) -->
      <div v-else class="mt-10 border-t" style="border-color: var(--border)">
        <button
          v-for="project in filteredCases"
          :key="`idx-${project.id}`"
          type="button"
          class="group flex w-full cursor-pointer flex-wrap items-center justify-between gap-4 border-b py-5 text-left transition-colors hover:bg-black/[0.02]"
          style="border-color: var(--border)"
          @click="openCase(project)"
        >
          <div class="flex min-w-0 items-center gap-4">
            <span
              class="flex h-8 w-8 shrink-0 items-center justify-center rounded-md font-mono-tech text-xs font-bold text-white"
              :style="{ backgroundColor: project.accentHex }"
            >
              {{ project.number }}
            </span>
            <div class="min-w-0">
              <div class="font-editorial text-2xl leading-tight transition-all group-hover:italic sm:text-[1.75rem]" style="color: var(--fg)">
                {{ project.title }}
              </div>
              <div class="mt-0.5 font-mono-tech text-[11px]" style="color: var(--fg-muted)">
                {{ project.role[locale] }}
              </div>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <span
              class="rounded-full px-3 py-1 font-mono-tech text-[11px] font-semibold"
              :style="{ backgroundColor: `${project.accentHex}16`, color: project.accentHex }"
            >
              {{ project.metrics[0]?.value }}
            </span>
            <ArrowUpRight class="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" :style="{ color: project.accentHex }" />
          </div>
        </button>
      </div>
    </div>

    <!-- App-Store Shared Element Expanded Modal -->
    <Teleport to="body">
      <AnimatePresence>
        <motion.div
          v-if="expandedCase"
          key="nadia-case-backdrop"
          :initial="{ opacity: 0 }"
          :animate="{ opacity: 1 }"
          :exit="{ opacity: 0 }"
          :transition="{ duration: 0.18 }"
          class="fixed inset-0 z-[70] bg-slate-950/65 backdrop-blur-md"
          @click="closeModal"
        />
      </AnimatePresence>

      <div
        v-if="expandedCase"
        class="surface-paper fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6"
        @click.self="closeModal"
      >
        <motion.div
          :key="`expanded-${expandedCase.id}`"
          :layout-id="projectViewMode === 'cards' ? `case-${expandedCase.id}` : undefined"
          :initial="projectViewMode === 'index' ? { opacity: 0, scale: 0.95, y: 12 } : undefined"
          :animate="projectViewMode === 'index' ? { opacity: 1, scale: 1, y: 0 } : undefined"
          :transition="{ layout: { type: 'spring', stiffness: 320, damping: 28 }, duration: 0.25 }"
          role="dialog"
          aria-modal="true"
          class="card-surface relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl shadow-2xl"
        >
          <!-- Fixed Modal Header (organic pastel wash instead of harsh default top border) -->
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

          <!-- Inner Scrollable Body -->
          <div class="modal-scroll flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
            <!-- Metrics Strip -->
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

            <!-- Role & Overview -->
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

            <!-- Contributions / Findings -->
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

            <!-- Stack -->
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

            <!-- External Project URL -->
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
    </Teleport>
  </section>
</template>
