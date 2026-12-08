<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { CheckCircle2, Kanban, ArrowRight } from 'lucide-vue-next'
import type { KanbanStep } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { content, locale } = usePortfolioState()
const copy = computed(() => content.value.uiCopy[locale.value])
const kanbanList = computed(() => content.value.kanbanSteps)

const stageColors = ['#D97706', '#2563EB', '#E85A4F', '#059669']
const activeStepIdx = ref(0)
const currentStep = computed<KanbanStep>(() => kanbanList.value[activeStepIdx.value] ?? kanbanList.value[0]!)
const currentStageColor = computed(() => stageColors[activeStepIdx.value] ?? stageColors[0]!)

const sliderBarRef = ref<HTMLElement | null>(null)
const isScrubbing = ref(false)

const selectStep = (idx: number) => {
  activeStepIdx.value = idx
}

const updateFromPointer = (clientX: number) => {
  const el = sliderBarRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
  const idx = Math.min(kanbanList.value.length - 1, Math.floor(ratio * kanbanList.value.length))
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
  <div id="workflow">
    <!-- Section Subheader -->
    <div class="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
      <div>
        <div class="flex items-center gap-3">
          <span class="h-px w-8" style="background-color: var(--border-strong)" />
          <span class="editorial-label font-semibold" style="color: #D97706">
            {{ copy.workflowEyebrow }}
          </span>
        </div>
        <h3 class="mt-3 font-didone text-3xl font-medium italic tracking-tight sm:text-4xl" style="color: var(--fg)">
          {{ copy.workflowTitle }}
        </h3>
      </div>
      <p class="max-w-xl text-sm leading-relaxed" style="color: var(--fg-muted)">
        {{ copy.workflowSubtitle }}
      </p>
    </div>

    <!-- Interactive Kanban Scrubber & 4-Column Stage Simulator -->
    <div class="card-surface mt-8 rounded-2xl p-5 sm:p-7">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="font-mono-tech text-[11px] font-semibold uppercase tracking-wider" style="color: var(--fg-muted)">
          {{ copy.scrubberLabel }}
        </span>
        <span
          class="rounded-full px-3 py-1 font-mono-tech text-xs font-bold text-white"
          :style="{ backgroundColor: currentStageColor }"
        >
          {{ currentStep.pct }}% · {{ currentStep.column[locale] }}
        </span>
      </div>

      <!-- Elastic Scrubber Track -->
      <div
        ref="sliderBarRef"
        class="relative mt-4 h-10 w-full cursor-pointer overflow-hidden rounded-full select-none"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointerleave="onPointerUp"
      >
        <motion.div
          :animate="{
            width: `${currentStep.pct}%`,
            scaleY: isScrubbing ? 1.03 : 1,
          }"
          :transition="{ type: 'spring', stiffness: 320, damping: 28 }"
          class="h-full rounded-full"
          :style="{ background: `linear-gradient(90deg, ${stageColors[0]}, ${currentStageColor})` }"
        />
        <div class="pointer-events-none absolute inset-0 grid grid-cols-4 items-center px-2 sm:px-4">
          <span
            v-for="(s, idx) in kanbanList"
            :key="s.id"
            class="truncate text-center font-mono-tech text-[10.5px] font-semibold transition-colors sm:text-xs"
            :style="{ color: idx <= activeStepIdx ? '#ffffff' : 'var(--fg-muted)' }"
          >
            <span class="sm:hidden">0{{ idx + 1 }}</span>
            <span class="hidden sm:inline">{{ s.column[locale] }}</span>
          </span>
        </div>
      </div>

      <!-- 4-Column Interactive Kanban Board -->
      <div class="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="(col, colIdx) in kanbanList"
          :key="col.id"
          role="button"
          tabindex="0"
          class="relative flex min-h-[120px] cursor-pointer flex-col justify-between rounded-xl p-3.5 transition-colors sm:min-h-[152px]"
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
              <div class="font-editorial mt-1.5 text-sm font-semibold leading-snug sm:text-base" style="color: var(--fg)">
                {{ col.taskName[locale] }}
              </div>
              <div class="mt-0.5 font-mono-tech text-[9.5px]" style="color: var(--fg-muted)">
                {{ col.ownerRole[locale] }}
              </div>
            </motion.div>

            <div
              v-else
              class="flex h-full min-h-[54px] items-center justify-center rounded-lg border border-dashed text-[11px] sm:min-h-[84px]"
              style="border-color: var(--border); color: var(--fg-faint)"
            >
              {{ locale === 'en' ? 'Click stage' : 'Klik tahap' }}
            </div>
          </div>
        </div>
      </div>

      <!-- Stage Summary & Deliverables -->
      <div
        class="mt-5 rounded-xl p-5"
        :style="{ backgroundColor: `${currentStageColor}0e`, border: `1px solid ${currentStageColor}30` }"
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
              <div class="flex items-center gap-2 font-editorial text-xl font-semibold" style="color: var(--fg)">
                <span>{{ currentStep.title[locale] }}</span>
                <ArrowRight class="h-4 w-4" :style="{ color: currentStageColor }" />
              </div>
              <p class="mt-1.5 text-xs leading-relaxed sm:text-sm" style="color: var(--fg-muted)">
                {{ currentStep.summary[locale] }}
              </p>
            </div>

            <div class="flex min-w-0 flex-wrap gap-2 lg:col-span-5 lg:justify-end">
              <span
                v-for="deliv in currentStep.deliverables[locale]"
                :key="deliv"
                class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                style="background-color: var(--bg-card); border: 1px solid var(--border); color: var(--fg)"
              >
                <CheckCircle2 class="h-3.5 w-3.5 shrink-0" style="color: var(--emerald)" />
                {{ deliv }}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  </div>
</template>
