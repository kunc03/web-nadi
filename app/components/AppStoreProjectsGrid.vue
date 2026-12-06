<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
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
import type {
  ProjectCategory,
  ProjectCase,
} from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { content, locale, theme, workViewMode, expandedProjectId } = usePortfolioState()
const copy = computed(() => content.value.uiCopy[locale.value])
const projectsList = computed(() => content.value.projects)

const activeCategory = ref<ProjectCategory>('all')
const spotlightIdx = ref(0)

const categories: ProjectCategory[] = ['all', 'pm-systems', 'iot-mobile', 'data-ml']

const filteredCases = computed(() => {
  if (activeCategory.value === 'all') return projectsList.value
  return projectsList.value.filter((p) => p.category === activeCategory.value)
})

const currentSpotlight = computed<ProjectCase | undefined>(
  () => filteredCases.value[spotlightIdx.value] ?? filteredCases.value[0] ?? projectsList.value[0],
)

const expandedCase = computed<ProjectCase | null>(() => {
  if (!expandedProjectId.value) return null
  return projectsList.value.find((p) => p.id === expandedProjectId.value) ?? null
})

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

watch(activeCategory, () => {
  spotlightIdx.value = 0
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

// Data for Bespoke Live Preview Plates inside Spotlight & Cards
const aqiRegions = [
  { name: 'Kelapa Gading', pct: 98 },
  { name: 'Bunderan HI', pct: 95 },
  { name: 'Jagakarsa', pct: 92 },
  { name: 'Lubang Buaya', pct: 90 },
  { name: 'Kebon Jeruk', pct: 89 },
]

const pugoStages = ['SPL Submit', 'Supervisor Sign', 'HR Verification', 'Payroll Export']
const svmFeatures = ['Glucose', 'BMI', 'Age', 'Insulin', 'Blood Pressure', 'Pedigree', 'Skin', 'Pregnancies']
</script>

<template>
  <section id="work" class="relative hairline-t py-20 sm:py-28" style="background-color: var(--bg)">
    <div class="container-gallery">
      <!-- Top Architectural Rail (vandanar.design SELECTED WORK 01 / 05 + Filters) -->
      <div class="flex flex-col justify-between gap-5 hairline-b pb-6 lg:flex-row lg:items-end">
        <div>
          <div class="flex items-center gap-3">
            <span class="h-px w-8" style="background-color: var(--border-strong)" />
            <span class="editorial-label font-semibold" style="color: #2563EB">
              {{ copy.projectsEyebrow }}
            </span>
            <span
              class="rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
            >
              0{{ spotlightIdx + 1 }} / 0{{ filteredCases.length }}
            </span>
          </div>
          <h2 class="mt-3 text-3xl font-normal tracking-tight sm:text-4xl lg:text-[2.75rem]" style="color: var(--fg)">
            <span class="font-didone italic">{{ copy.projectsTitle }}</span>
          </h2>
          <p class="mt-2 max-w-2xl text-sm leading-relaxed sm:text-base" style="color: var(--fg-muted)">
            {{ copy.projectsSubtitle }}
          </p>
        </div>

        <!-- Uniform 36px Category Filters + View Mode Switch -->
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="flex flex-wrap items-center gap-1.5">
            <button
              v-for="cat in categories"
              :key="cat"
              type="button"
              class="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 font-mono-tech text-[11px] font-medium leading-none transition-colors"
              :style="{
                backgroundColor: activeCategory === cat ? 'var(--fg)' : 'transparent',
                color: activeCategory === cat ? 'var(--bg)' : 'var(--fg-muted)',
                border: `1px solid ${activeCategory === cat ? 'var(--fg)' : 'var(--border)'}`,
              }"
              @click="activeCategory = cat"
            >
              <span
                v-if="activeCategory === cat"
                class="h-1.5 w-1.5 rounded-full"
                style="background-color: #2563EB"
              />
              <span>{{ copy.filterLabels[cat] }}</span>
            </button>
          </div>

          <div
            class="hidden h-9 items-center rounded-full p-1 font-mono-tech text-[10.5px] font-semibold lg:inline-flex"
            style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
          >
            <button
              type="button"
              class="inline-flex h-full cursor-pointer items-center gap-1.5 rounded-full px-3 leading-none transition-colors"
              :style="{
                backgroundColor: workViewMode === 'spotlight' ? 'var(--fg)' : 'transparent',
                color: workViewMode === 'spotlight' ? 'var(--bg)' : 'var(--fg-muted)',
              }"
              @click="workViewMode = 'spotlight'"
            >
              <MonitorPlay class="h-3.5 w-3.5" />
              <span>Spotlight</span>
            </button>
            <button
              type="button"
              class="inline-flex h-full cursor-pointer items-center gap-1.5 rounded-full px-3 leading-none transition-colors"
              :style="{
                backgroundColor: workViewMode === 'grid' ? 'var(--fg)' : 'transparent',
                color: workViewMode === 'grid' ? 'var(--bg)' : 'var(--fg-muted)',
              }"
              @click="workViewMode = 'grid'"
            >
              <LayoutGrid class="h-3.5 w-3.5" />
              <span>{{ locale === 'en' ? `Grid (${projectsList.length})` : `Semua (${projectsList.length})` }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- DESKTOP MODE A (vandanar.design signature): Split Editorial Spotlight + 16:10 Live UI Mockup Stage -->
      <div v-if="workViewMode === 'spotlight' && currentSpotlight" class="hidden lg:block">
        <AnimatePresence mode="wait">
          <motion.div
            :key="`${currentSpotlight.id}-${locale}`"
            :initial="{ opacity: 0, y: 10 }"
            :animate="{ opacity: 1, y: 0 }"
            :exit="{ opacity: 0, y: -10 }"
            :transition="{ duration: 0.24 }"
            class="grid items-center gap-10 py-10 lg:grid-cols-12"
          >
            <!-- Left Column (5 cols): Editorial Narrative, HRD KPIs & Outcomes -->
            <div class="min-w-0 space-y-5 lg:col-span-5">
              <div class="flex flex-wrap items-center gap-2.5">
                <span
                  class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[10.5px] font-semibold text-white"
                  :style="{ backgroundColor: currentSpotlight.accentHex }"
                >
                  <span>{{ currentSpotlight.number }}</span>
                  <span>·</span>
                  <span>{{ currentSpotlight.contextTag[locale] }}</span>
                </span>

                <span
                  class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono-tech text-[10.5px] font-medium"
                  style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                >
                  <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: currentSpotlight.accentHex }" />
                  <span>{{ currentSpotlight.impactBadge[locale] }}</span>
                </span>
              </div>

              <div>
                <h3 class="text-4xl font-normal leading-[0.98] tracking-[-0.025em]" style="color: var(--fg)">
                  {{ currentSpotlight.title }}
                </h3>
                <p class="mt-2 font-mono-tech text-[11px] font-semibold" :style="{ color: currentSpotlight.accentHex }">
                  {{ currentSpotlight.role[locale] }}
                </p>
              </div>

              <p class="text-sm leading-[1.65]" style="color: var(--fg-muted)">
                {{ currentSpotlight.overview[locale] }}
              </p>

              <!-- 2 Top HRD Highlights Preview -->
              <ul class="space-y-1.5 hairline-t pt-3.5">
                <li
                  v-for="(item, hIdx) in currentSpotlight.highlights[locale].slice(0, 2)"
                  :key="hIdx"
                  class="flex items-start gap-2 text-xs leading-relaxed"
                  style="color: var(--fg)"
                >
                  <CheckCircle2 class="mt-0.5 h-3.5 w-3.5 shrink-0" :style="{ color: currentSpotlight.accentHex }" />
                  <span>{{ item }}</span>
                </li>
              </ul>

              <!-- 3-Column Metrics Strip -->
              <div class="grid grid-cols-3 gap-2.5">
                <div
                  v-for="m in currentSpotlight.metrics"
                  :key="m.label.en"
                  class="card-surface rounded-xl p-2.5"
                >
                  <div class="font-didone text-base font-medium leading-tight" :style="{ color: currentSpotlight.accentHex }">
                    {{ m.value }}
                  </div>
                  <div class="mt-0.5 font-mono-tech text-[9.5px]" style="color: var(--fg-muted)">
                    {{ m.label[locale] }}
                  </div>
                </div>
              </div>

              <!-- Uniform 40px Actions -->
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

                <div class="ml-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous project"
                    class="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-75"
                    style="border: 1px solid var(--border); color: var(--fg)"
                    @click="stepSpotlight(-1)"
                  >
                    <ChevronLeft class="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next project"
                    class="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-75"
                    style="border: 1px solid var(--border); color: var(--fg)"
                    @click="stepSpotlight(1)"
                  >
                    <ChevronRight class="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <!-- Right Column (7 cols): 16:10 Interactive Bespoke Preview Frame (vandanar.design media panel) -->
            <div class="min-w-0 lg:col-span-7">
              <div
                role="button"
                tabindex="0"
                class="card-surface group relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:shadow-xl"
                :style="{
                  background: `radial-gradient(circle at 85% 15%, ${currentSpotlight.accentHex}1c, var(--bg-card) 68%)`,
                }"
                @click="openCase(currentSpotlight)"
                @keydown.enter="openCase(currentSpotlight)"
              >
                <div class="flex h-full flex-col justify-between">
                  <!-- Mockup Top Bar -->
                  <div class="flex items-center justify-between gap-3">
                    <div class="flex items-center gap-2">
                      <span class="h-2.5 w-2.5 rounded-full" style="background-color: #E85A4F" />
                      <span class="h-2.5 w-2.5 rounded-full" style="background-color: #FBBF24" />
                      <span class="h-2.5 w-2.5 rounded-full" style="background-color: #059669" />
                      <span class="ml-2 font-mono-tech text-[11px] font-semibold" style="color: var(--fg-muted)">
                        {{ currentSpotlight.subtitle[locale] }}
                      </span>
                    </div>
                    <ArrowUpRight
                      class="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      :style="{ color: currentSpotlight.accentHex }"
                    />
                  </div>

                  <!-- Bespoke Visual Artifact Per Project -->
                  <div class="my-auto py-4">
                    <!-- 01 PUGO SPL UI Flow -->
                    <div v-if="currentSpotlight.preview === 'pugo'" class="space-y-4">
                      <div class="grid grid-cols-4 gap-3">
                        <div
                          v-for="(st, sIdx) in pugoStages"
                          :key="st"
                          class="rounded-xl p-3.5"
                          style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                        >
                          <div class="font-mono-tech text-[10px] font-bold" style="color: #2563EB">
                            STAGE 0{{ sIdx + 1 }}
                          </div>
                          <div class="mt-1 text-sm font-semibold" style="color: var(--fg)">{{ st }}</div>
                          <div class="mt-3 h-1.5 w-full overflow-hidden rounded-full" style="background-color: var(--border)">
                            <div class="h-full rounded-full" :style="{ width: `${25 * (sIdx + 1)}%`, backgroundColor: '#2563EB' }" />
                          </div>
                        </div>
                      </div>
                      <div class="flex items-center justify-between rounded-xl px-4 py-3" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
                        <span class="font-mono-tech text-xs" style="color: var(--fg)">PT. Pura Barutama Paper Mill 3 · Relational ERD + MySQL + Jira Kanban</span>
                        <span class="rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-white" style="background-color: #059669">Zero Manual SPL Errors</span>
                      </div>
                    </div>

                    <!-- 02 AquaSense IoT Telemetry -->
                    <div v-else-if="currentSpotlight.preview === 'aquasense'" class="grid grid-cols-2 gap-4">
                      <div class="rounded-xl p-4" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
                        <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">pH Sensor Readout</div>
                        <div class="font-didone mt-1 text-4xl italic" style="color: #0891B2">7.2 <span class="text-lg not-italic">Normal</span></div>
                        <div class="mt-3 h-2 w-full rounded-full" style="background-color: var(--border)">
                          <div class="h-full w-3/4 rounded-full" style="background-color: #0891B2" />
                        </div>
                      </div>
                      <div class="rounded-xl p-4" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
                        <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Turbidity &amp; Level</div>
                        <div class="font-didone mt-1 text-4xl italic" style="color: #059669">5 NTU · 75%</div>
                        <div class="mt-3 font-mono-tech text-[11px]" style="color: var(--fg-muted)">
                          Arduino Uno + ESP8266 WiFi → Cloud Sync
                        </div>
                      </div>
                    </div>

                    <!-- 03 BeautyBank Kotlin + Firebase -->
                    <div v-else-if="currentSpotlight.preview === 'beautybank'" class="grid grid-cols-2 gap-4">
                      <div class="rounded-xl p-4" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
                        <div class="flex items-center justify-between">
                          <span class="rounded px-2 py-0.5 font-mono-tech text-[10px] font-bold text-white" style="background-color: #E11D48">OUR PRODUCT</span>
                          <span class="font-mono-tech text-[10px]" style="color: var(--emerald)">● Firebase Sync</span>
                        </div>
                        <div class="mt-3 text-lg font-semibold" style="color: var(--fg)">Serum &amp; Lip Tint Catalog</div>
                        <div class="mt-2 flex items-center justify-between font-mono-tech text-xs" style="color: var(--fg-muted)">
                          <span>Rp 62.100</span>
                          <span class="rounded px-2 py-0.5" style="border: 1px solid var(--border)">− &nbsp;1&nbsp; +</span>
                        </div>
                      </div>
                      <div class="flex flex-col justify-between rounded-xl p-4" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
                        <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Architecture Stack</div>
                        <div class="text-base font-medium" style="color: var(--fg)">Kotlin · Android Studio · Realtime JSON</div>
                        <div class="font-mono-tech text-[11px]" style="color: #E11D48">Instant inventory mutation sync</div>
                      </div>
                    </div>

                    <!-- 04 Jakarta AQI Random Forest -->
                    <div v-else-if="currentSpotlight.preview === 'aqi'" class="space-y-3">
                      <div
                        v-for="reg in aqiRegions"
                        :key="reg.name"
                        class="flex items-center gap-3 font-mono-tech text-xs"
                      >
                        <span class="w-32 shrink-0" style="color: var(--fg)">{{ reg.name }}</span>
                        <div class="h-2.5 flex-1 overflow-hidden rounded-full" style="background-color: var(--border)">
                          <div class="h-full rounded-full" :style="{ width: `${reg.pct}%`, backgroundColor: '#059669' }" />
                        </div>
                        <span class="w-12 text-right font-semibold" style="color: #059669">{{ reg.pct }}%</span>
                      </div>
                    </div>

                    <!-- 05 Predict Diabetes SVM -->
                    <div v-else-if="currentSpotlight.preview === 'diabetes'" class="space-y-4">
                      <div class="flex flex-wrap gap-2">
                        <span
                          v-for="feat in svmFeatures"
                          :key="feat"
                          class="rounded-full px-3 py-1 font-mono-tech text-[11px]"
                          style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                        >
                          {{ feat }}
                        </span>
                      </div>
                      <div class="flex items-center justify-between rounded-xl p-4" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
                        <div>
                          <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">SVM Kernel Classification</div>
                          <div class="font-didone text-2xl italic" style="color: #D97706">8 Clinical Determinants → Live Streamlit App</div>
                        </div>
                      </div>
                    </div>

                    <!-- Generic Custom Project Preview Plate (for Admin-created or custom projects) -->
                    <div v-else class="space-y-4">
                      <div class="grid grid-cols-3 gap-3">
                        <div
                          v-for="(m, mIdx) in currentSpotlight.metrics"
                          :key="`gen-m-${mIdx}`"
                          class="rounded-xl p-4"
                          style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                        >
                          <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
                            {{ m.label[locale] }}
                          </div>
                          <div class="font-didone mt-1.5 text-2xl italic" :style="{ color: currentSpotlight.accentHex }">
                            {{ m.value }}
                          </div>
                        </div>
                      </div>
                      <div
                        class="rounded-xl p-4"
                        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                      >
                        <div class="font-mono-tech text-[10px] uppercase" :style="{ color: currentSpotlight.accentHex }">
                          {{ currentSpotlight.highlightsTitle[locale] }}
                        </div>
                        <div class="mt-1.5 text-sm font-medium leading-relaxed" style="color: var(--fg)">
                          {{ currentSpotlight.highlights[locale][0] ?? currentSpotlight.overview[locale] }}
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Mockup Bottom Stack Strip -->
                  <div class="flex flex-wrap items-center justify-between gap-2 hairline-t pt-4">
                    <div class="flex flex-wrap gap-1.5">
                      <span
                        v-for="tech in currentSpotlight.stack"
                        :key="tech"
                        class="rounded-full px-2.5 py-0.5 font-mono-tech text-[10px]"
                        style="background-color: var(--bg-subtle); color: var(--fg-muted); border: 1px solid var(--border)"
                      >
                        {{ tech }}
                      </span>
                    </div>
                    <span class="font-mono-tech text-[10px] font-semibold uppercase tracking-wider" :style="{ color: currentSpotlight.accentHex }">
                      Click to expand details &rarr;
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        <!-- Bottom Tabbed Hairline Index Bar (vandanar.design .w-index motif) -->
        <div
          class="grid gap-3 hairline-t pt-5"
          :class="
            filteredCases.length === 1
              ? 'grid-cols-1 max-w-xs'
              : filteredCases.length === 2
                ? 'grid-cols-2 max-w-2xl'
                : filteredCases.length === 3
                  ? 'grid-cols-3'
                  : filteredCases.length === 4
                    ? 'grid-cols-4'
                    : 'grid-cols-5'
          "
        >
          <button
            v-for="(p, pIdx) in filteredCases"
            :key="`idx-tab-${p.id}`"
            type="button"
            class="group relative cursor-pointer pt-3 text-left transition-opacity"
            :class="spotlightIdx === pIdx ? 'opacity-100' : 'opacity-55 hover:opacity-90'"
            @click="spotlightIdx = pIdx"
          >
            <span
              class="absolute inset-x-0 top-0 h-[2px] transition-all duration-300"
              :style="{
                backgroundColor: p.accentHex,
                transform: spotlightIdx === pIdx ? 'scaleX(1)' : 'scaleX(0)',
                transformOrigin: 'left center',
              }"
            />
            <div class="font-mono-tech text-[10px] font-bold" :style="{ color: p.accentHex }">
              {{ p.number }} · {{ p.metrics[0]?.value }}
            </div>
            <div class="mt-0.5 truncate text-sm font-medium" style="color: var(--fg)">
              {{ p.title }}
            </div>
          </button>
        </div>
      </div>

      <!-- MODE B (Desktop Grid Toggle OR Mobile < 1024px): Clean Uniform Architectural Cards (1px borders, uniform title heights) -->
      <div
        :class="
          workViewMode === 'grid'
            ? 'mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3'
            : 'mt-8 grid gap-5 md:grid-cols-2 lg:hidden'
        "
      >
        <div
          v-for="project in filteredCases"
          :key="`card-${project.id}`"
          role="button"
          tabindex="0"
          class="card-surface group flex h-full min-w-0 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
          @click="openCase(project)"
          @keydown.enter="openCase(project)"
        >
          <div>
            <!-- 16:10 Mini Preview Plate -->
            <div
              class="relative flex h-28 w-full flex-col justify-between overflow-hidden rounded-xl p-3.5"
              :style="{
                background: `linear-gradient(135deg, ${project.accentHex}1c, var(--bg-subtle) 78%)`,
                border: `1px solid ${project.accentHex}28`,
              }"
            >
              <div class="flex min-w-0 items-center justify-between gap-2">
                <span
                  class="inline-flex h-6 min-w-0 items-center truncate rounded-full px-2.5 font-mono-tech text-[10px] font-bold leading-none text-white"
                  :style="{ backgroundColor: project.accentHex }"
                >
                  {{ project.number }} · {{ project.contextTag[locale] }}
                </span>
                <ArrowUpRight
                  class="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  :style="{ color: project.accentHex }"
                />
              </div>

              <div
                class="flex items-baseline justify-between gap-2 rounded-lg px-2.5 py-1.5"
                style="background-color: var(--bg-card); border: 1px solid var(--border)"
              >
                <span class="font-didone text-base font-medium leading-none" :style="{ color: project.accentHex }">
                  {{ project.metrics[0]?.value }}
                </span>
                <span class="font-mono-tech text-[10px] leading-none" style="color: var(--fg-muted)">
                  {{ project.metrics[1]?.value }}
                </span>
              </div>
            </div>

            <!-- Uniform Card Title Height + Role Height -->
            <h3 class="mt-4 flex min-h-[2.75rem] items-start text-lg font-medium leading-[1.25]" style="color: var(--fg)">
              {{ project.title }}
            </h3>
            <p class="mt-1 min-h-[2.2rem] font-mono-tech text-[10.5px] font-semibold leading-snug" :style="{ color: project.accentHex }">
              {{ project.role[locale] }}
            </p>
            <p class="mt-2 line-clamp-3 text-xs leading-[1.55]" style="color: var(--fg-muted)">
              {{ project.overview[locale] }}
            </p>
          </div>

          <div class="mt-4 flex flex-wrap items-center justify-between gap-2 hairline-t pt-3">
            <div class="flex flex-wrap gap-1">
              <span
                v-for="tech in project.stack.slice(0, 3)"
                :key="tech"
                class="rounded-full px-2 py-0.5 font-mono-tech text-[9.5px]"
                style="background-color: var(--bg-subtle); color: var(--fg-muted); border: 1px solid var(--border)"
              >
                {{ tech }}
              </span>
            </div>
            <span class="font-mono-tech text-[10.5px] font-semibold" :style="{ color: project.accentHex }">
              {{ copy.projectsHint }} &rarr;
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Accessible Case Study Detail Modal (adapts cleanly to Light/Obsidian theme) -->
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
          :class="theme === 'daylight' ? 'surface-paper' : 'surface-obsidian'"
          class="fixed inset-0 z-[930] flex items-center justify-center p-4 sm:p-6"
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

            <div class="modal-scroll flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
              <div class="grid grid-cols-3 gap-2 sm:gap-3">
                <div
                  v-for="m in expandedCase.metrics"
                  :key="m.label.en"
                  class="rounded-xl p-3 sm:p-3.5"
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
