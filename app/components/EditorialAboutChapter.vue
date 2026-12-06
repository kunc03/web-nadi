<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowUpRight, Copy, Check, ArrowRight } from 'lucide-vue-next'
import { experienceLedger, nadiaProfile } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale, motionEnabled, scrollToSection } = usePortfolioState()
const emailCopied = ref(false)
const hoveredPortrait = ref(false)

const marqueeDisciplines = computed(() =>
  locale.value === 'en'
    ? ['PROJECT MANAGEMENT', 'SYSTEM ANALYSIS', 'UX RESEARCH', 'DATA SCIENCE & ML', 'QUALITY ASSURANCE']
    : ['MANAJEMEN PROYEK', 'ANALISIS SISTEM', 'RISET UX', 'DATA SCIENCE & ML', 'QUALITY ASSURANCE'],
)

const copyEmail = async () => {
  try {
    await navigator.clipboard.writeText(nadiaProfile.email)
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
            <span class="font-didone italic" style="color: var(--acc)">•</span>
          </span>
        </template>
      </div>
    </div>

    <!-- #about Editorial Darkroom Portrait + Overlapping Heading + Experience Ledger -->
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
            {{ nadiaProfile.location }}
          </span>
        </div>

        <!-- Centered Studio Portrait Tray with Giant Overlapping Display Type (vandanar.design #about motif) -->
        <div class="relative my-12 flex flex-col items-center justify-center sm:my-16">
          <div
            class="pointer-events-none z-20 flex w-full flex-col justify-between gap-2 select-none lg:flex-row lg:items-center lg:px-4"
          >
            <span class="text-4xl font-normal tracking-[-0.03em] sm:text-6xl lg:text-[5.5rem]" style="color: var(--fg)">
              {{ locale === 'en' ? 'HI, I’M' : 'HALO, SAYA' }}
            </span>
            <span
              class="self-end font-didone text-5xl font-normal italic tracking-[-0.03em] sm:text-7xl lg:self-auto lg:text-[6rem]"
              style="color: var(--acc)"
            >
              NADIA.
            </span>
          </div>

          <div
            class="group relative z-10 -mt-3 w-full max-w-[340px] cursor-pointer sm:-mt-8 sm:max-w-[370px]"
            @mouseenter="hoveredPortrait = true"
            @mouseleave="hoveredPortrait = false"
          >
            <div
              class="card-surface overflow-hidden rounded-2xl p-3 shadow-lg"
            >
              <div
                class="relative aspect-[4/5] w-full overflow-hidden rounded-xl"
                style="background: radial-gradient(circle at 30% 20%, #f5efe6 0%, #e5eef5 58%, #e4f3eb 100%)"
              >
                <div
                  aria-hidden="true"
                  class="pointer-events-none absolute inset-0 opacity-20"
                  style="background-image: radial-gradient(rgba(17,19,21,0.38) 1px, transparent 1px); background-size: 6px 6px"
                />
                <img
                  :src="nadiaProfile.portraitUrl"
                  :alt="nadiaProfile.fullName"
                  class="relative z-10 h-full w-full origin-[56%_34%] scale-[1.8] object-contain transition-all duration-500"
                  :style="{
                    filter: hoveredPortrait ? 'grayscale(0%) contrast(1.02)' : 'grayscale(62%) contrast(1.06)',
                  }"
                />
              </div>
              <div class="mt-2.5 flex items-center justify-between px-1 font-mono-tech text-[10px] uppercase tracking-wider" style="color: var(--fg-muted)">
                <span>{{ hoveredPortrait ? 'Studio Portrait · Live Color' : 'Hover Portrait to Develop' }}</span>
                <span style="color: var(--emerald)">BINUS CS</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 12-Col Editorial Bio & Structured HRD Experience Ledger -->
        <div class="grid items-start gap-10 hairline-t pt-12 lg:grid-cols-12">
          <!-- Left 6 cols: Narrative & Pill CTAs -->
          <div class="space-y-6 lg:col-span-6">
            <h2 class="font-didone text-3xl font-normal italic leading-[1.12] sm:text-4xl" style="color: var(--fg)">
              {{
                locale === 'en'
                  ? 'Where analytical structure meets real-world execution.'
                  : 'Menyatukan analisis terstruktur dengan eksekusi produk nyata.'
              }}
            </h2>
            <p class="text-base leading-[1.7] sm:text-[1.06rem]" style="color: var(--fg-muted)">
              {{ nadiaProfile.introBio[locale] }}
            </p>
            <p class="text-sm leading-[1.7]" style="color: var(--fg-muted)">
              {{
                locale === 'en'
                  ? 'Hands-on with relational ERDs (Draw.io & MySQL), Agile sprint execution (Jira & Kanban), mobile/IoT prototyping (Kotlin, Arduino ESP8266), and machine learning research (Python, Random Forest, SVM).'
                  : 'Berpengalaman langsung merancang ERD relasional (Draw.io & MySQL), mengelola sprint Agile (Jira & Kanban), membangun prototipe IoT/Mobile (Kotlin, Arduino ESP8266), serta riset machine learning (Python, Random Forest, SVM).'
              }}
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
                :href="nadiaProfile.linkedinUrl"
                target="_blank"
                rel="noopener"
                class="pill-outline h-10 px-5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
              >
                <span>LinkedIn</span>
                <ArrowUpRight class="h-3.5 w-3.5" />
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
                v-for="entry in experienceLedger"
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
