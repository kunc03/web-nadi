<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import {
  Layers,
  GripVertical,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  Sparkles,
} from 'lucide-vue-next'
import type { ReorderCompetency } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { content, locale } = usePortfolioState()
const copy = computed(() => content.value.uiCopy[locale.value])
const profile = computed(() => content.value.profile)
const defaultPrioritiesSource = computed(() => content.value.priorities)
const toolGroups = computed(() => content.value.toolCategories)

const skillTagPalette = ['#2563EB', '#0891B2', '#059669', '#E85A4F', '#D97706', '#7C3AED', '#0D9488', '#4F46E5']

// Priority State synced reactively with CMS
const priorities = ref<ReorderCompetency[]>([...defaultPrioritiesSource.value])
watch(
  defaultPrioritiesSource,
  (next) => {
    priorities.value = [...next]
  },
  { deep: true },
)

const playgroundTab = ref<'reorder' | 'tools'>('reorder')
const activeToolCat = ref(toolGroups.value[0]?.id ?? 'pm')

const currentToolGroup = computed(
  () => toolGroups.value.find((c) => c.id === activeToolCat.value) ?? toolGroups.value[0],
)

const isCustomOrder = computed(() =>
  priorities.value.some((item, idx) => item.id !== defaultPrioritiesSource.value[idx]?.id),
)

const resetOrder = () => {
  priorities.value = [...defaultPrioritiesSource.value]
}

// =========================================================================
// Frozen-Slot Pointer Drag & Drop (100% Deterministic, Zero Cascade Jumps)
// =========================================================================
interface SlotMetric {
  top: number
  height: number
  midY: number
}

const rowElements = ref<(HTMLElement | null)[]>([])
const setRowRef = (idx: number, el: unknown) => {
  rowElements.value[idx] = el instanceof HTMLElement ? el : null
}

const dragState = ref<{
  activeId: string | null
  startIdx: number
  hoverIdx: number
  startPointerY: number
  deltaY: number
  stepPx: number
  slots: SlotMetric[]
}>({
  activeId: null,
  startIdx: -1,
  hoverIdx: -1,
  startPointerY: 0,
  deltaY: 0,
  stepPx: 108,
  slots: [],
})

const moveArrayItem = <T,>(arr: T[], fromIdx: number, toIdx: number): T[] => {
  const copyArr = [...arr]
  const [removed] = copyArr.splice(fromIdx, 1)
  if (removed === undefined) return arr
  copyArr.splice(toIdx, 0, removed)
  return copyArr
}

// Live preview order mirrors right-hand Priority Blueprint while dragging
const previewPriorities = computed(() => {
  const { activeId, startIdx, hoverIdx } = dragState.value
  if (!activeId || startIdx === hoverIdx || startIdx < 0 || hoverIdx < 0) {
    return priorities.value
  }
  return moveArrayItem(priorities.value, startIdx, hoverIdx)
})

const nudgePriority = (idx: number, direction: -1 | 1) => {
  const targetIdx = idx + direction
  if (targetIdx < 0 || targetIdx >= priorities.value.length) return
  priorities.value = moveArrayItem(priorities.value, idx, targetIdx)
}

const onWindowPointerMove = (e: PointerEvent) => {
  const ds = dragState.value
  if (!ds.activeId || ds.slots.length === 0) return

  const firstSlot = ds.slots[0]!
  const lastSlot = ds.slots[ds.slots.length - 1]!
  const originSlot = ds.slots[ds.startIdx]!

  const rawDelta = e.clientY - ds.startPointerY
  const minDelta = firstSlot.midY - originSlot.midY - 22
  const maxDelta = lastSlot.midY - originSlot.midY + 22
  const clampedDelta = Math.max(minDelta, Math.min(maxDelta, rawDelta))
  ds.deltaY = clampedDelta

  const draggedCenterY = originSlot.midY + clampedDelta
  let closestIdx = ds.startIdx
  let bestDist = Infinity
  for (let i = 0; i < ds.slots.length; i++) {
    const dist = Math.abs(draggedCenterY - ds.slots[i]!.midY)
    if (dist < bestDist) {
      bestDist = dist
      closestIdx = i
    }
  }
  ds.hoverIdx = closestIdx
}

const detachWindowListeners = () => {
  if (typeof window === 'undefined') return
  window.removeEventListener('pointermove', onWindowPointerMove)
  window.removeEventListener('pointerup', onWindowPointerUp)
  window.removeEventListener('pointercancel', onWindowPointerUp)
}

const onWindowPointerUp = () => {
  detachWindowListeners()
  const { activeId, startIdx, hoverIdx } = dragState.value
  if (activeId && startIdx >= 0 && hoverIdx >= 0 && startIdx !== hoverIdx) {
    priorities.value = moveArrayItem(priorities.value, startIdx, hoverIdx)
  }
  dragState.value = {
    activeId: null,
    startIdx: -1,
    hoverIdx: -1,
    startPointerY: 0,
    deltaY: 0,
    stepPx: 108,
    slots: [],
  }
}

const onRowPointerDown = (e: PointerEvent, idx: number, item: ReorderCompetency) => {
  if (e.button !== 0 && e.pointerType === 'mouse') return
  const target = e.target as HTMLElement | null
  if (target?.closest('button[data-no-drag]')) return
  if (e.pointerType === 'touch' && !target?.closest('[data-drag-handle]')) return

  const slots: SlotMetric[] = priorities.value.map((_, i) => {
    const el = rowElements.value[i]
    if (!el) return { top: i * 100, height: 92, midY: i * 100 + 46 }
    const r = el.getBoundingClientRect()
    return { top: r.top, height: r.height, midY: r.top + r.height / 2 }
  })

  const first = slots[0]
  const second = slots[1]
  const current = slots[idx]
  const computedGap =
    first && second ? Math.max(8, second.top - (first.top + first.height)) : 10
  const stepPx = (current?.height ?? 96) + computedGap

  dragState.value = {
    activeId: item.id,
    startIdx: idx,
    hoverIdx: idx,
    startPointerY: e.clientY,
    deltaY: 0,
    stepPx,
    slots,
  }

  window.addEventListener('pointermove', onWindowPointerMove, { passive: true })
  window.addEventListener('pointerup', onWindowPointerUp)
  window.addEventListener('pointercancel', onWindowPointerUp)
}

// Per-card hardware-accelerated transform during drag
const cardTransformStyle = (idx: number, item: ReorderCompetency) => {
  const ds = dragState.value
  if (!ds.activeId) {
    return {
      transform: 'translate3d(0, 0, 0)',
      transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease, border-color 200ms ease',
      zIndex: 1,
    }
  }

  if (ds.activeId === item.id) {
    return {
      transform: `translate3d(0, ${ds.deltaY.toFixed(1)}px, 0) scale(1.02)`,
      transition: 'box-shadow 180ms ease, border-color 180ms ease',
      zIndex: 40,
      boxShadow: `0 20px 40px -12px ${item.colorHex}38`,
      borderColor: item.colorHex,
    }
  }

  let shift = 0
  if (ds.startIdx < ds.hoverIdx && idx > ds.startIdx && idx <= ds.hoverIdx) {
    shift = -ds.stepPx
  } else if (ds.startIdx > ds.hoverIdx && idx >= ds.hoverIdx && idx < ds.startIdx) {
    shift = ds.stepPx
  }

  return {
    transform: `translate3d(0, ${shift.toFixed(1)}px, 0)`,
    transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
    zIndex: 2,
  }
}

const displayRankFor = (idx: number) => {
  const ds = dragState.value
  if (!ds.activeId) return idx + 1
  if (idx === ds.startIdx) return ds.hoverIdx + 1
  if (ds.startIdx < ds.hoverIdx && idx > ds.startIdx && idx <= ds.hoverIdx) return idx
  if (ds.startIdx > ds.hoverIdx && idx >= ds.hoverIdx && idx < ds.startIdx) return idx + 2
  return idx + 1
}

const rankWeights = [100, 84, 70, 56, 44]

const tierLabelForRank = (rankZeroIdx: number) => {
  if (rankZeroIdx === 0) return locale.value === 'en' ? 'Primary Focus' : 'Fokus Utama'
  if (rankZeroIdx <= 2) return locale.value === 'en' ? 'Core Pillar' : 'Pilar Inti'
  return locale.value === 'en' ? 'Support' : 'Pendukung'
}

onUnmounted(() => {
  detachWindowListeners()
})
</script>

<template>
  <section id="playground" class="relative hairline-t py-20 sm:py-28" style="background-color: var(--bg)">
    <div class="container-gallery">
      <!-- Top Architectural Rail -->
      <div class="flex flex-wrap items-center justify-between gap-3 hairline-b pb-5">
        <div class="flex items-center gap-3">
          <span class="h-px w-8" style="background-color: var(--border-strong)" />
          <span class="editorial-label font-semibold" style="color: #059669">
            {{ copy.skillsEyebrow }}
          </span>
        </div>
        <span class="font-mono-tech text-[11px]" style="color: var(--fg-muted)">
          {{ locale === 'en' ? 'Interactive Priority Matrix & Production Stack' : 'Matriks Prioritas Interaktif & Ekosistem Alat' }}
        </span>
      </div>

      <div class="mt-10 grid items-start gap-10 lg:grid-cols-12">
        <!-- Left (6 cols): Modern Sortable Priority List & Tooling Explorer -->
        <div class="min-w-0 lg:col-span-6">
          <div class="card-surface rounded-2xl p-4 sm:p-6">
            <!-- Playground Header & Controls -->
            <div class="mb-5 flex flex-wrap items-center justify-between gap-2.5">
              <div
                class="inline-flex h-8 items-center rounded-full p-0.5 font-mono-tech text-[10.5px] font-semibold"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <button
                  type="button"
                  class="inline-flex h-full cursor-pointer items-center rounded-full px-3 leading-none transition-colors"
                  :style="{
                    backgroundColor: playgroundTab === 'reorder' ? 'var(--fg)' : 'transparent',
                    color: playgroundTab === 'reorder' ? 'var(--bg)' : 'var(--fg-muted)',
                  }"
                  @click="playgroundTab = 'reorder'"
                >
                  {{ locale === 'en' ? 'Drag Priorities' : 'Urut Prioritas' }}
                </button>
                <button
                  type="button"
                  class="inline-flex h-full cursor-pointer items-center rounded-full px-3 leading-none transition-colors"
                  :style="{
                    backgroundColor: playgroundTab === 'tools' ? 'var(--fg)' : 'transparent',
                    color: playgroundTab === 'tools' ? 'var(--bg)' : 'var(--fg-muted)',
                  }"
                  @click="playgroundTab = 'tools'"
                >
                  {{ locale === 'en' ? 'Tools Stack' : 'Daftar Alat' }}
                </button>
              </div>

              <div class="flex items-center gap-2">
                <button
                  v-if="playgroundTab === 'reorder' && isCustomOrder"
                  type="button"
                  class="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2.5 font-mono-tech text-[10px] font-semibold transition-opacity hover:opacity-80"
                  style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  @click="resetOrder"
                >
                  <RotateCcw class="h-3 w-3" />
                  <span>Reset</span>
                </button>
                <span class="font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">
                  {{
                    playgroundTab === 'reorder'
                      ? (locale === 'en' ? 'Drag card or use arrows' : 'Seret kartu atau pakai panah')
                      : copy.toolsTitle
                  }}
                </span>
              </div>
            </div>

            <!-- Smooth Frozen-Slot Sortable List -->
            <ul
              v-if="playgroundTab === 'reorder'"
              class="relative space-y-2.5 select-none"
            >
              <li
                v-for="(item, idx) in priorities"
                :key="item.id"
                :ref="(el: unknown) => setRowRef(idx, el)"
                :data-priority-id="item.id"
                :style="{
                  ...cardTransformStyle(idx, item),
                  background:
                    dragState.activeId === item.id || displayRankFor(idx) === 1
                      ? `linear-gradient(135deg, ${item.colorHex}12, var(--bg-card) 65%)`
                      : 'var(--bg-card)',
                }"
                class="card-surface group relative cursor-grab rounded-2xl p-3.5 active:cursor-grabbing sm:p-4"
                @pointerdown="onRowPointerDown($event, idx, item)"
              >
                <div class="flex items-start justify-between gap-3">
                  <!-- Left Grip + Rank + Modern Bento Content -->
                  <div class="flex min-w-0 flex-1 items-start gap-3">
                    <!-- Tactile Grip + Numbered Slot Badge -->
                    <div
                      data-drag-handle="true"
                      class="flex shrink-0 touch-none items-center gap-1.5 pt-0.5"
                    >
                      <span
                        class="touch-none rounded-md p-1 transition-colors group-hover:bg-black/[0.04]"
                        style="color: var(--fg-faint)"
                        aria-hidden="true"
                      >
                        <GripVertical class="h-4 w-4" />
                      </span>
                      <span
                        class="flex h-7 w-7 items-center justify-center rounded-lg font-mono-tech text-[11px] font-bold transition-colors"
                        :style="{
                          backgroundColor: displayRankFor(idx) === 1 ? item.colorHex : `${item.colorHex}18`,
                          color: displayRankFor(idx) === 1 ? '#ffffff' : item.colorHex,
                        }"
                      >
                        0{{ displayRankFor(idx) }}
                      </span>
                    </div>

                    <!-- Card Content -->
                    <div class="min-w-0 flex-1">
                      <div class="flex flex-wrap items-center gap-1.5">
                        <h3 class="text-[14.5px] font-semibold leading-snug tracking-tight sm:text-[15.5px]" style="color: var(--fg)">
                          {{ item.title[locale] }}
                        </h3>
                        <span
                          class="rounded-full px-2 py-0.5 font-mono-tech text-[9.5px] font-bold"
                          :style="{ backgroundColor: `${item.colorHex}15`, color: item.colorHex }"
                        >
                          {{ item.rankTag }}
                        </span>
                        <span
                          v-if="displayRankFor(idx) === 1"
                          class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-tech text-[9px] font-semibold uppercase"
                          style="background-color: rgba(5, 150, 105, 0.12); color: var(--emerald)"
                        >
                          <Sparkles class="h-2.5 w-2.5" />
                          <span>{{ locale === 'en' ? 'Top Match' : 'Prioritas #1' }}</span>
                        </span>
                      </div>

                      <p class="mt-1 text-xs leading-relaxed" style="color: var(--fg-muted)">
                        {{ item.detail[locale] }}
                      </p>

                      <!-- Inline Stack Tags inside Priority Row -->
                      <div class="mt-2 flex flex-wrap gap-1.5">
                        <span
                          v-for="tool in item.tools"
                          :key="tool"
                          class="rounded-md px-2 py-0.5 font-mono-tech text-[9.5px]"
                          style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                        >
                          {{ tool }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <!-- Accessible Step Controls (↑ / ↓) with data-no-drag -->
                  <div class="flex shrink-0 flex-col gap-1 pt-0.5">
                    <button
                      type="button"
                      data-no-drag="true"
                      :disabled="idx === 0"
                      :aria-label="`Move ${item.title[locale]} up`"
                      class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-25"
                      style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                      @click.stop="nudgePriority(idx, -1)"
                    >
                      <ChevronUp class="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      data-no-drag="true"
                      :disabled="idx === priorities.length - 1"
                      :aria-label="`Move ${item.title[locale]} down`"
                      class="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-25"
                      style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                      @click.stop="nudgePriority(idx, 1)"
                    >
                      <ChevronDown class="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </li>
            </ul>

            <!-- Tools Explorer Tabbed Grid -->
            <div v-else-if="currentToolGroup">
              <div
                class="grid grid-cols-3 gap-1 rounded-full p-1"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <button
                  v-for="cat in toolGroups"
                  :key="cat.id"
                  type="button"
                  class="relative inline-flex h-8 min-w-0 cursor-pointer items-center justify-center rounded-full px-2 font-mono-tech text-[10.5px] font-semibold leading-none whitespace-nowrap transition-colors"
                  :style="{ color: activeToolCat === cat.id ? 'var(--bg)' : 'var(--fg-muted)' }"
                  @click="activeToolCat = cat.id"
                >
                  <motion.span
                    v-if="activeToolCat === cat.id"
                    layout-id="nadia-tool-tab"
                    :transition="{ type: 'spring', stiffness: 420, damping: 32 }"
                    class="absolute inset-0 z-0 rounded-full"
                    style="background-color: var(--fg)"
                  />
                  <span class="relative z-10 block text-center">{{ cat.label[locale] }}</span>
                </button>
              </div>

              <div class="mt-5 min-h-[260px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    :key="currentToolGroup.id"
                    :initial="{ opacity: 0, y: 6 }"
                    :animate="{ opacity: 1, y: 0 }"
                    :exit="{ opacity: 0, y: -6 }"
                    :transition="{ duration: 0.18 }"
                    class="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                  >
                    <div
                      v-for="tool in currentToolGroup.items"
                      :key="tool.name"
                      class="rounded-xl p-3"
                      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                    >
                      <div class="text-xs font-semibold" style="color: var(--fg)">{{ tool.name }}</div>
                      <div class="mt-0.5 font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">{{ tool.note }}</div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        <!-- Right (6 cols): Live-Synced Modern HRD Role Alignment Blueprint -->
        <div class="min-w-0 space-y-6 lg:col-span-6">
          <div>
            <h2 class="font-didone text-3xl font-normal italic leading-[1.1] tracking-tight sm:text-4xl" style="color: var(--fg)">
              {{ copy.skillsTitle }}
            </h2>
            <p class="mt-3 text-sm leading-relaxed sm:text-base" style="color: var(--fg-muted)">
              {{ copy.skillsSubtitle }}
            </p>
          </div>

          <!-- Modern Visual Priority Blueprint (Live Synced even Mid-Drag!) -->
          <div class="card-surface rounded-2xl p-5 sm:p-6">
            <div class="flex items-center justify-between hairline-b pb-3.5">
              <span class="editorial-label font-semibold" style="color: var(--fg)">
                {{ locale === 'en' ? 'Role Priority Blueprint' : 'Urutan Kapabilitas' }}
              </span>
              <span class="font-mono-tech text-[10.5px] font-semibold" style="color: var(--emerald)">
                ● {{ dragState.activeId ? (locale === 'en' ? 'Updating slot...' : 'Menyesuaikan...') : (locale === 'en' ? 'Live-synced' : 'Sinkron langsung') }}
              </span>
            </div>

            <div class="mt-4 space-y-3.5">
              <div
                v-for="(p, pIdx) in previewPriorities"
                :key="`ledger-${p.id}`"
                class="rounded-xl p-3 transition-all duration-200"
                :style="{
                  backgroundColor: pIdx === 0 ? `${p.colorHex}0d` : 'var(--bg-subtle)',
                  border: `1px solid ${pIdx === 0 ? `${p.colorHex}45` : 'var(--border)'}`,
                }"
              >
                <div class="flex items-center justify-between gap-2">
                  <div class="flex min-w-0 items-center gap-2">
                    <span class="shrink-0 font-mono-tech text-[11px] font-bold" :style="{ color: p.colorHex }">
                      0{{ pIdx + 1 }}
                    </span>
                    <span class="truncate text-sm font-semibold" style="color: var(--fg)">
                      {{ p.title[locale] }}
                    </span>
                  </div>
                  <span
                    class="shrink-0 rounded-full px-2 py-0.5 font-mono-tech text-[9.5px] font-semibold"
                    :style="{ backgroundColor: `${p.colorHex}18`, color: p.colorHex }"
                  >
                    {{ tierLabelForRank(pIdx) }}
                  </span>
                </div>

                <!-- Slim Weight Meter Bar -->
                <div class="mt-2.5 flex items-center gap-3">
                  <div class="h-1.5 flex-1 overflow-hidden rounded-full" style="background-color: var(--border)">
                    <div
                      class="h-full rounded-full transition-all duration-300"
                      :style="{
                        width: `${rankWeights[pIdx] ?? 44}%`,
                        backgroundColor: p.colorHex,
                      }"
                    />
                  </div>
                  <span class="w-16 shrink-0 text-right font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                    {{ p.tools[0] }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- 8 Core Technical Skill Pills -->
          <div>
            <div class="mb-3 flex items-center gap-2 font-mono-tech text-[11px] font-semibold uppercase tracking-wider" style="color: var(--fg-muted)">
              <Layers class="h-3.5 w-3.5" style="color: #E85A4F" />
              <span>Core Competencies</span>
            </div>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="(skill, sIdx) in profile.technicalSkills"
                :key="skill"
                class="rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold"
                :style="{
                  backgroundColor: `${skillTagPalette[sIdx % skillTagPalette.length]}14`,
                  border: `1px solid ${skillTagPalette[sIdx % skillTagPalette.length]}38`,
                  color: skillTagPalette[sIdx % skillTagPalette.length],
                }"
              >
                {{ skill }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Integrated Live PUGO Delivery Workflow Simulation right inside #playground -->
      <WorkflowKanbanDemo class="mt-20 hairline-t pt-16" />
    </div>
  </section>
</template>
