<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { ChevronDown, Mail, Phone, Copy, Check, Send, RotateCcw, ExternalLink } from 'lucide-vue-next'
import { faqItems, nadiaProfile, uiCopy } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

// Motion Demo #6: Height-Animated FAQ Accordion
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
  <section id="contact" class="relative overflow-x-clip pt-20 pb-28 sm:pt-24 sm:pb-32">
    <div class="mx-auto max-w-6xl px-4 sm:px-8">
      <div class="grid gap-10 lg:grid-cols-12">
        <!-- Left: Motion Animated Accordion (Motion Demo #6) -->
        <div class="min-w-0 lg:col-span-6">
          <p class="font-mono-tech text-xs font-semibold uppercase tracking-[0.18em]" style="color: var(--iris-bright)">
            {{ copy.faqEyebrow }}
          </p>
          <h2 class="mt-2.5 font-display text-3xl font-bold tracking-tight" style="color: var(--fg)">
            {{ copy.faqTitle }}
          </h2>
          <p class="mt-2.5 text-sm leading-relaxed" style="color: var(--fg-muted)">
            {{ copy.faqSubtitle }}
          </p>

          <div class="mt-7 space-y-3">
            <div
              v-for="item in faqItems"
              :key="item.id"
              class="card-surface overflow-hidden rounded-2xl transition-colors"
              :style="openFaqId === item.id ? { borderColor: 'var(--border-strong)' } : undefined"
            >
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left sm:p-5"
                @click="toggleFaq(item.id)"
              >
                <span class="font-display text-sm font-bold sm:text-base" style="color: var(--fg)">
                  {{ item.question[locale] }}
                </span>
                <ChevronDown
                  class="h-4 w-4 shrink-0 transition-transform duration-300"
                  :class="openFaqId === item.id ? 'rotate-180' : ''"
                  style="color: var(--iris-bright)"
                />
              </button>

              <AnimatePresence>
                <motion.div
                  v-if="openFaqId === item.id"
                  :initial="{ height: 0, opacity: 0 }"
                  :animate="{ height: 'auto', opacity: 1 }"
                  :exit="{ height: 0, opacity: 0 }"
                  :transition="{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }"
                  class="overflow-hidden"
                >
                  <p class="px-4 pb-4 text-xs leading-relaxed sm:px-5 sm:pb-5 sm:text-sm" style="color: var(--fg-muted)">
                    {{ item.answer[locale] }}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <!-- Right: Direct Contact Hub + Brief Composer -->
        <div class="min-w-0 lg:col-span-6">
          <div class="card-surface rounded-3xl p-5 sm:p-8">
            <h2 class="font-display text-2xl font-bold tracking-tight sm:text-3xl" style="color: var(--fg)">
              {{ copy.contactTitle }}
            </h2>
            <p class="mt-2.5 text-sm leading-relaxed" style="color: var(--fg-muted)">
              {{ copy.contactSubtitle }}
            </p>

            <!-- Copyable Email & Phone -->
            <div class="mt-6 space-y-2.5">
              <div
                class="flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <div class="flex min-w-0 flex-1 items-center gap-2.5">
                  <Mail class="h-4 w-4 shrink-0" style="color: var(--iris-bright)" />
                  <a
                    :href="`mailto:${nadiaProfile.email}`"
                    class="min-w-0 truncate text-xs font-medium hover:underline sm:text-sm"
                    style="color: var(--fg)"
                  >
                    {{ nadiaProfile.email }}
                  </a>
                </div>
                <button
                  type="button"
                  class="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                  style="background-color: var(--bg-card); border: 1px solid var(--border-strong); color: var(--fg)"
                  @click="copyValue(nadiaProfile.email, 'email')"
                >
                  <Check v-if="emailCopied" class="h-3.5 w-3.5" style="color: var(--emerald)" />
                  <Copy v-else class="h-3.5 w-3.5" style="color: var(--fg-muted)" />
                  <span>{{ emailCopied ? copy.copied : copy.copyEmail }}</span>
                </button>
              </div>

              <div
                class="flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <div class="flex items-center gap-2.5">
                  <Phone class="h-4 w-4 shrink-0" style="color: var(--emerald)" />
                  <a
                    :href="nadiaProfile.phoneHref"
                    class="text-sm font-medium hover:underline"
                    style="color: var(--fg)"
                  >
                    {{ nadiaProfile.phoneDisplay }}
                  </a>
                </div>
                <button
                  type="button"
                  class="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
                  style="background-color: var(--bg-card); border: 1px solid var(--border-strong); color: var(--fg)"
                  @click="copyValue(nadiaProfile.phoneDisplay, 'phone')"
                >
                  <Check v-if="phoneCopied" class="h-3.5 w-3.5" style="color: var(--emerald)" />
                  <Copy v-else class="h-3.5 w-3.5" style="color: var(--fg-muted)" />
                  <span>{{ phoneCopied ? copy.copied : copy.copyPhone }}</span>
                </button>
              </div>
            </div>

            <!-- LinkedIn Badge -->
            <div class="mt-4">
              <a
                :href="nadiaProfile.linkedinUrl"
                target="_blank"
                rel="noopener"
                class="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-85"
                style="background-color: var(--iris-soft); border: 1px solid var(--border-strong); color: var(--iris-bright)"
              >
                <span>LinkedIn: {{ nadiaProfile.linkedinHandle }}</span>
                <ExternalLink class="h-3.5 w-3.5" />
              </a>
            </div>

            <!-- Email Brief Form -->
            <AnimatePresence mode="wait">
              <motion.form
                v-if="!sent"
                key="nadia-brief-form"
                :initial="{ opacity: 0, y: 8 }"
                :animate="{ opacity: 1, y: 0 }"
                :exit="{ opacity: 0, y: -8 }"
                class="mt-6 space-y-3.5"
                @submit.prevent="sendEmail"
              >
                <div class="grid gap-3 sm:grid-cols-2">
                  <input
                    v-model="formName"
                    type="text"
                    required
                    :placeholder="copy.formName"
                    class="w-full rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  />
                  <input
                    v-model="formCompany"
                    type="text"
                    :placeholder="copy.formCompany"
                    class="w-full rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  />
                </div>
                <textarea
                  v-model="formMessage"
                  rows="3"
                  required
                  :placeholder="copy.formMessage"
                  class="w-full resize-none rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
                  style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                />
                <motion.button
                  type="submit"
                  :while-hover="{ scale: 1.01 }"
                  :while-press="{ scale: 0.97 }"
                  class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-md"
                  style="background: linear-gradient(135deg, var(--iris), #4f46e5)"
                >
                  <Send class="h-4 w-4" />
                  <span>{{ copy.formSend }}</span>
                </motion.button>
              </motion.form>

              <motion.div
                v-else
                key="nadia-brief-sent"
                :initial="{ opacity: 0, scale: 0.96 }"
                :animate="{ opacity: 1, scale: 1 }"
                class="mt-6 rounded-2xl p-5"
                style="background-color: var(--iris-soft); border: 1px solid var(--border-strong)"
              >
                <h3 class="font-display text-lg font-bold" style="color: var(--fg)">
                  {{ copy.formSentTitle }}
                </h3>
                <p class="mt-1 text-xs leading-relaxed sm:text-sm" style="color: var(--fg-muted)">
                  {{ copy.formSentDesc }}
                </p>
                <button
                  type="button"
                  class="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"
                  style="background-color: var(--iris)"
                  @click="resetForm"
                >
                  <RotateCcw class="h-3.5 w-3.5" />
                  <span>{{ copy.formReset }}</span>
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <footer class="mt-14 flex flex-col items-center justify-between gap-2 border-t pt-6 text-center text-xs sm:flex-row sm:text-left" style="border-color: var(--border); color: var(--fg-muted)">
        <span>{{ copy.footerNote }}</span>
        <span class="flex flex-wrap items-center justify-center gap-x-2">
          <span>{{ nadiaProfile.email }}</span>
          <span>·</span>
          <span>{{ nadiaProfile.phoneDisplay }}</span>
        </span>
      </footer>
    </div>
  </section>
</template>
