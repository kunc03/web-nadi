<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { content, locale, motionEnabled } = usePortfolioState()
const copy = computed(() => content.value.uiCopy[locale.value])

const sectionRef = ref<HTMLElement | null>(null)
const progress = ref(0)

const words = computed(() => copy.value.manifestoLead.split(' '))

const wordOpacity = (idx: number, total: number) => {
  if (!motionEnabled.value) return 1
  const threshold = (idx / Math.max(1, total - 1)) * 0.78
  const raw = (progress.value - threshold) / 0.22
  return Math.max(0.18, Math.min(1, 0.18 + Math.max(0, Math.min(1, raw)) * 0.82))
}

const syncIntroProgress = () => {
  if (!import.meta.client || !sectionRef.value) return
  const rect = sectionRef.value.getBoundingClientRect()
  const scrollable = Math.max(1, rect.height - window.innerHeight)
  const p = Math.max(0, Math.min(1, -rect.top / scrollable))
  progress.value = window.innerWidth >= 1024 ? p : Math.max(0.45, Math.min(1, (window.innerHeight - rect.top) / (window.innerHeight * 0.8)))
}

onMounted(() => {
  syncIntroProgress()
  window.addEventListener('scroll', syncIntroProgress, { passive: true })
  window.addEventListener('resize', syncIntroProgress, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', syncIntroProgress)
  window.removeEventListener('resize', syncIntroProgress)
})
</script>

<template>
  <!-- vandanar.design #intro Sticky Word-by-Word Scroll Scrub Statement + HRD Key Metrics -->
  <section
    id="intro"
    ref="sectionRef"
    class="relative hairline-t lg:min-h-[145vh]"
    style="background-color: var(--bg)"
  >
    <div class="flex flex-col justify-center py-20 lg:sticky lg:top-0 lg:min-h-screen lg:py-16">
      <div class="container-gallery">
        <div class="mb-6 flex items-center justify-center gap-3">
          <span class="h-px w-8" style="background-color: var(--border-strong)" />
          <span class="editorial-label" style="color: var(--fg-muted)">
            {{ locale === 'en' ? 'EXECUTIVE SUMMARY' : 'RINGKASAN EKSEKUTIF' }}
          </span>
          <span class="h-px w-8" style="background-color: var(--border-strong)" />
        </div>

        <p
          class="mx-auto max-w-[30ch] text-left text-[1.55rem] font-normal leading-[1.24] tracking-[-0.02em] sm:text-center sm:text-[2.25rem] lg:text-[2.65rem]"
          style="color: var(--fg)"
        >
          <span
            v-for="(w, idx) in words"
            :key="`${locale}-w-${idx}`"
            class="inline-block transition-opacity duration-150"
            :style="{ opacity: wordOpacity(idx, words.length) }"
          >
            {{ w }}&nbsp;
          </span>
        </p>

        <!-- Center Hairline Progress Bar (vandanar.design 120px progress rule) -->
        <div class="mx-auto mt-8 h-px w-32 overflow-hidden" style="background-color: var(--border)">
          <div
            class="h-full transition-all duration-100"
            :style="{
              width: `${Math.round(Math.max(0.12, progress) * 100)}%`,
              backgroundColor: 'var(--fg)',
            }"
          />
        </div>

        <!-- 4 Scannable HRD Impact Proof Metrics -->
        <div class="mt-14 grid grid-cols-2 gap-6 hairline-t pt-8 lg:grid-cols-4">
          <div
            v-for="(stat, sIdx) in copy.manifestoStats"
            :key="stat.value"
            class="space-y-1.5"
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
    </div>
  </section>
</template>
