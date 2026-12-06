<script setup lang="ts">
import { MotionConfig } from 'motion-v'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { initPreferences } = usePortfolioState()
initPreferences()
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div class="ground-dark relative min-h-screen w-full overflow-x-clip" style="background-color: var(--bg); color: var(--fg)">
      <!-- Sticky Editorial Bar (switches between Espresso & Ivory grounds) + Floating Magnification Dock -->
      <MotionDockNav />

      <main class="relative">
        <NuxtPage />
      </main>
    </div>
  </MotionConfig>
</template>
