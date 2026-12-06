<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { ChevronDown, Mail, Phone, Copy, Check, Send, RotateCcw, ExternalLink } from 'lucide-vue-next'
import { faqItems, nadiaProfile, uiCopy } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const faqDotColors = ['#2563EB', '#0891B2', '#E11D48', '#059669']

// Height-Animated Dotted FAQ Accordion
const openFaqId = ref<string | null>(faqItems[0]?.id ?? null)

const toggleFaq = (id: string) => {
  openFaqId.value = openFaqId.value === id ? null : id
}

// Contact Hub
const emailCopied = ref(false)
const phoneCopied = ref(false)
const formName = ref('')
const formCompany = ref('')
const formMessage = ref('')
const sent = ref(false)

const copyValue = async (val: string, kind: 'email' | 'phone') => {
  try {
    await navigator.clipboard.writeText(val)
    if (kind === 'email') {
      emailCopied.value = true
      setTimeout(() => {
        emailCopied.value = false
      }, 2200)
    } else {
      phoneCopied.value = true
      setTimeout(() => {
        phoneCopied.value = false
      }, 2200)
    }
  } catch {
    // Ignore clipboard fallback
  }
}

const sendEmail = () => {
  const subject = encodeURIComponent(
    `Portfolio Inquiry from ${formName.value.trim() || 'Partner'} (${formCompany.value.trim() || 'Team'})`,
  )
  const body = encodeURIComponent(
    `Hi Nadia,\n\nName: ${formName.value.trim() || '-'}\nCompany/Team: ${formCompany.value.trim() || '-'}\n\nMessage:\n${formMessage.value.trim()}`,
  )
  window.location.href = `mailto:${nadiaProfile.email}?subject=${subject}&body=${body}`
  sent.value = true
}

const resetForm = () => {
  formName.value = ''
  formCompany.value = ''
  formMessage.value = ''
  sent.value = false
}
</script>

<template>
  <section id="contact" class="relative border-t py-14 lg:border-t-0 lg:pt-20 lg:pb-10" style="border-color: var(--border)">
    <div class="mx-auto w-full max-w-[1340px] px-4 sm:px-7">
      <!-- Dual Opposing Typography Marquee (thelonelypixel Chapter 5 finale motif) -->
      <div
        class="overflow-hidden border-y py-2.5"
        style="border-color: var(--border); -webkit-mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent); mask-image: linear-gradient(90deg, transparent, black 8%, black 92%, transparent)"
      >
        <div class="flex w-max items-center gap-8 animate-marquee-left-fast">
          <span v-for="i in 4" :key="`top-mq-${i}`" class="font-mono-tech text-lg font-bold tracking-tight uppercase sm:text-2xl" style="color: var(--fg)">
            {{
              locale === 'en'
                ? "IF YOU'VE SCROLLED THIS FAR · PRODUCT & SYSTEM LEADERSHIP · "
                : 'SUDAH SCROLL SEJAUH INI · PROJECT & SYSTEM ANALYST · '
            }}
          </span>
        </div>
        <div class="dot-rule-h my-2" />
        <div class="flex w-max items-center gap-8 animate-marquee-right">
          <span v-for="i in 4" :key="`bot-mq-${i}`" class="font-didone text-xl italic sm:text-3xl" style="color: #2563EB">
            {{
              locale === 'en'
                ? 'We should probably build together · Turning workflows into clarity · '
                : 'Mari berkolaborasi bersama · Mengubah alur kerja menjadi sistem rapi · '
            }}
          </span>
        </div>
      </div>

      <!-- Vertical --vdots Pixel-Dot Center Split (thelonelypixel Chapter 4 pattern) -->
      <div class="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_1px_1fr] lg:gap-8">
        <!-- Left: Wavy Contact Strip + Compact Inquiry Form -->
        <div class="min-w-0 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="editorial-label font-semibold" style="color: #E11D48">
              05 · {{ locale === 'en' ? 'CONNECT & BRIEF' : 'KONTAK & RINGKASAN' }}
            </span>
            <a
              :href="nadiaProfile.linkedinUrl"
              target="_blank"
              rel="noopener"
              class="wavy-link font-mono-tech text-[11px] font-semibold"
              style="color: #0891B2"
            >
              <span>LinkedIn: {{ nadiaProfile.linkedinHandle }}</span>
              <ExternalLink class="h-3 w-3" />
            </a>
          </div>

          <!-- Uniform 32px Copyable Contacts (stacked full-width rows so email never truncates) -->
          <div class="space-y-2.5">
            <div
              class="flex items-center justify-between gap-3 rounded-lg px-3.5 py-2"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            >
              <div class="flex min-w-0 items-center gap-2.5">
                <Mail class="h-3.5 w-3.5 shrink-0" style="color: #2563EB" />
                <a :href="`mailto:${nadiaProfile.email}`" class="wavy-link text-xs font-medium sm:text-sm" style="color: var(--fg)">
                  {{ nadiaProfile.email }}
                </a>
              </div>
              <button
                type="button"
                class="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded px-3 font-mono-tech text-[10.5px] font-semibold leading-none"
                style="background-color: var(--bg-card); border: 1px solid var(--border-strong); color: var(--fg)"
                @click="copyValue(nadiaProfile.email, 'email')"
              >
                <Check v-if="emailCopied" class="h-3 w-3" style="color: var(--emerald)" />
                <Copy v-else class="h-3 w-3" style="color: var(--fg-muted)" />
                <span>{{ emailCopied ? copy.copied : copy.copyEmail }}</span>
              </button>
            </div>

            <div
              class="flex items-center justify-between gap-3 rounded-lg px-3.5 py-2"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            >
              <div class="flex min-w-0 items-center gap-2.5">
                <Phone class="h-3.5 w-3.5 shrink-0" style="color: #059669" />
                <a :href="nadiaProfile.phoneHref" class="wavy-link text-xs font-medium sm:text-sm" style="color: var(--fg)">
                  {{ nadiaProfile.phoneDisplay }}
                </a>
              </div>
              <button
                type="button"
                class="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded px-3 font-mono-tech text-[10.5px] font-semibold leading-none"
                style="background-color: var(--bg-card); border: 1px solid var(--border-strong); color: var(--fg)"
                @click="copyValue(nadiaProfile.phoneDisplay, 'phone')"
              >
                <Check v-if="phoneCopied" class="h-3 w-3" style="color: var(--emerald)" />
                <Copy v-else class="h-3 w-3" style="color: var(--fg-muted)" />
                <span>{{ phoneCopied ? copy.copied : copy.copyPhone }}</span>
              </button>
            </div>
          </div>

          <!-- Compact HRD Brief Form -->
          <div class="card-surface rounded-xl p-4 sm:p-5">
            <AnimatePresence mode="wait">
              <motion.form
                v-if="!sent"
                key="nadia-brief-form"
                :initial="{ opacity: 0, y: 4 }"
                :animate="{ opacity: 1, y: 0 }"
                :exit="{ opacity: 0, y: -4 }"
                class="space-y-3"
                @submit.prevent="sendEmail"
              >
                <div class="grid gap-2.5 sm:grid-cols-2">
                  <input
                    v-model="formName"
                    type="text"
                    required
                    :placeholder="copy.formName"
                    class="w-full rounded-lg px-3 py-2 text-xs sm:text-sm focus:outline-none"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  />
                  <input
                    v-model="formCompany"
                    type="text"
                    :placeholder="copy.formCompany"
                    class="w-full rounded-lg px-3 py-2 text-xs sm:text-sm focus:outline-none"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  />
                </div>
                <textarea
                  v-model="formMessage"
                  rows="2"
                  required
                  :placeholder="copy.formMessage"
                  class="w-full resize-none rounded-lg px-3 py-2 text-xs sm:text-sm focus:outline-none"
                  style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                />
                <button
                  type="submit"
                  class="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-5 font-mono-tech text-xs font-semibold uppercase tracking-wider text-white transition-opacity hover:opacity-95"
                  style="background: linear-gradient(135deg, #2563EB, #0891B2)"
                >
                  <Send class="h-3.5 w-3.5" />
                  <span>{{ copy.formSend }}</span>
                </button>
              </motion.form>

              <motion.div
                v-else
                key="nadia-brief-sent"
                :initial="{ opacity: 0, scale: 0.96 }"
                :animate="{ opacity: 1, scale: 1 }"
                class="rounded-xl p-4"
                style="background-color: rgba(5, 150, 105, 0.1); border: 1px solid rgba(5, 150, 105, 0.35)"
              >
                <h3 class="font-editorial text-lg italic" style="color: var(--fg)">{{ copy.formSentTitle }}</h3>
                <p class="mt-1 text-xs" style="color: var(--fg-muted)">{{ copy.formSentDesc }}</p>
                <button
                  type="button"
                  class="mt-3 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded px-3 font-mono-tech text-[11px] font-semibold text-white"
                  style="background-color: #059669"
                  @click="resetForm"
                >
                  <RotateCcw class="h-3.5 w-3.5" />
                  <span>{{ copy.formReset }}</span>
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <!-- Vertical Pixel-Dot Divider (--vdots center rule on Desktop) -->
        <div class="dot-rule-v hidden h-full min-h-[280px] lg:block" aria-hidden="true" />

        <!-- Right: Dotted-Rule FAQ Accordion -->
        <div class="min-w-0">
          <div class="mb-3 flex items-center justify-between">
            <h2 class="font-didone text-2xl font-normal tracking-tight" style="color: var(--fg)">
              <span class="italic">{{ copy.faqTitle }}</span>
            </h2>
          </div>

          <div class="dot-rule-h" />
          <div v-for="(item, fIdx) in faqItems" :key="item.id">
            <button
              type="button"
              class="flex w-full cursor-pointer items-center justify-between gap-3 py-3 text-left"
              @click="toggleFaq(item.id)"
            >
              <span class="flex items-center gap-2.5 font-editorial text-base font-medium leading-snug sm:text-lg" style="color: var(--fg)">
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
                <p class="pb-3 text-xs leading-relaxed sm:text-sm" style="color: var(--fg-muted)">
                  {{ item.answer[locale] }}
                </p>
              </motion.div>
            </AnimatePresence>
            <div class="dot-rule-h" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
