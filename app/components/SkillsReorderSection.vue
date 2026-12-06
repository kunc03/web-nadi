<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence, ReorderGroup } from 'motion-v'
import { Layers } from 'lucide-vue-next'
import {
  initialPriorities,
  toolCategories,
  nadiaProfile,
  uiCopy,
  type ReorderCompetency,
} from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale, storyProgress } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const skillTagPalette = ['#2563EB', '#0891B2', '#059669', '#E11D48', '#D97706', '#7C3AED', '#0D9488', '#4F46E5']

// Motion Demo #3: Live Drag-to-Reorder Priorities
const priorities = ref<ReorderCompetency[]>([...initialPriorities])

// Playground Switch inside Left Box (Priorities Reorder vs Tools Explorer)
const playgroundTab = ref<'reorder' | 'tools'>('reorder')

// Tabbed Tools Matrix
const activeToolCat = ref(toolCategories[0]!.id)
const currentToolGroup = computed(
  () => toolCategories.find((c) => c.id === activeToolCat.value) ?? toolCategories[0]!,
)

// Border morphs from dotted/dashed to crisp solid when Chapter 3 centers in view (thelonelypixel Ch. 3 pattern)
const isFrameLocked = computed(() => storyProgress.value >= 0.57 && storyProgress.value <= 0.74)
</script>

<template>
  <section id="skills" class="relative flex h-full flex-col justify-center border-t py-14 lg:border-t-0 lg:pt-20 lg:pb-8" style="border-color: var(--border)">
    <div class="mx-auto w-full max-w-[1340px] px-4 sm:px-7">
      <!-- Top Header Rail -->
      <div class="flex flex-wrap items-center justify-between gap-2 border-b pb-3.5" style="border-color: var(--border)">
        <span class="editorial-label font-semibold" style="color: #059669">
          03 · {{ copy.skillsEyebrow }}
        </span>
        <span class="font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">
          {{ locale === 'en' ? 'Drag priorities & inspect stack' : 'Seret prioritas & cek tools' }}
        </span>
      </div>

      <div class="mt-6 grid items-start gap-8 lg:grid-cols-12">
        <!-- Left (6 cols): Dotted-to-Solid Framed Interactive Playground (thelonelypixel hs-caps__box) -->
        <div class="min-w-0 lg:col-span-6">
          <div
            class="rounded-2xl p-4 transition-all duration-500 sm:p-5"
            :style="{
              backgroundColor: 'var(--bg-card)',
              borderStyle: isFrameLocked ? 'solid' : 'dashed',
              borderWidth: '1.5px',
              borderColor: isFrameLocked ? '#059669' : 'var(--border-strong)',
            }"
          >
            <!-- Playground Mode Switch (Uniform h-8) -->
            <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div
                class="inline-flex h-8 items-center rounded-md p-0.5 font-mono-tech text-[10.5px] font-semibold"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <button
                  type="button"
                  class="inline-flex h-full cursor-pointer items-center rounded px-2.5 leading-none transition-colors"
                  :style="{
                    backgroundColor: playgroundTab === 'reorder' ? '#059669' : 'transparent',
                    color: playgroundTab === 'reorder' ? '#ffffff' : 'var(--fg-muted)',
                  }"
                  @click="playgroundTab = 'reorder'"
                >
                  {{ locale === 'en' ? 'Drag Priorities' : 'Urut Prioritas' }}
                </button>
                <button
                  type="button"
                  class="inline-flex h-full cursor-pointer items-center rounded px-2.5 leading-none transition-colors"
                  :style="{
                    backgroundColor: playgroundTab === 'tools' ? '#0891B2' : 'transparent',
                    color: playgroundTab === 'tools' ? '#ffffff' : 'var(--fg-muted)',
                  }"
                  @click="playgroundTab = 'tools'"
                >
                  {{ locale === 'en' ? 'Tools Stack' : 'Daftar Alat' }}
                </button>
              </div>
              <span class="font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                {{ playgroundTab === 'reorder' ? copy.reorderHint : copy.toolsTitle }}
              </span>
            </div>

            <!-- Reorder Stack (compact so all 5 cards fit 700px pinned stage cleanly) -->
            <div v-if="playgroundTab === 'reorder'">
              <ReorderGroup
                v-model:values="priorities"
                axis="y"
                as="ul"
                class="space-y-2"
              >
                <ReorderPriorityCard
                  v-for="(item, idx) in priorities"
                  :key="item.id"
                  :item="item"
                  :index="idx"
                  :locale="locale"
                />
              </ReorderGroup>
            </div>

            <!-- Tools Explorer Tabbed Grid -->
            <div v-else>
              <div
                class="grid grid-cols-3 gap-1 rounded-lg p-1"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <button
                  v-for="cat in toolCategories"
                  :key="cat.id"
                  type="button"
                  class="relative inline-flex h-8 min-w-0 cursor-pointer items-center justify-center rounded px-2 font-mono-tech text-[10.5px] font-semibold leading-none whitespace-nowrap transition-colors"
                  :style="{ color: activeToolCat === cat.id ? '#ffffff' : 'var(--fg-muted)' }"
                  @click="activeToolCat = cat.id"
                >
                  <motion.span
                    v-if="activeToolCat === cat.id"
                    layout-id="nadia-tool-tab"
                    :transition="{ type: 'spring', stiffness: 420, damping: 32 }"
                    class="absolute inset-0 z-0 rounded"
                    style="background: linear-gradient(135deg, #0891B2, #2563EB)"
                  />
                  <span class="relative z-10 block text-center">{{ cat.label[locale] }}</span>
                </button>
              </div>

              <div class="mt-4 min-h-[260px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    :key="currentToolGroup.id"
                    :initial="{ opacity: 0, y: 6 }"
                    :animate="{ opacity: 1, y: 0 }"
                    :exit="{ opacity: 0, y: -6 }"
                    :transition="{ duration: 0.18 }"
                    class="grid grid-cols-1 gap-2 sm:grid-cols-2"
                  >
                    <div
                      v-for="tool in currentToolGroup.items"
                      :key="tool.name"
                      class="rounded-lg p-2.5"
                      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                    >
                      <div class="text-xs font-bold" style="color: var(--fg)">{{ tool.name }}</div>
                      <div class="mt-0.5 font-mono-tech text-[10px]" style="color: var(--fg-muted)">{{ tool.note }}</div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        <!-- Right (6 cols): Live-Synced Dotted-Leader Blueprint & Core Skills -->
        <div class="min-w-0 space-y-5 lg:col-span-6">
          <div>
            <h2 class="font-didone text-3xl font-normal tracking-tight sm:text-[2.3rem]" style="color: var(--fg)">
              <span class="italic">{{ copy.skillsTitle }}</span>
            </h2>
            <p class="font-editorial mt-2 text-base leading-relaxed" style="color: var(--fg-muted)">
              {{ copy.skillsSubtitle }}
            </p>
          </div>

          <!-- Dotted-Leader Blueprint -->
          <div class="card-surface rounded-xl p-5">
            <div class="flex items-center justify-between border-b pb-2.5" style="border-color: var(--border)">
              <span class="editorial-label font-semibold" style="color: var(--fg)">
                {{ locale === 'en' ? 'Priority Blueprint' : 'Urutan Kapabilitas' }}
              </span>
              <span class="font-mono-tech text-[10px]" style="color: #059669">
                {{ locale === 'en' ? 'Live-synced' : 'Sinkron langsung' }}
              </span>
            </div>

            <div class="mt-3.5 space-y-2.5">
              <div
                v-for="(p, pIdx) in priorities"
                :key="`ledger-${p.id}`"
                class="flex items-baseline gap-1 text-sm"
              >
                <span class="shrink-0 font-mono-tech text-[11px] font-bold" :style="{ color: p.colorHex }">
                  0{{ pIdx + 1 }}
                </span>
                <span class="font-editorial truncate text-base font-medium sm:text-[17px]" style="color: var(--fg)">
                  {{ p.title[locale] }}
                </span>
                <span class="dotted-leader hidden sm:block" aria-hidden="true" />
                <span
                  class="ml-auto shrink-0 rounded px-2 py-0.5 font-mono-tech text-[10px] font-semibold"
                  :style="{ backgroundColor: `${p.colorHex}14`, color: p.colorHex }"
                >
                  {{ p.tools.slice(0, 2).join(' · ') }}
                </span>
              </div>
            </div>
          </div>

          <!-- 8 Colorful Core Skills Chips -->
          <div>
            <div class="mb-2.5 flex items-center gap-2 font-mono-tech text-[10.5px] font-semibold uppercase tracking-wider" style="color: var(--fg-muted)">
              <Layers class="h-3.5 w-3.5" style="color: #E11D48" />
              <span>Technical Skills</span>
            </div>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="(skill, sIdx) in nadiaProfile.technicalSkills"
                :key="skill"
                class="rounded-full px-3 py-1 font-mono-tech text-[11px] font-semibold"
                :style="{
                  backgroundColor: `${skillTagPalette[sIdx % skillTagPalette.length]}14`,
                  border: `1px solid ${skillTagPalette[sIdx % skillTagPalette.length]}38`,
                  color: skillTagPalette[sIdx % skillTagPalette.length],
                }"
              >
                {{ skill }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
