<script setup lang="ts" generic="T extends string">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { ChevronDown, Check } from 'lucide-vue-next'

export interface AdminSelectOption<V extends string = string> {
  value: V
  label: string
}

const props = withDefaults(
  defineProps<{
    modelValue: T
    options: AdminSelectOption<T>[]
    size?: 'sm' | 'md'
    placeholder?: string
  }>(),
  {
    size: 'md',
    placeholder: 'Pilih opsi',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: T]
  change: [value: T]
}>()

const rootRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLButtonElement | null>(null)
const isOpen = ref(false)
const openUpward = ref(false)
const highlightedIndex = ref(-1)

const selectedOption = computed(() =>
  props.options.find((opt) => opt.value === props.modelValue),
)

const activeIndex = computed(() =>
  props.options.findIndex((opt) => opt.value === props.modelValue),
)

const updatePlacement = () => {
  if (!triggerRef.value || typeof window === 'undefined') return
  const rect = triggerRef.value.getBoundingClientRect()
  const spaceBelow = window.innerHeight - rect.bottom
  openUpward.value = spaceBelow < 270 && rect.top > spaceBelow
}

const openMenu = () => {
  updatePlacement()
  isOpen.value = true
  highlightedIndex.value = activeIndex.value >= 0 ? activeIndex.value : 0
}

const closeMenu = () => {
  isOpen.value = false
  highlightedIndex.value = -1
}

const toggleMenu = () => {
  if (isOpen.value) {
    closeMenu()
  } else {
    openMenu()
  }
}

const selectOption = (value: T) => {
  if (value !== props.modelValue) {
    emit('update:modelValue', value)
    emit('change', value)
  }
  closeMenu()
  triggerRef.value?.focus()
}

const handleKeydown = (e: KeyboardEvent) => {
  if (!props.options.length) return

  if (e.key === 'Escape') {
    if (isOpen.value) {
      e.preventDefault()
      closeMenu()
      triggerRef.value?.focus()
    }
    return
  }

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (!isOpen.value) {
      openMenu()
      return
    }
    highlightedIndex.value = (highlightedIndex.value + 1) % props.options.length
    return
  }

  if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (!isOpen.value) {
      openMenu()
      return
    }
    highlightedIndex.value =
      (highlightedIndex.value - 1 + props.options.length) % props.options.length
    return
  }

  if (e.key === 'Home' && isOpen.value) {
    e.preventDefault()
    highlightedIndex.value = 0
    return
  }

  if (e.key === 'End' && isOpen.value) {
    e.preventDefault()
    highlightedIndex.value = props.options.length - 1
    return
  }

  if ((e.key === 'Enter' || e.key === ' ') && isOpen.value) {
    e.preventDefault()
    const target = props.options[highlightedIndex.value]
    if (target) {
      selectOption(target.value)
    }
  }
}

const handleDocumentPointerDown = (e: PointerEvent) => {
  if (!isOpen.value || !rootRef.value) return
  if (!rootRef.value.contains(e.target as Node)) {
    closeMenu()
  }
}

onMounted(() => {
  document.addEventListener('pointerdown', handleDocumentPointerDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleDocumentPointerDown)
})
</script>

<template>
  <div ref="rootRef" class="relative w-full" @keydown="handleKeydown">
    <button
      ref="triggerRef"
      type="button"
      role="combobox"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 text-left text-xs transition-colors outline-none focus-visible:ring-2"
      :class="size === 'sm' ? 'h-9' : 'h-10'"
      :style="{
        backgroundColor: 'var(--bg-subtle)',
        border: isOpen ? '1px solid var(--acc)' : '1px solid var(--border)',
        color: 'var(--fg)',
        '--tw-ring-color': 'var(--acc)',
      }"
      @click="toggleMenu"
    >
      <span class="truncate font-medium">
        {{ selectedOption?.label ?? placeholder }}
      </span>
      <ChevronDown
        class="h-3.5 w-3.5 shrink-0 transition-transform duration-200"
        :class="isOpen ? 'rotate-180' : ''"
        style="color: var(--fg-muted)"
      />
    </button>

    <div
      v-if="isOpen"
      role="listbox"
      class="modal-scroll absolute left-0 z-50 max-h-64 w-full overflow-y-auto rounded-xl p-1.5 backdrop-blur-xl"
      :class="openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'"
      style="
        background-color: var(--bg-elevated);
        border: 1px solid var(--border-strong);
        color: var(--fg);
        box-shadow: 0 18px 38px -12px rgba(0, 0, 0, 0.42);
      "
    >
      <button
        v-for="(opt, idx) in options"
        :key="opt.value"
        type="button"
        role="option"
        :aria-selected="opt.value === modelValue"
        class="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors"
        :style="{
          backgroundColor:
            opt.value === modelValue
              ? 'var(--acc-soft)'
              : highlightedIndex === idx
                ? 'var(--bg-subtle)'
                : 'transparent',
          color: opt.value === modelValue ? 'var(--acc-bright)' : 'var(--fg)',
          fontWeight: opt.value === modelValue ? '600' : '400',
        }"
        @mouseenter="highlightedIndex = idx"
        @click="selectOption(opt.value)"
      >
        <span class="truncate">{{ opt.label }}</span>
        <Check
          v-if="opt.value === modelValue"
          class="h-3.5 w-3.5 shrink-0"
          :style="{ color: 'var(--acc)' }"
        />
      </button>
    </div>
  </div>
</template>
