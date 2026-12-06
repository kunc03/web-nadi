<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { CheckCircle2, Kanban, ArrowRight } from 'lucide-vue-next'
import { kanbanSteps, uiCopy, type KanbanStep } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const stageColors = ['#D97706', '#2563EB', '#E11D48', '#059669']

const activeStepIdx = ref(0)
const currentStep = computed<KanbanStep>(() => kanbanSteps[activeStepIdx.value] ?? kanbanSteps[0]!)
const currentStageColor = computed(() => stageColors[activeStepIdx.value] ?? stageColors[0]!)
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
  <section id="workflow" class="relative border-t py-16 sm:py-24" style="border-color: var(--border)">
    <div class="mx-auto max-w-6xl px-4 sm:px-8">
      <!-- Section Top Rail -->
      <div class="border-b pb-4" style="border-color: var(--border)">
        <span class="editorial-label font-semibold" style="color: #059669">
          {{ copy.workflowEyebrow }}
        </span>
      </div>

      <motion.div
        :initial="{ opacity: 0, y: 16 }"
        :while-in-view="{ opacity: 1, y: 0 }"
        :in-view-options="{ once: true, amount: 0.25 }"
        class="mt-8 max-w-2xl"
      >
        <h2 class="font-didone text-3xl font-normal tracking-tight sm:text-[2.65rem]" style="color: var(--fg)">
          <span class="italic">{{ copy.workflowTitle }}</span>
        </h2>
        <p class="font-editorial mt-3 text-base leading-relaxed sm:text-lg" style="color: var(--fg-muted)">
          {{ copy.workflowSubtitle }}
        </p>
      </motion.div>

      <!-- Multi-Hue Kanban Delivery Simulator (Motion Demo #4) -->
      <div class="card-surface mt-10 rounded-2xl p-5 shadow-sm sm:p-7">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-mono-tech text-[11px] font-semibold uppercase tracking-wider" style="color: var(--fg-muted)">
            {{ copy.scrubberLabel }}
          </span>
          <span
            class="rounded-full px-3 py-0.5 font-mono-tech text-xs font-bold text-white"
            :style="{ backgroundColor: currentStageColor }"
          >
            {{ currentStep.pct }}% · {{ currentStep.column[locale] }}
          </span>
        </div>

        <!-- Elastic Interactive Slider Track -->
        <div
          ref="sliderBarRef"
          class="relative mt-4 h-10 w-full cursor-pointer overflow-hidden rounded-xl select-none"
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
            class="h-full rounded-xl"
            :style="{ background: `linear-gradient(90deg, ${stageColors[0]}, ${currentStageColor})` }"
          />
          <div class="pointer-events-none absolute inset-0 grid grid-cols-4 items-center px-2 sm:px-3">
            <span
              v-for="(s, idx) in kanbanSteps"
              :key="s.id"
              class="truncate text-center font-mono-tech text-[11px] font-semibold transition-colors sm:text-xs"
              :style="{ color: idx <= activeStepIdx ? '#ffffff' : 'var(--fg-muted)' }"
            >
              <span class="sm:hidden">0{{ idx + 1 }}</span>
              <span class="hidden sm:inline">{{ s.column[locale] }}</span>
            </span>
          </div>
        </div>

        <!-- 4-Column Live Kanban Board with layoutId Card Jumper -->
        <div class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="(col, colIdx) in kanbanSteps"
            :key="col.id"
            role="button"
            tabindex="0"
            class="relative flex min-h-[112px] cursor-pointer flex-col justify-between rounded-xl p-3.5 transition-colors sm:min-h-[172px]"
            :style="{
              backgroundColor: activeStepIdx === colIdx ? `${stageColors[colIdx]}12` : 'var(--bg-subtle)',
              border: `1px solid ${activeStepIdx === colIdx ? stageColors[colIdx] : 'var(--border)'}`,
            }"
            @click="activeStepIdx = colIdx"
            @keydown.enter="activeStepIdx = colIdx"
          >
            <div class="flex items-center justify-between">
              <span class="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase" :style="{ color: stageColors[colIdx] }">
                <span class="h-2 w-2 rounded-full" :style="{ backgroundColor: stageColors[colIdx] }" />
                <span>{{ col.column[locale] }}</span>
              </span>
              <Kanban class="h-3.5 w-3.5" style="color: var(--fg-faint)" />
            </div>

            <!-- Active Deliverable Card Jumping Across Columns via layoutId -->
            <div class="my-2 flex-1">
              <motion.div
                v-if="activeStepIdx === colIdx"
                layout-id="pugo-kanban-card"
                :transition="{ type: 'spring', stiffness: 340, damping: 28 }"
                class="card-surface rounded-lg p-3 shadow-md"
                :style="{ borderColor: stageColors[colIdx] }"
              >
                <div class="flex items-center justify-between">
                  <span
                    class="rounded px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-white"
                    :style="{ backgroundColor: stageColors[colIdx] }"
                  >
                    PUGO-SPL
                  </span>
                  <span class="font-mono-tech text-[9px] font-semibold" style="color: var(--emerald)">ACTIVE</span>
                </div>
                <div class="font-editorial mt-2 text-base font-semibold leading-snug" style="color: var(--fg)">
                  {{ col.taskName[locale] }}
                </div>
                <div class="mt-1 font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                  {{ col.ownerRole[locale] }}
                </div>
              </motion.div>

              <div
                v-else
                class="flex h-full min-h-[54px] items-center justify-center rounded-lg border border-dashed text-[11px] sm:min-h-[96px]"
                style="border-color: var(--border); color: var(--fg-faint)"
              >
                {{ locale === 'en' ? 'Click to move ticket' : 'Klik untuk geser tiket' }}
              </div>
            </div>
          </div>
        </div>

        <!-- Stage Narrative + Deliverables Strip -->
        <div
          class="mt-6 rounded-xl p-5"
          :style="{ backgroundColor: `${currentStageColor}0d`, border: `1px solid ${currentStageColor}30` }"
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
                  <ArrowRight class="h-4 w-4" :style="{ color: currentStageColor }" />
                </div>
                <p class="mt-1.5 text-sm leading-relaxed" style="color: var(--fg-muted)">
                  {{ currentStep.summary[locale] }}
                </p>
              </div>

              <div class="flex min-w-0 flex-wrap gap-2 lg:col-span-5 lg:justify-end">
                <span
                  v-for="deliv in currentStep.deliverables[locale]"
                  :key="deliv"
                  class="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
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
