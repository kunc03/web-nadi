<script setup lang="ts">
import { ref } from 'vue'
import { motion, AnimatePresence, useTransform, useSpring, type MotionValue } from 'motion-v'

const props = defineProps<{
  mouseX: MotionValue<number>
  label: string
  active: boolean
}>()

const emit = defineEmits<{
  select: []
}>()

const itemRef = ref<HTMLElement | null>(null)
const isHovered = ref(false)

const distanceSize = useTransform(props.mouseX, (val: number) => {
  const el = itemRef.value
  if (!el || val === Infinity) return 42
  const rect = el.getBoundingClientRect()
  const center = rect.left + rect.width / 2
  const dist = Math.abs(val - center)
  const maxDist = 125
  if (dist >= maxDist) return 42
  const factor = 1 - dist / maxDist
  return 42 + factor * 18
})

const size = useSpring(distanceSize, {
  mass: 0.12,
  stiffness: 210,
  damping: 16,
})
const sizePx = useTransform(size, (val: number) => `${val.toFixed(1)}px`)
</script>

<template>
  <div ref="itemRef" class="relative flex flex-col items-center">
    <AnimatePresence>
      <motion.span
        v-if="isHovered"
        :initial="{ opacity: 0, y: 6, scale: 0.9 }"
        :animate="{ opacity: 1, y: 0, scale: 1 }"
        :exit="{ opacity: 0, y: 4, scale: 0.9 }"
        :transition="{ duration: 0.14 }"
        class="pointer-events-none absolute -top-9 whitespace-nowrap rounded-lg px-2.5 py-1 font-mono-tech text-[10px] font-semibold shadow-lg"
        style="background-color: var(--fg); color: var(--bg)"
      >
        {{ label }}
      </motion.span>
    </AnimatePresence>

    <motion.button
      type="button"
      :aria-label="label"
      :style="{ width: sizePx, height: sizePx }"
      :while-press="{ scale: 0.9 }"
      class="relative flex cursor-pointer items-center justify-center rounded-2xl transition-colors"
      :class="active ? 'ring-1 ring-violet-400/60' : ''"
      :data-active="active"
      @mouseenter="isHovered = true"
      @mouseleave="isHovered = false"
      @click="emit('select')"
    >
      <span
        class="absolute inset-0 rounded-2xl transition-colors"
        :style="{
          backgroundColor: active ? 'var(--iris)' : 'var(--bg-subtle)',
          border: '1px solid var(--border)',
        }"
      />
      <span
        class="relative z-10 flex items-center justify-center"
        :style="{ color: active ? '#ffffff' : 'var(--fg)' }"
      >
        <slot />
      </span>
    </motion.button>

    <span
      class="mt-1 h-1 w-1 rounded-full transition-opacity"
      :style="{
        backgroundColor: 'var(--iris)',
        opacity: active ? 1 : 0,
      }"
    />
  </div>
</template>
