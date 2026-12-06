<script setup lang="ts">
import { ReorderItem, useDragControls } from 'motion-v'
import { GripVertical } from 'lucide-vue-next'
import type { ReorderCompetency } from '~/data/portfolio'
import type { Locale } from '~/composables/usePortfolioState'

defineProps<{
  item: ReorderCompetency
  index: number
  locale: Locale
  selected: boolean
}>()

const emit = defineEmits<{
  select: [id: string]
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
    :while-drag="{ scale: 1.015 }"
    class="list-none select-none"
  >
    <template #default="{ isDragging }">
      <div
        role="button"
        tabindex="0"
        class="group relative flex cursor-pointer items-center justify-between gap-3 border-b py-3.5 transition-colors sm:py-4"
        :style="{
          borderColor: isDragging || selected ? 'var(--acc)' : 'var(--border)',
          backgroundColor: isDragging ? 'var(--bg-card)' : 'transparent',
          paddingInline: isDragging ? '12px' : '0px',
        }"
        @click="emit('select', item.id)"
        @mouseenter="emit('select', item.id)"
        @keydown.enter="emit('select', item.id)"
      >
        <div class="flex min-w-0 items-center gap-3 sm:gap-4">
          <!-- Drag Handle (touch-none only on grip so mobile scroll passes freely) -->
          <button
            type="button"
            aria-label="Drag to reorder"
            class="touch-none shrink-0 cursor-grab p-1 transition-colors active:cursor-grabbing"
            style="color: var(--fg-faint)"
            @click.stop
            @pointerdown="startDrag"
          >
            <GripVertical class="h-4 w-4" />
          </button>

          <!-- Editorial Index Numeral + Extending Hairline Dash (nadia-p signature detail) -->
          <div class="flex shrink-0 items-center gap-2">
            <span
              class="font-editorial text-xs font-semibold tracking-[0.12em]"
              :style="{ color: selected ? 'var(--acc)' : 'var(--fg-faint)' }"
            >
              0{{ index + 1 }}
            </span>
            <span
              class="h-px transition-all duration-300"
              :style="{
                width: selected ? '18px' : '0px',
                backgroundColor: 'var(--acc)',
                opacity: selected ? 1 : 0,
              }"
            />
          </div>

          <!-- Large Editorial Serif Title -->
          <h3
            class="font-editorial min-w-0 truncate text-xl leading-tight transition-colors sm:text-[1.65rem]"
            :class="selected ? 'italic' : ''"
            :style="{ color: selected ? 'var(--fg)' : 'var(--fg-muted)' }"
          >
            {{ item.title[locale] }}
          </h3>
        </div>

        <span
          class="editorial-label shrink-0 px-2 py-0.5 text-[10px]"
          :style="{
            border: selected ? '1px solid var(--acc)' : '1px solid var(--border)',
            color: selected ? 'var(--acc)' : 'var(--fg-faint)',
          }"
        >
          {{ item.rankTag }}
        </span>
      </div>
    </template>
  </ReorderItem>
</template>
