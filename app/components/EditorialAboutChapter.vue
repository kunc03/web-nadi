<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowUpRight, Copy, Check, ArrowRight, Download } from 'lucide-vue-next'
import { usePortfolioState } from '~/composables/usePortfolioState'

const {
  content,
  locale,
  motionEnabled,
  cvHref,
  cvDownloadName,
  cvIsDirect,
  scrollToSection,
} = usePortfolioState()
const profile = computed(() => content.value.profile)
const copy = computed(() => content.value.uiCopy[locale.value])
const experienceList = computed(() => content.value.experienceLedger)
const emailCopied = ref(false)

const marqueeDisciplines = computed(() =>
  locale.value === 'en'
    ? ['PROJECT MANAGEMENT', 'SYSTEM ANALYSIS', 'UX RESEARCH', 'DATA SCIENCE & ML', 'QUALITY ASSURANCE']
    : ['MANAJEMEN PROYEK', 'ANALISIS SISTEM', 'RISET UX', 'DATA SCIENCE & ML', 'QUALITY ASSURANCE'],
)

const copyEmail = async () => {
  try {
    await navigator.clipboard.writeText(profile.value.email)
    emailCopied.value = true
    setTimeout(() => {
      emailCopied.value = false
    }, 2000)
  } catch {
    // Ignore clipboard fallback
  }
}
</script>

<template>
  <div>
    <!-- Full-Bleed Architectural Marquee Band (vandanar.design .band motif) -->
    <div
      class="relative overflow-hidden hairline-t hairline-b py-6 sm:py-8"
      style="background-color: var(--bg)"
    >
      <div
        class="flex w-max items-center gap-10"
        :class="motionEnabled ? 'animate-marquee-slow' : ''"
      >
        <template v-for="dup in 3" :key="`band-${dup}`">
          <span
            v-for="item in marqueeDisciplines"
            :key="`${dup}-${item}`"
            class="flex items-center gap-10 whitespace-nowrap text-2xl font-normal tracking-[-0.02em] sm:text-4xl lg:text-[3.1rem]"
            style="color: var(--fg)"
          >
            <span>{{ item }}</span>
            <span class="font-didone font-semibold" style="color: var(--acc)">•</span>
          </span>
        </template>
      </div>
    </div>

    <!-- #about Architectural Bio + Track Record Ledger (Profile Picture is strictly inside Hero Intro) -->
    <section id="about" class="relative py-20 sm:py-28" style="background-color: var(--bg)">
      <div class="container-gallery">
        <!-- Section Label -->
        <div class="flex items-center justify-between gap-3 hairline-b pb-5">
          <div class="flex items-center gap-3">
            <span class="h-px w-8" style="background-color: var(--border-strong)" />
            <span class="editorial-label font-semibold" style="color: #0891B2">
              02 · {{ locale === 'en' ? 'ABOUT & TRACK RECORD' : 'TENTANG & REKAM JEJAK' }}
            </span>
          </div>
          <span class="font-mono-tech text-[11px]" style="color: var(--fg-muted)">
            {{ profile.location }}
          </span>
        </div>

        <!-- 12-Col Editorial Bio & Structured HRD Experience Ledger -->
        <div class="mt-10 grid items-start gap-10 lg:mt-12 lg:grid-cols-12">
          <!-- Left 6 cols: Narrative & Pill CTAs -->
          <div class="space-y-6 lg:col-span-6">
            <h2 class="font-didone text-3xl font-medium italic leading-[1.12] sm:text-4xl" style="color: var(--fg)">
              {{ copy.aboutHeading }}
            </h2>
            <p class="text-base leading-[1.7] sm:text-[1.06rem]" style="color: var(--fg-muted)">
              {{ profile.introBio[locale] }}
            </p>
            <p class="text-sm leading-[1.7]" style="color: var(--fg-muted)">
              {{ copy.aboutSecondaryBio }}
            </p>

            <div class="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                class="pill-solid h-10 cursor-pointer px-5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
                @click="copyEmail"
              >
                <Check v-if="emailCopied" class="h-3.5 w-3.5" />
                <Copy v-else class="h-3.5 w-3.5" />
                <span>{{ emailCopied ? 'Email Copied' : 'Copy Email' }}</span>
              </button>

              <a
                :href="profile.linkedinUrl"
                target="_blank"
                rel="noopener"
                class="pill-outline h-10 px-5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
              >
                <span>LinkedIn</span>
                <ArrowUpRight class="h-3.5 w-3.5" />
              </a>

              <a
                v-if="cvHref"
                :href="cvHref"
                :download="cvIsDirect ? cvDownloadName : undefined"
                :target="cvIsDirect ? undefined : '_blank'"
                :rel="cvIsDirect ? undefined : 'noopener noreferrer'"
                class="pill-outline h-10 cursor-pointer px-5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
              >
                <Download class="h-3.5 w-3.5" />
                <span>{{ copy.heroDownloadCv }}</span>
              </a>

              <button
                type="button"
                class="pill-outline h-10 cursor-pointer px-5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
                @click="scrollToSection('playground')"
              >
                <span>{{ locale === 'en' ? 'Skills & Workflow' : 'Keahlian & Alur' }}</span>
                <ArrowRight class="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <!-- Right 6 cols: Scannable HRD Experience & Education Ledger -->
          <div class="lg:col-span-6">
            <div class="editorial-label mb-4 font-semibold" style="color: var(--fg-muted)">
              {{ locale === 'en' ? 'Experience, Leadership & Research Record' : 'Rekam Jejak Pengalaman & Akademik' }}
            </div>

            <div class="hairline-t">
              <div
                v-for="entry in experienceList"
                :key="entry.id"
                class="flex items-start justify-between gap-4 hairline-b py-4 transition-colors hover:bg-black/[0.015]"
              >
                <div class="min-w-0">
                  <div class="text-base font-medium leading-snug sm:text-lg" style="color: var(--fg)">
                    {{ entry.title[locale] }}
                  </div>
                  <div class="mt-0.5 text-xs sm:text-sm" style="color: var(--fg-muted)">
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
  </div>
</template>
