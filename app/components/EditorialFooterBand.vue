<script setup lang="ts">
import { computed } from 'vue'
import { nadiaProfile, projectsData, uiCopy } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale, scrollToChapter, expandedProjectId } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])
</script>

<template>
  <!-- Static Bottom Footer (releases cleanly below pinned #story-track, matching thelonelypixel .ft) -->
  <footer class="surface-paper relative border-t pt-8 pb-28 lg:pb-10" style="background-color: var(--bg); color: var(--fg); border-color: var(--border)">
    <!-- Pixel-Dotted Mountain Horizon SVG Ridge (rendered strictly in preserved palette colors) -->
    <div class="mx-auto max-w-[1340px] px-4 sm:px-7">
      <div class="mb-8 overflow-hidden rounded-xl p-4" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
        <svg viewBox="0 0 1200 130" fill="none" class="h-24 w-full sm:h-28" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M0 115 L140 72 L240 94 L410 38 L560 88 L730 28 L890 84 L1030 48 L1200 105"
            stroke="#0891B2"
            stroke-width="1.6"
            stroke-dasharray="2 5"
          />
          <path
            d="M0 122 L210 88 L350 104 L520 62 L690 98 L850 56 L1010 92 L1200 116"
            stroke="#13222E"
            stroke-opacity="0.35"
            stroke-width="1.2"
            stroke-dasharray="2 4"
          />
          <circle cx="410" cy="38" r="4" fill="#2563EB" />
          <circle cx="730" cy="28" r="5" fill="#E85A4F" />
          <circle cx="1030" cy="48" r="4" fill="#059669" />
        </svg>
      </div>

      <!-- 4-Column Structured Sitemap (thelonelypixel .ft-mid grid) -->
      <div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div class="editorial-label font-semibold" style="color: #0891B2">
            {{ locale === 'en' ? 'Role Focus' : 'Fokus Peran' }}
          </div>
          <p class="font-editorial mt-2 text-base italic" style="color: var(--fg)">
            Project Manager · System Analyst · UX Researcher · Data Analyst
          </p>
          <p class="mt-2 font-mono-tech text-[11px]" style="color: var(--fg-muted)">
            {{ nadiaProfile.location }} · {{ nadiaProfile.university }}
          </p>
        </div>

        <div>
          <div class="editorial-label font-semibold" style="color: #2563EB">
            {{ locale === 'en' ? 'Chapters' : 'Navigasi' }}
          </div>
          <ul class="mt-2.5 space-y-1.5 text-sm">
            <li>
              <button type="button" class="cursor-pointer hover:underline" style="color: var(--fg-muted)" @click="scrollToChapter('overview')">
                {{ copy.navItems[0]?.label }}
              </button>
            </li>
            <li>
              <button type="button" class="cursor-pointer hover:underline" style="color: var(--fg-muted)" @click="scrollToChapter('about')">
                {{ copy.navItems[1]?.label }}
              </button>
            </li>
            <li>
              <button type="button" class="cursor-pointer hover:underline" style="color: var(--fg-muted)" @click="scrollToChapter('projects')">
                {{ copy.navItems[2]?.label }}
              </button>
            </li>
            <li>
              <button type="button" class="cursor-pointer hover:underline" style="color: var(--fg-muted)" @click="scrollToChapter('skills')">
                {{ copy.navItems[3]?.label }}
              </button>
            </li>
            <li>
              <button type="button" class="cursor-pointer hover:underline" style="color: var(--fg-muted)" @click="scrollToChapter('workflow')">
                {{ copy.navItems[4]?.label }}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <div class="editorial-label font-semibold" style="color: #059669">
            {{ locale === 'en' ? 'Case Studies' : 'Studi Kasus' }}
          </div>
          <ul class="mt-2.5 space-y-1.5 text-sm">
            <li v-for="p in projectsData" :key="`ft-${p.id}`">
              <button
                type="button"
                class="cursor-pointer text-left hover:underline"
                style="color: var(--fg-muted)"
                @click="expandedProjectId = p.id"
              >
                {{ p.number }} · {{ p.title }}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <div class="editorial-label font-semibold" style="color: #E11D48">
            {{ locale === 'en' ? 'Direct Connect' : 'Kontak Langsung' }}
          </div>
          <ul class="mt-2.5 space-y-2 text-xs font-mono-tech">
            <li>
              <a :href="`mailto:${nadiaProfile.email}`" class="wavy-link" style="color: #2563EB">
                {{ nadiaProfile.email }}
              </a>
            </li>
            <li>
              <a :href="nadiaProfile.linkedinUrl" target="_blank" rel="noopener" class="wavy-link" style="color: #0891B2">
                linkedin.com/in/{{ nadiaProfile.linkedinHandle }}
              </a>
            </li>
            <li>
              <a :href="nadiaProfile.phoneHref" class="wavy-link" style="color: #059669">
                {{ nadiaProfile.phoneDisplay }}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="dot-rule-h mt-8" />
      <div class="mt-4 flex flex-col items-center justify-between gap-2 text-xs sm:flex-row" style="color: var(--fg-muted)">
        <span class="font-editorial italic">{{ copy.footerNote }}</span>
        <span class="font-mono-tech text-[10.5px]">Semarang · ID</span>
      </div>
    </div>
  </footer>
</template>
