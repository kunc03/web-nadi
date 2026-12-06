<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { CheckCircle2, Kanban, ArrowRight } from 'lucide-vue-next'
import { kanbanSteps, uiCopy, type KanbanStep } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale, storyProgress } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const stageColors = ['#D97706', '#2563EB', '#E11D48', '#059669']

const activeStepIdx = ref(0)
const manualLock = ref(false)

// Scroll-driven advance through Kanban columns when scrolling through Chapter 4 (0.72..0.86)
watch(storyProgress, (p) => {
  if (manualLock.value) return
  if (p >= 0.72 && p <= 0.87) {
    const local = (p - 0.72) / 0.13
    const idx = Math.min(kanbanSteps.length - 1, Math.max(0, Math.floor(local * kanbanSteps.length)))
    activeStepIdx.value = idx
  }
})

const currentStep = computed<KanbanStep>(() => kanbanSteps[activeStepIdx.value] ?? kanbanSteps[0]!)
const currentStageColor = computed(() => stageColors[activeStepIdx.value] ?? stageColors[0]!)
const sliderBarRef = ref<HTMLElement | null>(null)
const isScrubbing = ref(false)

const selectStep = (idx: number) => {
  manualLock.value = true
  activeStepIdx.value = idx
}

const updateFromPointer = (clientX: number) => {
  const el = sliderBarRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  const idx = Math.min(kanbanSteps.length - 1, Math.floor(ratio * kanbanSteps.length))
  selectStep(idx)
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
  <section id="workflow" class="relative border-t py-14 lg:border-t-0 lg:pt-20 lg:pb-6" style="border-color: var(--border)">
    <div class="mx-auto w-full max-w-[1340px] px-4 sm:px-7">
      <!-- Top Header Rail (safe below 56px fixed header without justify-center clip) -->
      <div class="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style="border-color: var(--border)">
        <span class="editorial-label font-semibold" style="color: #D97706">
          04 · {{ copy.workflowEyebrow }}
        </span>
        <span class="font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">
          PT. Pura Barutama · SPL System
        </span>
      </div>

      <div class="mt-4 flex flex-col justify-between gap-2 lg:flex-row lg:items-end">
        <h2 class="font-didone text-2xl font-normal tracking-tight sm:text-3xl lg:text-[2.15rem]" style="color: var(--fg)">
          <span class="italic">{{ copy.workflowTitle }}</span>
        </h2>
        <p class="font-editorial max-w-xl text-sm leading-relaxed" style="color: var(--fg-muted)">
          {{ copy.workflowSubtitle }}
        </p>
      </div>

      <!-- Compact Multi-Hue Kanban Simulator (Fits 700px stage comfortably) -->
      <div class="card-surface mt-4 rounded-2xl p-4 shadow-sm sm:p-5">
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

        <!-- Elastic Scrubber Track -->
        <div
          ref="sliderBarRef"
          class="relative mt-3 h-9 w-full cursor-pointer overflow-hidden rounded-xl select-none"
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
              class="truncate text-center font-mono-tech text-[10.5px] font-semibold transition-colors sm:text-xs"
              :style="{ color: idx <= activeStepIdx ? '#ffffff' : 'var(--fg-muted)' }"
            >
              <span class="sm:hidden">0{{ idx + 1 }}</span>
              <span class="hidden sm:inline">{{ s.column[locale] }}</span>
            </span>
          </div>
        </div>

        <!-- 4-Column Live Kanban Board with layoutId Ticket -->
        <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="(col, colIdx) in kanbanSteps"
            :key="col.id"
            role="button"
            tabindex="0"
            class="relative flex min-h-[108px] cursor-pointer flex-col justify-between rounded-xl p-3 transition-colors sm:min-h-[148px]"
            :style="{
              backgroundColor: activeStepIdx === colIdx ? `${stageColors[colIdx]}12` : 'var(--bg-subtle)',
              border: `1px solid ${activeStepIdx === colIdx ? stageColors[colIdx] : 'var(--border)'}`,
            }"
            @click="selectStep(colIdx)"
            @keydown.enter="selectStep(colIdx)"
          >
            <div class="flex items-center justify-between">
              <span class="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase" :style="{ color: stageColors[colIdx] }">
                <span class="h-2 w-2 rounded-full" :style="{ backgroundColor: stageColors[colIdx] }" />
                <span>{{ col.column[locale] }}</span>
              </span>
              <Kanban class="h-3.5 w-3.5" style="color: var(--fg-faint)" />
            </div>

            <div class="my-1.5 flex-1">
              <motion.div
                v-if="activeStepIdx === colIdx"
                layout-id="pugo-kanban-card"
                :transition="{ type: 'spring', stiffness: 340, damping: 28 }"
                class="card-surface rounded-lg p-2.5 shadow-md"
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
                <div class="font-editorial mt-1.5 text-sm font-semibold leading-snug sm:text-base" style="color: var(--fg)">
                  {{ col.taskName[locale] }}
                </div>
                <div class="mt-0.5 font-mono-tech text-[9.5px]" style="color: var(--fg-muted)">
                  {{ col.ownerRole[locale] }}
                </div>
              </motion.div>

              <div
                v-else
                class="flex h-full min-h-[48px] items-center justify-center rounded-lg border border-dashed text-[10.5px] sm:min-h-[84px]"
                style="border-color: var(--border); color: var(--fg-faint)"
              >
                {{ locale === 'en' ? 'Click stage' : 'Klik tahap' }}
              </div>
            </div>
          </div>
        </div>

        <!-- Stage Summary + Deliverables -->
        <div
          class="mt-4 rounded-xl p-4"
          :style="{ backgroundColor: `${currentStageColor}0d`, border: `1px solid ${currentStageColor}30` }"
        >
          <AnimatePresence mode="wait">
            <motion.div
              :key="`${currentStep.id}-${locale}`"
              :initial="{ opacity: 0, y: 4 }"
              :animate="{ opacity: 1, y: 0 }"
              :exit="{ opacity: 0, y: -4 }"
              :transition="{ duration: 0.18 }"
              class="grid gap-4 lg:grid-cols-12 lg:items-center"
            >
              <div class="min-w-0 lg:col-span-7">
                <div class="flex items-center gap-2 font-editorial text-lg italic" style="color: var(--fg)">
                  <span>{{ currentStep.title[locale] }}</span>
                  <ArrowRight class="h-4 w-4" :style="{ color: currentStageColor }" />
                </div>
                <p class="mt-1 text-xs leading-relaxed sm:text-sm" style="color: var(--fg-muted)">
                  {{ currentStep.summary[locale] }}
                </p>
              </div>

              <div class="flex min-w-0 flex-wrap gap-1.5 lg:col-span-5 lg:justify-end">
                <span
                  v-for="deliv in currentStep.deliverables[locale]"
                  :key="deliv"
                  class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
                  style="background-color: var(--bg-card); border: 1px solid var(--border); color: var(--fg)"
                >
                  <CheckCircle2 class="h-3 w-3 shrink-0" style="color: var(--emerald)" />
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
