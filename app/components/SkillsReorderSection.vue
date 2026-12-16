<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowRight } from 'lucide-vue-next'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { content, locale } = usePortfolioState()
const copy = computed(() => content.value.uiCopy[locale.value])
const priorities = computed(() => content.value.priorities)
const toolGroups = computed(() => content.value.toolCategories)

const selectedIdx = ref(0)

const activeCapability = computed(
  () => priorities.value[selectedIdx.value] ?? priorities.value[0],
)

const isToolHighlighted = (toolName: string): boolean => {
  const active = activeCapability.value
  if (!active) return false
  const needle = toolName.toLowerCase().trim()
  const haystack = active.tools.join(' ').toLowerCase()
  if (haystack.includes(needle)) return true
  const firstToken = needle.split(/[\s/]+/)[0]
  return Boolean(firstToken && firstToken.length > 2 && haystack.includes(firstToken))
}
</script>

<template>
  <section id="playground" class="relative hairline-t py-16 sm:py-20">
    <div class="container-gallery">
      <!-- Consistent Section Header -->
      <div class="flex flex-col justify-between gap-3 hairline-b pb-5 sm:flex-row sm:items-end">
        <div>
          <div class="flex items-center gap-3">
            <span class="h-px w-8" style="background-color: var(--border-strong)" />
            <span class="editorial-label font-semibold" style="color: #059669">
              03 · {{ locale === 'en' ? 'CAPABILITIES & TOOLS' : 'KAPABILITAS & ALAT' }}
            </span>
          </div>
          <h2 class="mt-2.5 text-2xl font-normal tracking-tight sm:text-3xl lg:text-4xl" style="color: var(--fg)">
            <span class="font-didone font-medium italic">{{ copy.skillsTitle }}</span>
          </h2>
        </div>

        <span class="font-mono-tech text-[10.5px] uppercase tracking-wider" style="color: var(--fg-faint)">
          {{ locale === 'en' ? 'Select a discipline to inspect' : 'Pilih bidang untuk detail' }}
        </span>
      </div>

      <!-- Modern Interactive Split: Selectable Discipline Ledger (Left) | Dynamic Focus + Tools Matrix (Right) -->
      <div class="mt-8 grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <!-- Left (6 cols): Clean Interactive Capability Selector (Zero repetitive pill clutter) -->
        <div class="min-w-0 lg:col-span-6">
          <div class="hairline-t">
            <button
              v-for="(item, idx) in priorities"
              :key="item.id"
              type="button"
              class="group relative flex w-full cursor-pointer items-center justify-between gap-4 hairline-b py-4 pl-4 pr-2 text-left transition-all duration-200"
              :style="{
                backgroundColor: selectedIdx === idx ? `${item.colorHex}0d` : 'transparent',
              }"
              @click="selectedIdx = idx"
              @mouseenter="selectedIdx = idx"
            >
              <!-- Active Left Accent Indicator -->
              <span
                class="absolute inset-y-0 left-0 w-[2.5px] transition-transform duration-200"
                :style="{
                  backgroundColor: item.colorHex,
                  transform: selectedIdx === idx ? 'scaleY(1)' : 'scaleY(0)',
                }"
              />

              <div class="flex min-w-0 items-baseline gap-3.5">
                <span
                  class="shrink-0 font-mono-tech text-[11px] font-bold uppercase tracking-wider transition-colors"
                  :style="{ color: selectedIdx === idx ? item.colorHex : 'var(--fg-faint)' }"
                >
                  0{{ idx + 1 }} · {{ item.rankTag }}
                </span>
                <span
                  class="text-base font-medium leading-snug transition-colors sm:text-lg"
                  :style="{ color: selectedIdx === idx ? 'var(--fg)' : 'var(--fg-muted)' }"
                >
                  {{ item.title[locale] }}
                </span>
              </div>

              <ArrowRight
                class="h-4 w-4 shrink-0 transition-all duration-200"
                :class="selectedIdx === idx ? 'translate-x-0 opacity-100' : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-60'"
                :style="{ color: item.colorHex }"
              />
            </button>
          </div>
        </div>

        <!-- Right (6 cols): Cardless Active Capability Inspector + Cross-Highlighted Daily Tools -->
        <div class="min-w-0 space-y-7 lg:col-span-6">
          <!-- Dynamic Active Capability Focus (Sharp 2px top bar, no gray card box) -->
          <div
            v-if="activeCapability"
            class="pt-4 transition-colors duration-200"
            :style="{ borderTop: `2px solid ${activeCapability.colorHex}` }"
          >
            <Transition
              mode="out-in"
              enter-active-class="transition duration-150 ease-out"
              enter-from-class="opacity-0 translate-y-1"
              enter-to-class="opacity-100 translate-y-0"
              leave-active-class="transition duration-100 ease-in"
              leave-from-class="opacity-100 translate-y-0"
              leave-to-class="opacity-0 -translate-y-1"
            >
              <div :key="`${activeCapability.id}-${locale}`">
                <div class="flex items-center justify-between gap-2">
                  <span
                    class="font-mono-tech text-[10.5px] font-bold uppercase tracking-widest"
                    :style="{ color: activeCapability.colorHex }"
                  >
                    0{{ selectedIdx + 1 }} · {{ activeCapability.rankTag }} {{ locale === 'en' ? 'Focus' : 'Fokus' }}
                  </span>
                  <span class="font-mono-tech text-[10px]" style="color: var(--fg-faint)">
                    {{ String(selectedIdx + 1).padStart(2, '0') }} / {{ String(priorities.length).padStart(2, '0') }}
                  </span>
                </div>

                <h3 class="mt-2 font-didone text-xl font-medium italic leading-snug sm:text-2xl" style="color: var(--fg)">
                  {{ activeCapability.title[locale] }}
                </h3>

                <p class="mt-2 line-clamp-2 text-sm leading-relaxed" style="color: var(--fg-muted)">
                  {{ activeCapability.detail[locale] }}
                </p>

                <div class="mt-3.5 flex flex-wrap gap-1.5">
                  <span
                    v-for="tool in activeCapability.tools.slice(0, 5)"
                    :key="tool"
                    class="rounded-full px-2.5 py-0.5 font-mono-tech text-[10.5px] font-medium"
                    :style="{
                      backgroundColor: `${activeCapability.colorHex}14`,
                      color: activeCapability.colorHex,
                      border: `1px solid ${activeCapability.colorHex}30`,
                    }"
                  >
                    {{ tool }}
                  </span>
                </div>
              </div>
            </Transition>
          </div>

          <!-- Architectural Hairline Daily Tools Matrix (No gray box, auto-highlights tools of active discipline) -->
          <div class="hairline-t">
            <div class="py-2.5 font-mono-tech text-[10px] font-semibold uppercase tracking-widest" style="color: var(--fg-faint)">
              {{ copy.toolsTitle }}
            </div>

            <div
              v-for="cat in toolGroups"
              :key="cat.id"
              class="flex flex-col gap-2 hairline-t py-3 sm:flex-row sm:items-baseline sm:gap-5"
            >
              <div class="w-28 shrink-0 font-mono-tech text-[10.5px] font-semibold uppercase tracking-wider" style="color: var(--fg-muted)">
                {{ cat.label[locale] }}
              </div>
              <div class="flex flex-wrap gap-1.5">
                <span
                  v-for="tool in cat.items"
                  :key="tool.name"
                  :title="tool.note"
                  class="rounded-md px-2 py-0.5 font-mono-tech text-[10.5px] transition-all duration-200"
                  :style="
                    activeCapability && isToolHighlighted(tool.name)
                      ? {
                          backgroundColor: `${activeCapability.colorHex}16`,
                          border: `1px solid ${activeCapability.colorHex}45`,
                          color: activeCapability.colorHex,
                          fontWeight: 600,
                        }
                      : {
                          backgroundColor: 'transparent',
                          border: '1px solid var(--border)',
                          color: 'var(--fg-muted)',
                        }
                  "
                >
                  {{ tool.name }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
