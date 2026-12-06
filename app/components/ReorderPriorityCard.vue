<script setup lang="ts">
import { ReorderItem, useDragControls } from 'motion-v'
import { GripVertical } from 'lucide-vue-next'
import type { ReorderCompetency } from '~/data/portfolio'
import type { Locale } from '~/composables/usePortfolioState'

defineProps<{
  item: ReorderCompetency
  index: number
  locale: Locale
}>()

const dragControls = useDragControls()

const startDrag = (event: PointerEvent) => {
  dragControls.start(event)
}
</script>

<template>
  <ReorderItem
    :value="item"
    :drag-listener="false"
    :drag-controls="dragControls"
    :while-drag="{ scale: 1.02 }"
    class="list-none select-none"
  >
    <template #default="{ isDragging }">
      <div
        class="card-surface flex items-center justify-between gap-3 rounded-xl p-4 transition-shadow sm:p-5"
        :style="{
          boxShadow: isDragging ? `0 16px 36px ${item.colorHex}26` : undefined,
          borderColor: isDragging ? item.colorHex : undefined,
        }"
      >
        <div class="flex min-w-0 items-start gap-3">
          <div class="mt-0.5 flex items-center gap-1.5">
            <span
              class="h-6 w-1 shrink-0 rounded-full"
              :style="{ backgroundColor: item.colorHex }"
              aria-hidden="true"
            />
            <button
              type="button"
              aria-label="Drag to reorder"
              class="touch-none cursor-grab rounded p-1 active:cursor-grabbing"
              style="color: var(--fg-faint)"
              @pointerdown="startDrag"
            >
              <GripVertical class="h-4 w-4 shrink-0" />
            </button>
            <span
              class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono-tech text-xs font-bold"
              :style="{
                backgroundColor: `${item.colorHex}1a`,
                color: item.colorHex,
              }"
            >
              #{{ index + 1 }}
            </span>
          </div>

          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h3 class="font-editorial text-lg font-semibold leading-snug sm:text-xl" style="color: var(--fg)">
                {{ item.title[locale] }}
              </h3>
              <span
                class="rounded px-1.5 py-0.5 font-mono-tech text-[10px] font-bold"
                :style="{ backgroundColor: `${item.colorHex}18`, color: item.colorHex }"
              >
                {{ item.rankTag }}
              </span>
            </div>
            <p class="mt-1 text-xs leading-relaxed sm:text-sm" style="color: var(--fg-muted)">
              {{ item.detail[locale] }}
            </p>
          </div>
        </div>
      </div>
    </template>
  </ReorderItem>
</template>
