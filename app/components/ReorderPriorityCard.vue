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
        class="card-surface flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 transition-shadow"
        :style="{
          boxShadow: isDragging ? `0 14px 30px ${item.colorHex}26` : undefined,
          borderColor: isDragging ? item.colorHex : undefined,
        }"
      >
        <div class="flex min-w-0 items-center gap-2.5">
          <div class="flex items-center gap-1.5">
            <span
              class="h-5 w-1 shrink-0 rounded-full"
              :style="{ backgroundColor: item.colorHex }"
              aria-hidden="true"
            />
            <button
              type="button"
              aria-label="Drag to reorder"
              class="touch-none cursor-grab rounded p-0.5 active:cursor-grabbing"
              style="color: var(--fg-faint)"
              @pointerdown="startDrag"
            >
              <GripVertical class="h-4 w-4 shrink-0" />
            </button>
            <span
              class="flex h-6 w-6 shrink-0 items-center justify-center rounded font-mono-tech text-[11px] font-bold"
              :style="{
                backgroundColor: `${item.colorHex}1a`,
                color: item.colorHex,
              }"
            >
              #{{ index + 1 }}
            </span>
          </div>

          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h3 class="truncate font-editorial text-base font-semibold leading-tight sm:text-lg" style="color: var(--fg)">
                {{ item.title[locale] }}
              </h3>
              <span
                class="shrink-0 rounded px-1.5 py-0.5 font-mono-tech text-[9.5px] font-bold"
                :style="{ backgroundColor: `${item.colorHex}18`, color: item.colorHex }"
              >
                {{ item.rankTag }}
              </span>
            </div>
            <p class="mt-0.5 line-clamp-1 text-[11.5px] leading-snug" style="color: var(--fg-muted)">
              {{ item.detail[locale] }}
            </p>
          </div>
        </div>
      </div>
    </template>
  </ReorderItem>
</template>
