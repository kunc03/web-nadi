<script setup lang="ts">
import { computed } from 'vue'
import { experienceLedger, nadiaProfile, toolCategories } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale, storyProgress, scrollToChapter } = usePortfolioState()

// Smooth progress percentage (0%..100%) inside Chapter 1 window (0.18..0.38)
const metricProgressPct = computed(() => {
  const local = (storyProgress.value - 0.17) / 0.18
  const clamped = Math.max(0.28, Math.min(1, local))
  return `${Math.round(clamped * 100)}%`
})

const marqueeTools = computed(() => {
  return toolCategories.flatMap((c) => c.items.map((i) => i.name))
})
</script>

<template>
  <section id="about" class="relative flex h-full flex-col justify-center py-12 lg:pt-20 lg:pb-8">
    <div class="mx-auto w-full max-w-[1340px] px-4 sm:px-7">
      <div class="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <!-- Left (7 cols): Counter Progress Rule, Dotted-Bounded Tech Marquee, Bio & 2-Col Ledger -->
        <div class="min-w-0 lg:col-span-7">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <span class="editorial-label font-semibold" style="color: #0891B2">
              01 · {{ locale === 'en' ? 'ABOUT & TRACK RECORD' : 'TENTANG & REKAM JEJAK' }}
            </span>
            <span class="font-mono-tech text-[11px]" style="color: var(--fg-muted)">
              {{ nadiaProfile.location }}
            </span>
          </div>

          <!-- Dotted-to-Solid Animated Counter Bar (thelonelypixel 2011—2026 motif) -->
          <div class="mt-4 flex items-center gap-4">
            <span class="font-didone text-2xl sm:text-3xl" style="color: var(--fg)">05</span>
            <div class="relative h-2 flex-1">
              <div class="dot-rule-h absolute inset-x-0 top-1/2 -translate-y-1/2" />
              <div
                class="absolute left-0 top-1/2 h-[2px] -translate-y-1/2 rounded-full transition-all duration-300"
                :style="{
                  width: metricProgressPct,
                  background: 'linear-gradient(90deg, #0891B2, #2563EB, #059669)',
                }"
              />
            </div>
            <span class="font-didone text-2xl sm:text-3xl" style="color: #059669">98%</span>
            <span class="hidden font-mono-tech text-[10px] uppercase sm:inline" style="color: var(--fg-faint)">
              ML F1 Score
            </span>
          </div>

          <h2 class="font-didone mt-5 text-3xl font-normal leading-[1.1] tracking-tight sm:text-[2.35rem]" style="color: var(--fg)">
            <span class="italic">
              {{
                locale === 'en'
                  ? 'Bridging stakeholders, ERDs, and product telemetry.'
                  : 'Menjembatani stakeholder, rancangan ERD, dan telemetri produk.'
              }}
            </span>
          </h2>

          <!-- Dotted-Bounded Stack & Tools Marquee (thelonelypixel logo strip motif) -->
          <div
            class="relative my-5 overflow-hidden py-3"
            style="-webkit-mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent); mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent)"
          >
            <div class="dot-rule-h mb-3" />
            <div class="flex w-max items-center gap-7 animate-marquee-left">
              <template v-for="dup in 2" :key="`mq-about-${dup}`">
                <span
                  v-for="tool in marqueeTools"
                  :key="`${dup}-${tool}`"
                  class="font-mono-tech text-xs font-medium whitespace-nowrap"
                  style="color: var(--fg-muted)"
                >
                  {{ tool }}
                </span>
              </template>
            </div>
            <div class="dot-rule-h mt-3" />
          </div>

          <!-- 2-Column Structured Experience & Education Ledger -->
          <div class="grid gap-4 sm:grid-cols-2">
            <div
              v-for="entry in experienceLedger"
              :key="entry.id"
              class="flex items-start justify-between gap-3 border-b pb-3"
              style="border-color: var(--border)"
            >
              <div class="min-w-0">
                <div class="font-editorial text-base font-medium leading-snug sm:text-lg" style="color: var(--fg)">
                  {{ entry.title[locale] }}
                </div>
                <div class="text-xs" style="color: var(--fg-muted)">
                  {{ entry.place }}
                </div>
              </div>
              <span
                class="shrink-0 rounded px-2 py-0.5 font-mono-tech text-[10px] font-semibold"
                :style="{ backgroundColor: `${entry.colorHex}15`, color: entry.colorHex }"
              >
                {{ entry.badge }}
              </span>
            </div>
          </div>

          <div class="mt-5">
            <button
              type="button"
              class="group inline-flex cursor-pointer items-center gap-3 font-mono-tech text-xs font-semibold uppercase tracking-wider transition-opacity hover:opacity-80"
              style="color: var(--fg)"
              @click="scrollToChapter('projects')"
            >
              <span class="underline decoration-dotted underline-offset-4">
                {{ locale === 'en' ? 'Jump to Case Studies' : 'Lihat Studi Kasus' }}
              </span>
              <PixelArrow color="#0891B2" />
            </button>
          </div>
        </div>

        <!-- Right (5 cols): Halftone Dotted Architectural Portrait Frame -->
        <div class="hidden min-w-0 lg:col-span-5 lg:block">
          <div
            class="relative rounded-2xl p-4"
            style="background-color: var(--bg-card); border: 1px solid var(--border)"
          >
            <!-- Subtle halftone dot overlay corners matching thelonelypixel portrait motif -->
            <div
              class="relative h-[370px] w-full overflow-hidden rounded-xl"
              style="background: radial-gradient(circle at 30% 25%, #fff5ec 0%, #e7f3fa 56%, #ecfdf5 100%)"
            >
              <div
                aria-hidden="true"
                class="pointer-events-none absolute inset-0 opacity-30"
                style="background-image: radial-gradient(rgba(19,34,46,0.35) 1px, transparent 1px); background-size: 6px 6px"
              />
              <img
                :src="nadiaProfile.portraitUrl"
                :alt="nadiaProfile.fullName"
                class="relative z-10 h-full w-full origin-[56%_34%] scale-[1.82] object-contain"
              />
            </div>

            <div class="mt-3 flex items-center justify-between font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">
              <span>{{ nadiaProfile.fullName }}</span>
              <span style="color: #059669">{{ nadiaProfile.university }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
