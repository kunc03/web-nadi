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

const skillTagPalette = ['#2563EB', '#0891B2', '#059669', '#E85A4F', '#D97706', '#7C3AED', '#0D9488', '#4F46E5']

// Interactive Drag-to-Reorder Priorities
const priorities = ref<ReorderCompetency[]>([...initialPriorities])

// Playground Switch inside Left Card (Drag Priorities vs Tools Stack)
const playgroundTab = ref<'reorder' | 'tools'>('reorder')

// Tabbed Tools Matrix
const activeToolCat = ref(toolCategories[0]!.id)
const currentToolGroup = computed(
  () => toolCategories.find((c) => c.id === activeToolCat.value) ?? toolCategories[0]!,
)
</script>

<template>
  <section id="playground" class="relative hairline-t py-20 sm:py-28" style="background-color: var(--bg)">
    <div class="container-gallery">
      <!-- Top Architectural Rail -->
      <div class="flex flex-wrap items-center justify-between gap-3 hairline-b pb-5">
        <div class="flex items-center gap-3">
          <span class="h-px w-8" style="background-color: var(--border-strong)" />
          <span class="editorial-label font-semibold" style="color: #059669">
            {{ copy.skillsEyebrow }}
          </span>
        </div>
        <span class="font-mono-tech text-[11px]" style="color: var(--fg-muted)">
          {{ locale === 'en' ? 'Interactive Priority Matrix & Production Stack' : 'Matriks Prioritas Interaktif & Ekosistem Alat' }}
        </span>
      </div>

      <div class="mt-10 grid items-start gap-10 lg:grid-cols-12">
        <!-- Left (6 cols): Interactive Reorder & Tooling Matrix Card -->
        <div class="min-w-0 lg:col-span-6">
          <div class="card-surface rounded-2xl p-5 sm:p-6">
            <!-- Playground Mode Switch (Uniform h-8) -->
            <div class="mb-5 flex flex-wrap items-center justify-between gap-2">
              <div
                class="inline-flex h-8 items-center rounded-full p-0.5 font-mono-tech text-[10.5px] font-semibold"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <button
                  type="button"
                  class="inline-flex h-full cursor-pointer items-center rounded-full px-3 leading-none transition-colors"
                  :style="{
                    backgroundColor: playgroundTab === 'reorder' ? 'var(--fg)' : 'transparent',
                    color: playgroundTab === 'reorder' ? 'var(--bg)' : 'var(--fg-muted)',
                  }"
                  @click="playgroundTab = 'reorder'"
                >
                  {{ locale === 'en' ? 'Drag Priorities' : 'Urut Prioritas' }}
                </button>
                <button
                  type="button"
                  class="inline-flex h-full cursor-pointer items-center rounded-full px-3 leading-none transition-colors"
                  :style="{
                    backgroundColor: playgroundTab === 'tools' ? 'var(--fg)' : 'transparent',
                    color: playgroundTab === 'tools' ? 'var(--bg)' : 'var(--fg-muted)',
                  }"
                  @click="playgroundTab = 'tools'"
                >
                  {{ locale === 'en' ? 'Tools Stack' : 'Daftar Alat' }}
                </button>
              </div>
              <span class="font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">
                {{ playgroundTab === 'reorder' ? copy.reorderHint : copy.toolsTitle }}
              </span>
            </div>

            <!-- Interactive Reorder Group -->
            <div v-if="playgroundTab === 'reorder'">
              <ReorderGroup
                v-model:values="priorities"
                axis="y"
                as="ul"
                class="space-y-2.5"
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
                class="grid grid-cols-3 gap-1 rounded-full p-1"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <button
                  v-for="cat in toolCategories"
                  :key="cat.id"
                  type="button"
                  class="relative inline-flex h-8 min-w-0 cursor-pointer items-center justify-center rounded-full px-2 font-mono-tech text-[10.5px] font-semibold leading-none whitespace-nowrap transition-colors"
                  :style="{ color: activeToolCat === cat.id ? 'var(--bg)' : 'var(--fg-muted)' }"
                  @click="activeToolCat = cat.id"
                >
                  <motion.span
                    v-if="activeToolCat === cat.id"
                    layout-id="nadia-tool-tab"
                    :transition="{ type: 'spring', stiffness: 420, damping: 32 }"
                    class="absolute inset-0 z-0 rounded-full"
                    style="background-color: var(--fg)"
                  />
                  <span class="relative z-10 block text-center">{{ cat.label[locale] }}</span>
                </button>
              </div>

              <div class="mt-5 min-h-[260px]">
                <AnimatePresence mode="wait">
                  <motion.div
                    :key="currentToolGroup.id"
                    :initial="{ opacity: 0, y: 6 }"
                    :animate="{ opacity: 1, y: 0 }"
                    :exit="{ opacity: 0, y: -6 }"
                    :transition="{ duration: 0.18 }"
                    class="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                  >
                    <div
                      v-for="tool in currentToolGroup.items"
                      :key="tool.name"
                      class="rounded-xl p-3"
                      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                    >
                      <div class="text-xs font-semibold" style="color: var(--fg)">{{ tool.name }}</div>
                      <div class="mt-0.5 font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">{{ tool.note }}</div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        <!-- Right (6 cols): Live-Synced Priority Blueprint & Core Competency Pills -->
        <div class="min-w-0 space-y-6 lg:col-span-6">
          <div>
            <h2 class="font-didone text-3xl font-normal italic leading-[1.1] tracking-tight sm:text-4xl" style="color: var(--fg)">
              {{ copy.skillsTitle }}
            </h2>
            <p class="mt-3 text-sm leading-relaxed sm:text-base" style="color: var(--fg-muted)">
              {{ copy.skillsSubtitle }}
            </p>
          </div>

          <!-- Dotted-Leader Competency Blueprint -->
          <div class="card-surface rounded-2xl p-5 sm:p-6">
            <div class="flex items-center justify-between hairline-b pb-3">
              <span class="editorial-label font-semibold" style="color: var(--fg)">
                {{ locale === 'en' ? 'Priority Blueprint' : 'Urutan Kapabilitas' }}
              </span>
              <span class="font-mono-tech text-[10.5px] font-semibold" style="color: var(--emerald)">
                ● {{ locale === 'en' ? 'Live-synced' : 'Sinkron langsung' }}
              </span>
            </div>

            <div class="mt-4 space-y-3">
              <div
                v-for="(p, pIdx) in priorities"
                :key="`ledger-${p.id}`"
                class="flex items-baseline gap-1.5 text-sm"
              >
                <span class="shrink-0 font-mono-tech text-[11px] font-bold" :style="{ color: p.colorHex }">
                  0{{ pIdx + 1 }}
                </span>
                <span class="font-editorial truncate text-base font-medium sm:text-lg" style="color: var(--fg)">
                  {{ p.title[locale] }}
                </span>
                <span class="dotted-leader hidden sm:block" aria-hidden="true" />
                <span
                  class="ml-auto shrink-0 rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold"
                  :style="{ backgroundColor: `${p.colorHex}14`, color: p.colorHex }"
                >
                  {{ p.tools.slice(0, 2).join(' · ') }}
                </span>
              </div>
            </div>
          </div>

          <!-- 8 Core Technical Skill Pills -->
          <div>
            <div class="mb-3 flex items-center gap-2 font-mono-tech text-[11px] font-semibold uppercase tracking-wider" style="color: var(--fg-muted)">
              <Layers class="h-3.5 w-3.5" style="color: #E85A4F" />
              <span>Core Competencies</span>
            </div>
            <div class="flex flex-wrap gap-2">
              <span
                v-for="(skill, sIdx) in nadiaProfile.technicalSkills"
                :key="skill"
                class="rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold"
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

      <!-- Integrated Live PUGO Delivery Workflow Simulation right inside #playground -->
      <WorkflowKanbanDemo class="mt-20 hairline-t pt-16" />
    </div>
  </section>
</template>
