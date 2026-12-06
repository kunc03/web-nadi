<script setup lang="ts">
import { MotionConfig } from 'motion-v'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { initPreferences } = usePortfolioState()
initPreferences()
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div class="surface-paper relative min-h-screen w-full" style="background-color: var(--bg); color: var(--fg)">
      <!-- Floating Sticky Editorial Bar + Bottom Cursor Magnification Dock -->
      <MotionDockNav />

      <main class="relative">
        <NuxtPage />
      </main>
    </div>
  </MotionConfig>
</template>
