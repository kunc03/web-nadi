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

// Motion Demo #3: Live Drag-to-Reorder Priorities
const priorities = ref<ReorderCompetency[]>([...initialPriorities])

// Tabbed Tools Matrix
const activeToolCat = ref(toolCategories[0]!.id)
const currentToolGroup = computed(
  () => toolCategories.find((c) => c.id === activeToolCat.value) ?? toolCategories[0]!,
)
</script>

<template>
  <section id="skills" class="relative overflow-x-clip py-20 sm:py-24">
    <div class="mx-auto max-w-6xl px-4 sm:px-8">
      <motion.div
        :initial="{ opacity: 0, y: 18 }"
        :while-in-view="{ opacity: 1, y: 0 }"
        :in-view-options="{ once: true, amount: 0.25 }"
        class="max-w-2xl"
      >
        <p class="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em]" style="color: var(--iris-bright)">
          {{ copy.skillsEyebrow }}
        </p>
        <h2 class="mt-2.5 font-display text-3xl font-bold tracking-tight sm:text-4xl" style="color: var(--fg)">
          {{ copy.skillsTitle }}
        </h2>
        <p class="mt-3 text-sm leading-relaxed sm:text-base" style="color: var(--fg-muted)">
          {{ copy.skillsSubtitle }}
        </p>
      </motion.div>

      <div class="mt-10 grid gap-8 lg:grid-cols-12">
        <!-- Left: Motion ReorderGroup Drag-to-Prioritize Stack -->
        <div class="min-w-0 lg:col-span-7">
          <div class="mb-3 flex items-center justify-between">
            <span class="font-mono-tech text-[11px] font-semibold uppercase tracking-wider" style="color: var(--fg-muted)">
              {{ copy.reorderLabel }}
            </span>
            <span class="font-mono-tech text-[10px]" style="color: var(--iris-bright)">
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

        <!-- Right: Technical Skills Chips + Tabbed Tools Ecosystem -->
        <div class="min-w-0 space-y-6 lg:col-span-5">
          <!-- 8 Core Technical Skill Pills from Canva Portfolio -->
          <div class="card-surface rounded-2xl p-5 sm:p-6">
            <div class="flex items-center gap-2 font-mono-tech text-[11px] font-semibold uppercase tracking-wider" style="color: var(--fg-muted)">
              <Layers class="h-3.5 w-3.5" style="color: var(--iris)" />
              <span>Technical Skills</span>
            </div>
            <div class="mt-4 flex flex-wrap gap-2">
              <motion.span
                v-for="skill in nadiaProfile.technicalSkills"
                :key="skill"
                :while-hover="{ scale: 1.05, y: -2 }"
                class="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors"
                style="background-color: var(--iris-soft); border: 1px solid var(--border-strong); color: var(--fg)"
              >
                {{ skill }}
              </motion.span>
            </div>
          </div>

          <!-- Categorized Tools Explorer -->
          <div class="card-surface rounded-2xl p-5 sm:p-6">
            <div class="font-display text-base font-bold" style="color: var(--fg)">
              {{ copy.toolsTitle }}
            </div>

            <div
              class="mt-4 grid grid-cols-1 gap-1 rounded-xl p-1 sm:grid-cols-3"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            >
              <button
                v-for="cat in toolCategories"
                :key="cat.id"
                type="button"
                class="relative min-w-0 cursor-pointer rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-colors"
                :style="{ color: activeToolCat === cat.id ? '#ffffff' : 'var(--fg-muted)' }"
                @click="activeToolCat = cat.id"
              >
                <motion.span
                  v-if="activeToolCat === cat.id"
                  layout-id="nadia-tool-tab"
                  :transition="{ type: 'spring', stiffness: 420, damping: 32 }"
                  class="absolute inset-0 z-0 rounded-lg"
                  style="background-color: var(--iris)"
                />
                <span class="relative z-10 block truncate">{{ cat.label[locale] }}</span>
              </button>
            </div>

            <div class="mt-4 min-h-[245px]">
              <AnimatePresence mode="wait">
                <motion.div
                  :key="currentToolGroup.id"
                  :initial="{ opacity: 0, y: 8 }"
                  :animate="{ opacity: 1, y: 0 }"
                  :exit="{ opacity: 0, y: -8 }"
                  :transition="{ duration: 0.2 }"
                  class="grid grid-cols-1 gap-2 sm:grid-cols-2"
                >
                  <motion.div
                    v-for="tool in currentToolGroup.items"
                    :key="tool.name"
                    :while-hover="{ y: -2 }"
                    class="rounded-xl p-3"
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
