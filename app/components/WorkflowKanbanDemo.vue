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
  <section id="workflow" class="relative overflow-x-clip py-20 sm:py-24">
    <div class="mx-auto max-w-6xl px-4 sm:px-8">
      <motion.div
        :initial="{ opacity: 0, y: 18 }"
        :while-in-view="{ opacity: 1, y: 0 }"
        :in-view-options="{ once: true, amount: 0.25 }"
        class="max-w-2xl"
      >
        <p class="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em]" style="color: var(--iris-bright)">
          {{ copy.workflowEyebrow }}
        </p>
        <h2 class="mt-2.5 font-display text-3xl font-bold tracking-tight sm:text-4xl" style="color: var(--fg)">
          {{ copy.workflowTitle }}
        </h2>
        <p class="mt-3 text-sm leading-relaxed sm:text-base" style="color: var(--fg-muted)">
          {{ copy.workflowSubtitle }}
        </p>
      </motion.div>

      <!-- Elastic Stage Scrubber (Motion Demo #4A) -->
      <div class="card-surface mt-10 rounded-3xl p-5 sm:p-7">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <span class="font-mono-tech text-[11px] font-semibold uppercase tracking-wider" style="color: var(--fg-muted)">
            {{ copy.scrubberLabel }}
          </span>
          <span class="font-mono-tech text-xs font-bold" style="color: var(--iris-bright)">
            {{ currentStep.pct }}% · {{ currentStep.column[locale] }}
          </span>
        </div>

        <!-- Elastic Interactive Slider Track -->
        <div
          ref="sliderBarRef"
          class="relative mt-4 h-10 w-full cursor-pointer overflow-hidden rounded-2xl select-none"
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
            class="h-full rounded-2xl"
            style="background: linear-gradient(90deg, var(--iris), #6366f1)"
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

        <!-- 4-Column Live Kanban Board with layoutId Card Jumper (Motion Demo #4B) -->
        <div class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="(col, colIdx) in kanbanSteps"
            :key="col.id"
            role="button"
            tabindex="0"
            class="relative flex min-h-[112px] cursor-pointer flex-col justify-between rounded-2xl p-3.5 transition-colors sm:min-h-[168px]"
            :style="{
              backgroundColor: activeStepIdx === colIdx ? 'var(--iris-soft)' : 'var(--bg-subtle)',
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
                class="card-surface rounded-xl p-3 shadow-lg"
                style="border-color: var(--iris)"
              >
                <div class="flex items-center justify-between">
                  <span
                    class="rounded px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-white"
                    style="background-color: var(--iris)"
                  >
                    PUGO-SPL
                  </span>
                  <span class="font-mono-tech text-[9px]" style="color: var(--emerald)">ACTIVE</span>
                </div>
                <div class="mt-2 text-xs font-bold leading-snug" style="color: var(--fg)">
                  {{ col.taskName[locale] }}
                </div>
                <div class="mt-1 font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                  {{ col.ownerRole[locale] }}
                </div>
              </motion.div>

              <div
                v-else
                class="flex h-full min-h-[54px] items-center justify-center rounded-xl border border-dashed text-[11px] sm:min-h-[96px]"
                style="border-color: var(--border); color: var(--fg-faint)"
              >
                {{ locale === 'en' ? 'Click to move ticket' : 'Klik untuk geser tiket' }}
              </div>
            </div>
          </div>
        </div>

        <!-- Stage Narrative + Deliverables Strip -->
        <div
          class="mt-6 rounded-2xl p-5"
          style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
        >
          <AnimatePresence mode="wait">
            <motion.div
              :key="`${currentStep.id}-${locale}`"
              :initial="{ opacity: 0, y: 8 }"
              :animate="{ opacity: 1, y: 0 }"
              :exit="{ opacity: 0, y: -8 }"
              :transition="{ duration: 0.2 }"
              class="grid gap-5 lg:grid-cols-12 lg:items-center"
            >
              <div class="min-w-0 lg:col-span-7">
                <div class="flex items-center gap-2 font-display text-lg font-bold" style="color: var(--fg)">
                  <span>{{ currentStep.title[locale] }}</span>
                  <ArrowRight class="h-4 w-4" style="color: var(--iris)" />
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
