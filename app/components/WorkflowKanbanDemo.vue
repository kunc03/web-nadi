<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { CheckCircle2, Kanban, ArrowRight } from 'lucide-vue-next'
import { kanbanSteps, uiCopy, type KanbanStep } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const activeStepIdx = ref(0)
const currentStep = computed<KanbanStep>(() => kanbanSteps[activeStepIdx.value] ?? kanbanSteps[0]!)
const sliderBarRef = ref<HTMLElement | null>(null)
const isScrubbing = ref(false)

const updateFromPointer = (clientX: number) => {
  const el = sliderBarRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  const idx = Math.min(kanbanSteps.length - 1, Math.floor(ratio * kanbanSteps.length))
  activeStepIdx.value = idx
}

const onPointerDown = (e: PointerEvent) => {
  isScrubbing.value = true
  updateFromPointer(e.clientX)
}

const onPointerMove = (e: PointerEvent) => {
  if (!isScrubbing.value) return
  updateFromPointer(e.clientX)
}

const onPointerUp = () => {
  isScrubbing.value = false
}
</script>

<template>
  <section id="workflow" class="relative pt-12 pb-16 sm:pt-16 sm:pb-24">
    <div class="mx-auto max-w-6xl px-4 sm:px-8">
      <!-- Seam-Bridging Editorial Summary Plaque (straddles Espresso -> Ivory boundary) -->
      <div
        class="relative z-10 -mt-20 mb-14 p-5 sm:-mt-24 sm:p-7"
        style="background-color: var(--bg-card); border: 1px solid var(--border-strong)"
      >
        <div class="grid gap-6 md:grid-cols-12 md:items-center">
          <div class="min-w-0 md:col-span-7">
            <p class="font-editorial text-base leading-relaxed sm:text-lg" style="color: var(--fg)">
              <span class="uppercase tracking-[0.06em] font-medium">
                {{
                  locale === 'en'
                    ? 'From factory floor bottlenecks to machine learning accuracy — '
                    : 'Dari alur pabrik hingga akurasi machine learning — '
                }}
              </span>
              <span style="color: var(--fg-muted)">
                {{
                  locale === 'en'
                    ? 'structuring stakeholder requirements, relational ERDs, Jira sprints, and quantitative evaluation into software teams rely on.'
                    : 'merangkum kebutuhan stakeholder, desain ERD relasional, sprint Jira, dan evaluasi data menjadi sistem yang siap dipakai tim.'
                }}
              </span>
            </p>
          </div>

          <div class="grid grid-cols-3 gap-3 border-t pt-4 md:col-span-5 md:border-t-0 md:border-l md:pt-0 md:pl-6" style="border-color: var(--border)">
            <div>
              <div class="font-didone text-2xl sm:text-3xl" style="color: var(--fg)">05</div>
              <div class="editorial-label mt-0.5 text-[10px]" style="color: var(--fg-muted)">
                {{ locale === 'en' ? 'Case Studies' : 'Studi Kasus' }}
              </div>
            </div>
            <div>
              <div class="font-didone text-2xl sm:text-3xl" style="color: var(--acc)">98%</div>
              <div class="editorial-label mt-0.5 text-[10px]" style="color: var(--fg-muted)">
                Random Forest F1
              </div>
            </div>
            <div>
              <div class="font-didone text-2xl sm:text-3xl" style="color: var(--fg)">Jira</div>
              <div class="editorial-label mt-0.5 text-[10px]" style="color: var(--fg-muted)">
                Kanban · ERD
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Delivery Workflow Header -->
      <motion.div
        :initial="{ opacity: 0, y: 16 }"
        :while-in-view="{ opacity: 1, y: 0 }"
        :in-view-options="{ once: true, amount: 0.25 }"
        class="max-w-2xl"
      >
        <div class="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <h2 class="font-editorial text-3xl italic tracking-tight sm:text-4xl" style="color: var(--fg)">
            {{ copy.workflowTitle }}
          </h2>
          <span class="editorial-label" style="color: var(--acc)">
            {{ copy.workflowEyebrow }}
          </span>
        </div>
        <p class="font-editorial mt-3 text-base leading-relaxed sm:text-lg" style="color: var(--fg-muted)">
          {{ copy.workflowSubtitle }}
        </p>
      </motion.div>

      <!-- Architectural Kanban Simulator Panel (Motion Demo #4) -->
      <div class="card-surface mt-8 p-5 sm:p-7">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="editorial-label text-[11px]" style="color: var(--fg-muted)">
            {{ copy.scrubberLabel }}
          </span>
          <span class="font-mono-tech text-xs font-semibold" style="color: var(--acc-bright)">
            {{ currentStep.pct }}% · {{ currentStep.column[locale] }}
          </span>
        </div>

        <!-- Elastic Interactive Slider Track -->
        <div
          ref="sliderBarRef"
          class="relative mt-4 h-10 w-full cursor-pointer overflow-hidden select-none"
          style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointerleave="onPointerUp"
        >
          <motion.div
            :animate="{
              width: `${currentStep.pct}%`,
              scaleY: isScrubbing ? 1.04 : 1,
            }"
            :transition="{ type: 'spring', stiffness: 320, damping: 28 }"
            class="h-full"
            style="background: linear-gradient(90deg, var(--acc), var(--fg))"
          />
          <div class="pointer-events-none absolute inset-0 grid grid-cols-4 items-center px-2 sm:px-3">
            <span
              v-for="(s, idx) in kanbanSteps"
              :key="s.id"
              class="truncate text-center font-mono-tech text-[11px] font-semibold transition-colors sm:text-xs"
              :style="{ color: idx <= activeStepIdx ? 'var(--acc-contrast)' : 'var(--fg-muted)' }"
            >
              <span class="sm:hidden">0{{ idx + 1 }}</span>
              <span class="hidden sm:inline">{{ s.column[locale] }}</span>
            </span>
          </div>
        </div>

        <!-- 4-Column Live Kanban Board with layoutId Card Jumper (Motion Demo #4B) -->
        <div class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="(col, colIdx) in kanbanSteps"
            :key="col.id"
            role="button"
            tabindex="0"
            class="relative flex min-h-[112px] cursor-pointer flex-col justify-between p-3.5 transition-colors sm:min-h-[168px]"
            :style="{
              backgroundColor: activeStepIdx === colIdx ? 'var(--acc-soft)' : 'var(--bg-subtle)',
              border: activeStepIdx === colIdx ? '1px solid var(--border-strong)' : '1px solid var(--border)',
            }"
            @click="activeStepIdx = colIdx"
            @keydown.enter="activeStepIdx = colIdx"
          >
            <div class="flex items-center justify-between">
              <span class="font-mono-tech text-[10px] font-bold uppercase" style="color: var(--fg-muted)">
                {{ col.column[locale] }}
              </span>
              <Kanban class="h-3.5 w-3.5" style="color: var(--fg-faint)" />
            </div>

            <!-- Active Deliverable Card Jumping Across Columns via layoutId -->
            <div class="my-2 flex-1">
              <motion.div
                v-if="activeStepIdx === colIdx"
                layout-id="pugo-kanban-card"
                :transition="{ type: 'spring', stiffness: 340, damping: 28 }"
                class="card-surface p-3"
                style="border-color: var(--acc)"
              >
                <div class="flex items-center justify-between">
                  <span
                    class="px-1.5 py-0.5 font-mono-tech text-[9px] font-bold"
                    style="background-color: var(--fg); color: var(--bg)"
                  >
                    PUGO-SPL
                  </span>
                  <span class="font-mono-tech text-[9px] font-semibold" style="color: var(--emerald)">ACTIVE</span>
                </div>
                <div class="font-editorial mt-2 text-base font-medium leading-snug" style="color: var(--fg)">
                  {{ col.taskName[locale] }}
                </div>
                <div class="mt-1 font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                  {{ col.ownerRole[locale] }}
                </div>
              </motion.div>

              <div
                v-else
                class="flex h-full min-h-[54px] items-center justify-center border border-dashed text-[11px] sm:min-h-[96px]"
                style="border-color: var(--border); color: var(--fg-faint)"
              >
                {{ locale === 'en' ? 'Click to move ticket' : 'Klik untuk geser tiket' }}
              </div>
            </div>
          </div>
        </div>

        <!-- Stage Narrative + Deliverables Strip -->
        <div
          class="mt-6 p-5"
          style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
        >
          <AnimatePresence mode="wait">
            <motion.div
              :key="`${currentStep.id}-${locale}`"
              :initial="{ opacity: 0, y: 6 }"
              :animate="{ opacity: 1, y: 0 }"
              :exit="{ opacity: 0, y: -6 }"
              :transition="{ duration: 0.2 }"
              class="grid gap-5 lg:grid-cols-12 lg:items-center"
            >
              <div class="min-w-0 lg:col-span-7">
                <div class="flex items-center gap-2 font-editorial text-xl italic" style="color: var(--fg)">
                  <span>{{ currentStep.title[locale] }}</span>
                  <ArrowRight class="h-4 w-4" style="color: var(--acc)" />
                </div>
                <p class="mt-1.5 text-sm leading-relaxed" style="color: var(--fg-muted)">
                  {{ currentStep.summary[locale] }}
                </p>
              </div>

              <div class="flex min-w-0 flex-wrap gap-2 lg:col-span-5 lg:justify-end">
                <span
                  v-for="deliv in currentStep.deliverables[locale]"
                  :key="deliv"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium"
                  style="background-color: var(--bg-card); border: 1px solid var(--border); color: var(--fg)"
                >
                  <CheckCircle2 class="h-3.5 w-3.5" style="color: var(--emerald)" />
                  {{ deliv }}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  </section>
</template>
