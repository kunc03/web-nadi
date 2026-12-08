<script setup lang="ts">
import { computed } from 'vue'
import { MotionConfig } from 'motion-v'
import { useAsyncData, useRoute } from '#imports'
import { usePortfolioState, type CmsMetaState } from '~/composables/usePortfolioState'
import type { PortfolioBundle } from '~/data/portfolio'

const route = useRoute()
const {
  theme,
  motionEnabled,
  applyPortfolioResponse,
  initPreferences,
} = usePortfolioState()

const { data: cmsData } = await useAsyncData('portfolio-cms', () =>
  $fetch<{ content: PortfolioBundle; meta: CmsMetaState }>('/api/portfolio'),
)

if (cmsData.value) {
  applyPortfolioResponse(cmsData.value)
}

initPreferences()

const isAdminRoute = computed(() => route.path.startsWith('/admin'))
const rootSurfaceClass = computed(() =>
  theme.value === 'daylight' ? 'surface-paper' : 'surface-obsidian',
)
</script>

<template>
  <MotionConfig :reduced-motion="motionEnabled ? 'user' : 'always'">
    <div
      :class="rootSurfaceClass"
      class="relative min-h-screen w-full transition-colors duration-300"
      style="background-color: var(--bg); color: var(--fg)"
    >
      <!-- Global Architectural Ink Droplet & Ripple Canvas across all sections -->
      <InkCanvasStage v-if="!isAdminRoute" />

      <!-- Dual-State Architectural Nav (hidden on /admin workspace) -->
      <MotionDockNav v-if="!isAdminRoute" />

      <main class="relative z-10 w-full">
        <NuxtPage />
      </main>
    </div>
  </MotionConfig>
</template>
