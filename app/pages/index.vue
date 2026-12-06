<script setup lang="ts">
import { usePortfolioState } from '~/composables/usePortfolioState'

const { theme } = usePortfolioState()
</script>

<template>
  <div>
    <!-- Upper Half: Deep Espresso Editorial Ground (#332119) -->
    <div :class="theme === 'espresso' ? 'ground-dark' : 'ground-dark'" style="background-color: var(--bg); color: var(--fg)">
      <HeroNadiaStage />
      <SkillsReorderSection />
    </div>

    <!-- Lower Half: Warm Ivory Print Ground (#F4F0E7) unless toggled to Full Espresso -->
    <div
      id="ivory-ground"
      :class="theme === 'espresso' ? 'ground-dark' : 'ground-light'"
      style="background-color: var(--bg); color: var(--fg)"
    >
      <WorkflowKanbanDemo />
      <AppStoreProjectsGrid />
      <ContactAccordionHub />
    </div>
  </div>
</template>
