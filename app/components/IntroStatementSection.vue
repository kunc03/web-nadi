<script setup lang="ts">
import { computed } from 'vue'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { content, locale } = usePortfolioState()
const copy = computed(() => content.value.uiCopy[locale.value])
</script>

<template>
  <!-- Compact Scannable HR Key Highlights Strip (zero scroll-trap, zero manifesto essay) -->
  <section id="intro" class="relative hairline-t py-10 sm:py-12">
    <div class="container-gallery">
      <div class="grid grid-cols-2 gap-6 lg:grid-cols-4">
        <div
          v-for="(stat, sIdx) in copy.manifestoStats"
          :key="stat.value"
          class="space-y-1"
        >
          <div
            class="font-didone text-3xl font-semibold tracking-[-0.02em] tabular-nums sm:text-4xl"
            :style="{ color: ['#2563EB', '#059669', '#E85A4F', '#0891B2'][sIdx % 4] }"
          >
            {{ stat.value }}
          </div>
          <div class="font-mono-tech text-[11px] uppercase tracking-wider" style="color: var(--fg-muted)">
            {{ stat.label }}
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
