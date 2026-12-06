<script setup lang="ts">
import { MotionConfig } from 'motion-v'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { initPreferences } = usePortfolioState()
initPreferences()
</script>

<template>
  <MotionConfig reduced-motion="user">
    <div
      class="surface-paper relative min-h-screen w-full"
      style="background-color: var(--surround); padding: var(--frame-inset); color: var(--fg)"
    >
      <!-- Outer Fixed Viewport Bezel Frame Mask (thelonelypixel .framemask pattern) -->
      <div class="tlp-framemask" aria-hidden="true" />

      <!-- Top Header (Desktop Only) & Floating Dock (Mobile Only) -->
      <MotionDockNav />

      <main class="relative rounded-[var(--frame-radius)]">
        <NuxtPage />
      </main>
    </div>
  </MotionConfig>
</template>
