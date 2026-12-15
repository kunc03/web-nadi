<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight } from 'lucide-vue-next'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { content, locale } = usePortfolioState()
const profile = computed(() => content.value.profile)
const copy = computed(() => content.value.uiCopy[locale.value])
const experienceList = computed(() => content.value.experienceLedger)
</script>

<template>
  <section id="about" class="relative hairline-t py-16 sm:py-20">
    <div class="container-gallery">
      <!-- Section Rail -->
      <div class="flex items-center justify-between gap-3 hairline-b pb-5">
        <div class="flex items-center gap-3">
          <span class="h-px w-8" style="background-color: var(--border-strong)" />
          <span class="editorial-label font-semibold" style="color: #0891B2">
            02 · {{ locale === 'en' ? 'EXPERIENCE & EDUCATION' : 'PENGALAMAN & PENDIDIKAN' }}
          </span>
        </div>
        <span class="font-mono-tech text-[11px]" style="color: var(--fg-muted)">
          {{ profile.location }}
        </span>
      </div>

      <!-- Focused 12-Col Layout: Concise Context + Experience Ledger -->
      <div class="mt-8 grid items-start gap-10 lg:mt-10 lg:grid-cols-12">
        <!-- Left 5 cols: Concise Positioning (no duplicate Hero bio or repeated buttons) -->
        <div class="space-y-5 lg:col-span-5">
          <h2 class="font-didone text-2xl font-medium italic leading-[1.15] sm:text-3xl lg:text-4xl" style="color: var(--fg)">
            {{ copy.aboutHeading }}
          </h2>
          <p v-if="copy.aboutSecondaryBio" class="text-sm leading-[1.7] sm:text-base" style="color: var(--fg-muted)">
            {{ copy.aboutSecondaryBio }}
          </p>

          <div class="pt-1">
            <a
              :href="profile.linkedinUrl"
              target="_blank"
              rel="noopener"
              class="pill-outline h-10 px-5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
            >
              <span>LinkedIn Profile</span>
              <ArrowUpRight class="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <!-- Right 7 cols: Scannable HRD Experience & Education Ledger -->
        <div class="lg:col-span-7">
          <div class="hairline-t">
            <div
              v-for="entry in experienceList"
              :key="entry.id"
              class="flex items-start justify-between gap-4 hairline-b py-4"
            >
              <div class="min-w-0">
                <div class="text-base font-medium leading-snug sm:text-lg" style="color: var(--fg)">
                  {{ entry.title[locale] }}
                </div>
                <div class="mt-1 text-xs sm:text-sm" style="color: var(--fg-muted)">
                  {{ entry.place }}
                </div>
              </div>
              <span
                class="shrink-0 rounded-full px-3 py-1 font-mono-tech text-[10.5px] font-semibold"
                :style="{ backgroundColor: `${entry.colorHex}15`, color: entry.colorHex, border: `1px solid ${entry.colorHex}30` }"
              >
                {{ entry.badge }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
