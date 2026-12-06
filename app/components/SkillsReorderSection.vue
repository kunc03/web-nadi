<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence, ReorderGroup } from 'motion-v'
import { ArrowLeft, ArrowRight, Layers } from 'lucide-vue-next'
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

// Motion Demo #3: Interactive Index + Drag-to-Reorder Priorities (inspired by nadia-p Ten Words)
const priorities = ref<ReorderCompetency[]>([...initialPriorities])
const selectedId = ref<string>(initialPriorities[0]!.id)

const selectedIndex = computed(() => {
  const idx = priorities.value.findIndex((p) => p.id === selectedId.value)
  return idx >= 0 ? idx : 0
})

const activePillar = computed(
  () => priorities.value[selectedIndex.value] ?? priorities.value[0]!,
)

const stepPillar = (delta: number) => {
  const len = priorities.value.length
  const nextIdx = (selectedIndex.value + delta + len) % len
  selectedId.value = priorities.value[nextIdx]!.id
}

// Tabbed Tools Matrix
const activeToolCat = ref(toolCategories[0]!.id)
const currentToolGroup = computed(
  () => toolCategories.find((c) => c.id === activeToolCat.value) ?? toolCategories[0]!,
)
</script>

<template>
  <section id="skills" class="relative pt-12 pb-16 sm:pt-16 sm:pb-24">
    <div class="mx-auto max-w-6xl px-4 sm:px-8">
      <!-- Section Masthead -->
      <motion.div
        :initial="{ opacity: 0, y: 16 }"
        :while-in-view="{ opacity: 1, y: 0 }"
        :in-view-options="{ once: true, amount: 0.2 }"
        class="border-t pt-10"
        style="border-color: var(--border)"
      >
        <div class="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <h2 class="font-editorial text-3xl italic tracking-tight sm:text-4xl" style="color: var(--fg)">
            {{ copy.skillsTitle }}
          </h2>
          <span class="editorial-label" style="color: var(--acc)">
            {{ copy.skillsEyebrow }}
          </span>
        </div>
        <p class="font-editorial mt-3 max-w-2xl text-base leading-relaxed sm:text-lg" style="color: var(--fg-muted)">
          {{ copy.skillsSubtitle }}
        </p>
      </motion.div>

      <div class="mt-10 grid items-start gap-10 lg:grid-cols-12">
        <!-- Left (7 cols): Interactive Editorial Index + Drag ReorderGroup -->
        <div class="min-w-0 lg:col-span-7">
          <div class="mb-2 flex items-center justify-between gap-2 pb-2 border-b" style="border-color: var(--border)">
            <span class="editorial-label text-[11px]" style="color: var(--fg-muted)">
              {{ copy.reorderLabel }}
            </span>
            <span class="editorial-label text-[11px]" style="color: var(--acc)">
              {{ copy.reorderHint }}
            </span>
          </div>

          <ReorderGroup
            v-model:values="priorities"
            axis="y"
            as="ul"
            class="divide-y-0"
          >
            <ReorderPriorityCard
              v-for="(item, idx) in priorities"
              :key="item.id"
              :item="item"
              :index="idx"
              :locale="locale"
              :selected="activePillar.id === item.id"
              @select="(id) => (selectedId = id)"
            />
          </ReorderGroup>

          <!-- Technical Skills Quiet Architectural Tag Strip -->
          <div class="mt-8">
            <div class="editorial-label mb-3 flex items-center gap-2 text-[11px]" style="color: var(--fg-muted)">
              <Layers class="h-3.5 w-3.5" style="color: var(--acc)" />
              <span>Technical Skills</span>
            </div>
            <div class="flex flex-wrap gap-2">
              <motion.span
                v-for="skill in nadiaProfile.technicalSkills"
                :key="skill"
                :while-hover="{ y: -2 }"
                class="editorial-label px-3 py-1 text-[11px]"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
              >
                {{ skill }}
              </motion.span>
            </div>
          </div>
        </div>

        <!-- Right (5 cols): Active Pillar Inspector (Counter + Circular Arrow Steppers + Tools Tabs) -->
        <div class="min-w-0 space-y-6 lg:col-span-5">
          <!-- Principle Detail Reader Card -->
          <div class="p-5 sm:p-6" style="background-color: var(--bg-card); border: 1px solid var(--border-strong)">
            <div class="flex items-center justify-between border-b pb-3" style="border-color: var(--border)">
              <span class="font-editorial text-xs font-semibold tracking-[0.14em]" style="color: var(--acc)">
                0{{ selectedIndex + 1 }} / 0{{ priorities.length }}
              </span>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous priority"
                  class="hairline-circle cursor-pointer"
                  @click="stepPillar(-1)"
                >
                  <ArrowLeft class="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next priority"
                  class="hairline-circle cursor-pointer"
                  @click="stepPillar(1)"
                >
                  <ArrowRight class="h-4 w-4" />
                </button>
              </div>
            </div>

            <div class="mt-5 min-h-[140px]">
              <AnimatePresence mode="wait">
                <motion.div
                  :key="`${activePillar.id}-${locale}`"
                  :initial="{ opacity: 0, y: 6 }"
                  :animate="{ opacity: 1, y: 0 }"
                  :exit="{ opacity: 0, y: -6 }"
                  :transition="{ duration: 0.2 }"
                >
                  <h3 class="font-editorial text-2xl italic leading-snug" style="color: var(--fg)">
                    {{ activePillar.title[locale] }}
                  </h3>
                  <p class="font-editorial mt-3 text-base leading-relaxed sm:text-[17px]" style="color: var(--fg-muted)">
                    {{ activePillar.detail[locale] }}
                  </p>
                  <div class="mt-4 flex flex-wrap gap-1.5">
                    <span
                      v-for="t in activePillar.tools"
                      :key="t"
                      class="font-mono-tech px-2 py-0.5 text-[10px]"
                      style="background-color: var(--acc-soft); border: 1px solid var(--border); color: var(--acc)"
                    >
                      {{ t }}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <!-- Compact Hairline Tools Matrix -->
          <div class="p-5 sm:p-6" style="background-color: var(--bg-card); border: 1px solid var(--border)">
            <div class="font-editorial text-lg italic" style="color: var(--fg)">
              {{ copy.toolsTitle }}
            </div>

            <div
              class="mt-3 grid grid-cols-1 gap-1 p-1 sm:grid-cols-3"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            >
              <button
                v-for="cat in toolCategories"
                :key="cat.id"
                type="button"
                class="relative min-w-0 cursor-pointer px-2 py-2 font-mono-tech text-[10.5px] font-semibold whitespace-nowrap transition-colors"
                :style="{ color: activeToolCat === cat.id ? 'var(--acc-contrast)' : 'var(--fg-muted)' }"
                @click="activeToolCat = cat.id"
              >
                <motion.span
                  v-if="activeToolCat === cat.id"
                  layout-id="nadia-tool-tab"
                  :transition="{ type: 'spring', stiffness: 420, damping: 32 }"
                  class="absolute inset-0 z-0"
                  style="background-color: var(--acc)"
                />
                <span class="relative z-10 block text-center">{{ cat.label[locale] }}</span>
              </button>
            </div>

            <div class="mt-4 min-h-[210px]">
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
                    class="p-2.5"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                  >
                    <div class="text-xs font-semibold" style="color: var(--fg)">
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

      <!-- Editorial Career Route Line (mirrors Chicago -> Jakarta -> Oxford above the Espresso/Ivory seam) -->
      <div class="mt-16 border-t pt-12 pb-6 sm:mt-20" style="border-color: var(--border)">
        <div class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span class="editorial-label" style="color: var(--acc)">
            {{ locale === 'en' ? 'Trajectory' : 'Jejak Langkah' }}
          </span>
          <span class="font-editorial text-sm italic" style="color: var(--fg-muted)">
            {{ locale === 'en' ? 'The short version.' : 'Ringkasan perjalanan.' }}
          </span>
        </div>

        <p
          class="font-editorial mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[1.75rem] leading-[1.08] sm:text-5xl lg:text-[3.5rem]"
          style="color: var(--fg)"
        >
          <span>Semarang</span>
          <span class="text-[0.65em]" style="color: #a77858" aria-hidden="true">&#8594;</span>
          <span>BINUS CS</span>
          <span class="text-[0.65em]" style="color: #a77858" aria-hidden="true">&#8594;</span>
          <em class="italic" style="color: var(--acc)">Enterprise Systems</em>
        </p>
      </div>
    </div>
  </section>
</template>
