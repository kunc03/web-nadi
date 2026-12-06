<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { ChevronDown } from 'lucide-vue-next'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { content, locale } = usePortfolioState()
const copy = computed(() => content.value.uiCopy[locale.value])
const faqList = computed(() => content.value.faqItems)

const faqDotColors = ['#2563EB', '#0891B2', '#E85A4F', '#059669']
const openFaqId = ref<string | null>(faqList.value[0]?.id ?? null)

const toggleFaq = (id: string) => {
  openFaqId.value = openFaqId.value === id ? null : id
}
</script>

<template>
  <section id="faq" class="relative hairline-t py-20 sm:py-24" style="background-color: var(--bg)">
    <div class="container-gallery">
      <div class="grid gap-10 lg:grid-cols-12">
        <!-- Left 4 cols: Section Title -->
        <div class="lg:col-span-5">
          <div class="flex items-center gap-3">
            <span class="h-px w-8" style="background-color: var(--border-strong)" />
            <span class="editorial-label font-semibold" style="color: #E85A4F">
              04 · {{ copy.faqEyebrow }}
            </span>
          </div>
          <h2 class="mt-3 font-didone text-3xl font-normal italic leading-[1.12] tracking-tight sm:text-4xl" style="color: var(--fg)">
            {{ copy.faqTitle }}
          </h2>
          <p class="mt-3 text-sm leading-relaxed sm:text-base" style="color: var(--fg-muted)">
            {{ copy.faqSubtitle }}
          </p>
        </div>

        <!-- Right 7 cols: Clean 1px Hairline FAQ Accordion -->
        <div class="lg:col-span-7">
          <div class="hairline-t">
            <div v-for="(item, fIdx) in faqList" :key="item.id" class="hairline-b">
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left transition-opacity hover:opacity-80"
                @click="toggleFaq(item.id)"
              >
                <span class="flex items-center gap-3 text-base font-medium leading-snug sm:text-lg" style="color: var(--fg)">
                  <span
                    class="h-2 w-2 shrink-0 rounded-full"
                    :style="{ backgroundColor: faqDotColors[fIdx % faqDotColors.length] }"
                  />
                  <span>{{ item.question[locale] }}</span>
                </span>
                <ChevronDown
                  class="h-4 w-4 shrink-0 transition-transform duration-300"
                  :class="openFaqId === item.id ? 'rotate-180' : ''"
                  :style="{ color: faqDotColors[fIdx % faqDotColors.length] }"
                />
              </button>

              <AnimatePresence>
                <motion.div
                  v-if="openFaqId === item.id"
                  :initial="{ height: 0, opacity: 0 }"
                  :animate="{ height: 'auto', opacity: 1 }"
                  :exit="{ height: 0, opacity: 0 }"
                  :transition="{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }"
                  class="overflow-hidden"
                >
                  <p class="pb-5 pl-5 text-sm leading-[1.7]" style="color: var(--fg-muted)">
                    {{ item.answer[locale] }}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
