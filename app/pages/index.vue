<script setup lang="ts">
import { usePortfolioState } from '~/composables/usePortfolioState'

const { theme, modalReturning } = usePortfolioState()
</script>

<template>
  <div>
    <!-- Sticky Hero Curtain (siman.li sticky paper-over-hero rhythm) -->
    <div
      :class="theme === 'vibrant' ? 'surface-curtain' : 'surface-paper'"
      class="lg:sticky lg:top-0 lg:z-0"
      style="background-color: var(--bg); color: var(--fg)"
    >
      <HeroNadiaStage />
    </div>

    <!-- Rising Colorful Paper Sheet Overlay (elevates cleanly during modal close animation) -->
    <div
      id="paper-sheet"
      class="surface-paper relative shadow-[0_-24px_60px_rgba(14,36,49,0.22)]"
      :style="{
        backgroundColor: 'var(--bg)',
        color: 'var(--fg)',
        zIndex: modalReturning ? 90 : 10,
      }"
    >
      <AppStoreProjectsGrid />
      <SkillsReorderSection />
      <WorkflowKanbanDemo />
      <ContactAccordionHub />
    </div>
  </div>
</template>
