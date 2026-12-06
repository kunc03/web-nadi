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

const { locale } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const skillTagPalette = ['#2563EB', '#0891B2', '#059669', '#E11D48', '#D97706', '#7C3AED', '#0D9488', '#4F46E5']

// Motion Demo #3: Live Drag-to-Reorder Priorities synced with Dotted-Leader Matrix
const priorities = ref<ReorderCompetency[]>([...initialPriorities])

// Tabbed Tools Matrix
const activeToolCat = ref(toolCategories[0]!.id)
const currentToolGroup = computed(
  () => toolCategories.find((c) => c.id === activeToolCat.value) ?? toolCategories[0]!,
)
</script>

<template>
  <section id="skills" class="relative border-t py-16 sm:py-24" style="border-color: var(--border)">
    <div class="mx-auto max-w-6xl px-4 sm:px-8">
      <!-- Section Top Rail -->
      <div class="border-b pb-4" style="border-color: var(--border)">
        <span class="editorial-label font-semibold" style="color: #0891B2">
          {{ copy.skillsEyebrow }}
        </span>
      </div>

      <motion.div
        :initial="{ opacity: 0, y: 16 }"
        :while-in-view="{ opacity: 1, y: 0 }"
        :in-view-options="{ once: true, amount: 0.2 }"
        class="mt-8 max-w-2xl"
      >
        <h2 class="font-didone text-3xl font-normal tracking-tight sm:text-[2.65rem]" style="color: var(--fg)">
          <span class="italic">{{ copy.skillsTitle }}</span>
        </h2>
        <p class="font-editorial mt-3 text-base leading-relaxed sm:text-lg" style="color: var(--fg-muted)">
          {{ copy.skillsSubtitle }}
        </p>
      </motion.div>

      <div class="mt-10 grid items-start gap-8 lg:grid-cols-12">
        <!-- Left (6 cols): Interactive Multi-Hue ReorderGroup Sprint Priority Board -->
        <div class="min-w-0 lg:col-span-6">
          <div class="mb-3 flex items-center justify-between gap-2">
            <span class="font-mono-tech text-[11px] font-semibold uppercase tracking-wider" style="color: var(--fg-muted)">
              {{ copy.reorderLabel }}
            </span>
            <span class="font-mono-tech text-[10.5px] font-semibold" style="color: #0891B2">
              {{ copy.reorderHint }}
            </span>
          </div>

          <ReorderGroup
            v-model:values="priorities"
            axis="y"
            as="ul"
            class="space-y-3"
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

        <!-- Right (6 cols): siman.li Dotted-Leader Live Sync Matrix + Tools Explorer -->
        <div class="min-w-0 space-y-6 lg:col-span-6">
          <!-- Dotted-Leader Capability Ledger (updates live with Reorder drag!) -->
          <div class="card-surface rounded-xl p-5 sm:p-6">
            <div class="flex items-center justify-between border-b pb-3" style="border-color: var(--border)">
              <span class="editorial-label font-semibold" style="color: var(--fg)">
                {{ locale === 'en' ? 'Priority Blueprint' : 'Urutan Kapabilitas' }}
              </span>
              <span class="font-mono-tech text-[10px]" style="color: var(--fg-faint)">
                {{ locale === 'en' ? 'Live-synced' : 'Sinkron otomatis' }}
              </span>
            </div>

            <div class="mt-4 space-y-3">
              <div
                v-for="(p, pIdx) in priorities"
                :key="`ledger-${p.id}`"
                class="flex items-baseline gap-1 text-sm"
              >
                <span class="font-mono-tech text-[11px] font-bold shrink-0" :style="{ color: p.colorHex }">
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

          <!-- Core Technical Skills Multi-Color Tags -->
          <div class="card-surface rounded-xl p-5 sm:p-6">
            <div class="flex items-center gap-2 font-mono-tech text-[11px] font-semibold uppercase tracking-wider" style="color: var(--fg-muted)">
              <Layers class="h-3.5 w-3.5" style="color: #E11D48" />
              <span>Technical Skills</span>
            </div>
            <div class="mt-3.5 flex flex-wrap gap-2">
              <motion.span
                v-for="(skill, sIdx) in nadiaProfile.technicalSkills"
                :key="skill"
                :while-hover="{ scale: 1.05, y: -2 }"
                class="rounded-full px-3 py-1 font-mono-tech text-[11px] font-semibold transition-colors"
                :style="{
                  backgroundColor: `${skillTagPalette[sIdx % skillTagPalette.length]}14`,
                  border: `1px solid ${skillTagPalette[sIdx % skillTagPalette.length]}38`,
                  color: skillTagPalette[sIdx % skillTagPalette.length],
                }"
              >
                {{ skill }}
              </motion.span>
            </div>
          </div>

          <!-- Categorized Tools Explorer -->
          <div class="card-surface rounded-xl p-5 sm:p-6">
            <div class="font-editorial text-xl italic" style="color: var(--fg)">
              {{ copy.toolsTitle }}
            </div>

            <div
              class="mt-3 grid grid-cols-1 gap-1 rounded-lg p-1 sm:grid-cols-3"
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

            <div class="mt-4 min-h-[215px]">
              <AnimatePresence mode="wait">
                <motion.div
                  :key="currentToolGroup.id"
                  :initial="{ opacity: 0, y: 6 }"
                  :animate="{ opacity: 1, y: 0 }"
                  :exit="{ opacity: 0, y: -6 }"
                  :transition="{ duration: 0.18 }"
                  class="grid grid-cols-1 gap-2 sm:grid-cols-2"
                >
                  <motion.div
                    v-for="tool in currentToolGroup.items"
                    :key="tool.name"
                    :while-hover="{ y: -2 }"
                    class="rounded-lg p-2.5"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                  >
                    <div class="text-xs font-bold" style="color: var(--fg)">
                      {{ tool.name }}
                    </div>
                    <div class="mt-0.5 font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                      {{ tool.note }}
                    </div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
