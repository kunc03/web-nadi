<script setup lang="ts">
import { usePortfolioState } from '~/composables/usePortfolioState'

const { theme, activeSection } = usePortfolioState()
</script>

<template>
  <div>
    <!-- Pinned Virtual Story Track on Desktop (thelonelypixel 6-Chapter Scroll Pattern); natural flow on Mobile < 1024px -->
    <div id="story-track" class="relative lg:h-[580vh]">
      <div
        id="story-stage"
        class="relative rounded-t-[var(--frame-radius)] lg:sticky lg:top-[var(--frame-inset)] lg:h-[calc(100vh-var(--frame-inset)*2)] lg:overflow-hidden"
        style="background-color: var(--paper)"
      >
        <!-- Chapter 0: Hero + Right Curved Dotted Orbital Wheel -->
        <div
          :class="[
            theme === 'vibrant' ? 'surface-curtain' : 'surface-paper',
            activeSection === 'overview'
              ? 'lg:z-10 lg:opacity-100 lg:pointer-events-auto lg:scale-100'
              : 'lg:z-0 lg:opacity-0 lg:pointer-events-none lg:scale-[0.985]',
          ]"
          class="relative transition-all duration-500 ease-out lg:absolute lg:inset-0"
          style="background-color: var(--bg); color: var(--fg)"
        >
          <HeroNadiaStage />
        </div>

        <!-- Chapter 1: About, Counter Progress Rule, Dotted Marquee & Halftone Portrait -->
        <div
          :class="
            activeSection === 'about'
              ? 'lg:z-10 lg:opacity-100 lg:pointer-events-auto lg:translate-y-0'
              : 'lg:z-0 lg:opacity-0 lg:pointer-events-none lg:translate-y-2'
          "
          class="surface-paper relative transition-all duration-500 ease-out lg:absolute lg:inset-0"
          style="background-color: var(--bg); color: var(--fg)"
        >
          <EditorialAboutChapter />
        </div>

        <!-- Chapter 2: 3D Helical Case Studies Sweep / Gallery / Index -->
        <div
          :class="
            activeSection === 'projects'
              ? 'lg:z-10 lg:opacity-100 lg:pointer-events-auto lg:translate-y-0'
              : 'lg:z-0 lg:opacity-0 lg:pointer-events-none lg:translate-y-2'
          "
          class="surface-paper relative transition-all duration-500 ease-out lg:absolute lg:inset-0 lg:overflow-y-auto modal-scroll"
          style="background-color: var(--bg); color: var(--fg)"
        >
          <AppStoreProjectsGrid />
        </div>

        <!-- Chapter 3: Capabilities Dotted-to-Solid Playground + Priority Blueprint -->
        <div
          :class="
            activeSection === 'skills'
              ? 'lg:z-10 lg:opacity-100 lg:pointer-events-auto lg:translate-y-0'
              : 'lg:z-0 lg:opacity-0 lg:pointer-events-none lg:translate-y-2'
          "
          class="surface-paper relative transition-all duration-500 ease-out lg:absolute lg:inset-0"
          style="background-color: var(--bg); color: var(--fg)"
        >
          <SkillsReorderSection />
        </div>

        <!-- Chapter 4: Interactive PUGO Delivery Kanban Board -->
        <div
          :class="
            activeSection === 'workflow'
              ? 'lg:z-10 lg:opacity-100 lg:pointer-events-auto lg:translate-y-0'
              : 'lg:z-0 lg:opacity-0 lg:pointer-events-none lg:translate-y-2'
          "
          class="surface-paper relative transition-all duration-500 ease-out lg:absolute lg:inset-0"
          style="background-color: var(--bg); color: var(--fg)"
        >
          <WorkflowKanbanDemo />
        </div>

        <!-- Chapter 5: Dual Opposing Marquee + Vertical --vdots Split Contact & FAQ -->
        <div
          :class="
            activeSection === 'contact'
              ? 'lg:z-10 lg:opacity-100 lg:pointer-events-auto lg:translate-y-0'
              : 'lg:z-0 lg:opacity-0 lg:pointer-events-none lg:translate-y-2'
          "
          class="surface-paper relative transition-all duration-500 ease-out lg:absolute lg:inset-0 lg:overflow-y-auto modal-scroll"
          style="background-color: var(--bg); color: var(--fg)"
        >
          <ContactAccordionHub />
        </div>
      </div>
    </div>

    <!-- Static Dotted Mountain Ridge & 4-Column Sitemap Footer below #story-track -->
    <EditorialFooterBand />
  </div>
</template>
