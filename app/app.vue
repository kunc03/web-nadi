<script setup lang="ts">
import { computed } from 'vue'
import { MotionConfig } from 'motion-v'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { theme, motionEnabled, initPreferences } = usePortfolioState()
initPreferences()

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
      <!-- Dual-State Architectural Nav (Hero bar at top / Frosted Pill on scroll) & Mobile Bottom Dock -->
      <MotionDockNav />

      <main class="relative w-full">
        <NuxtPage />
      </main>
    </div>
  </MotionConfig>
</template>
