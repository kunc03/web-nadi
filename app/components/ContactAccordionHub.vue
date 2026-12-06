<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { ChevronDown, Mail, Phone, Copy, Check, Send, RotateCcw, ExternalLink } from 'lucide-vue-next'
import { faqItems, nadiaProfile, uiCopy } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

// Motion Demo #6: Height-Animated Hairline Accordion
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
  <section id="contact" class="relative overflow-x-clip border-t pt-16 pb-24 sm:pt-24 sm:pb-28" style="border-color: var(--border)">
    <div class="mx-auto max-w-6xl px-4 sm:px-8">
      <div class="grid gap-12 lg:grid-cols-12">
        <!-- Left: Hairline Editorial Accordion (Motion Demo #6) -->
        <div class="min-w-0 lg:col-span-6">
          <div class="flex flex-wrap items-baseline gap-x-4 gap-y-2">
            <h2 class="font-editorial text-3xl italic tracking-tight" style="color: var(--fg)">
              {{ locale === 'en' ? 'Working Notes' : 'Catatan Kerja' }}
            </h2>
            <span class="editorial-label" style="color: var(--acc)">
              {{ copy.faqEyebrow }}
            </span>
          </div>
          <p class="font-editorial mt-2.5 text-base leading-relaxed sm:text-lg" style="color: var(--fg-muted)">
            {{ copy.faqSubtitle }}
          </p>

          <div class="mt-7 border-t" style="border-color: var(--border)">
            <div
              v-for="item in faqItems"
              :key="item.id"
              class="border-b transition-colors"
              style="border-color: var(--border)"
            >
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left sm:py-5"
                @click="toggleFaq(item.id)"
              >
                <span class="font-editorial text-lg font-medium leading-snug sm:text-xl" style="color: var(--fg)">
                  {{ item.question[locale] }}
                </span>
                <ChevronDown
                  class="h-4 w-4 shrink-0 transition-transform duration-300"
                  :class="openFaqId === item.id ? 'rotate-180' : ''"
                  style="color: var(--acc-bright)"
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
                  <p class="pb-5 text-sm leading-relaxed" style="color: var(--fg-muted)">
                    {{ item.answer[locale] }}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <!-- Right: Architectural Contact Hub + Brief Composer -->
        <div class="min-w-0 lg:col-span-6">
          <div class="card-surface p-5 sm:p-8">
            <h2 class="font-editorial text-2xl italic tracking-tight sm:text-3xl" style="color: var(--fg)">
              {{ copy.contactTitle }}
            </h2>
            <p class="mt-2.5 text-sm leading-relaxed" style="color: var(--fg-muted)">
              {{ copy.contactSubtitle }}
            </p>

            <!-- Copyable Email & Phone -->
            <div class="mt-6 space-y-2.5">
              <div
                class="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <div class="flex min-w-0 flex-1 items-center gap-2.5">
                  <Mail class="h-4 w-4 shrink-0" style="color: var(--acc-bright)" />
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
                  class="editorial-label inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 text-[10px]"
                  style="background-color: var(--bg-card); border: 1px solid var(--border-strong); color: var(--fg)"
                  @click="copyValue(nadiaProfile.email, 'email')"
                >
                  <Check v-if="emailCopied" class="h-3.5 w-3.5" style="color: var(--emerald)" />
                  <Copy v-else class="h-3.5 w-3.5" style="color: var(--fg-muted)" />
                  <span>{{ emailCopied ? copy.copied : copy.copyEmail }}</span>
                </button>
              </div>

              <div
                class="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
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
                  class="editorial-label inline-flex cursor-pointer items-center gap-1.5 px-3 py-1 text-[10px]"
                  style="background-color: var(--bg-card); border: 1px solid var(--border-strong); color: var(--fg)"
                  @click="copyValue(nadiaProfile.phoneDisplay, 'phone')"
                >
                  <Check v-if="phoneCopied" class="h-3.5 w-3.5" style="color: var(--emerald)" />
                  <Copy v-else class="h-3.5 w-3.5" style="color: var(--fg-muted)" />
                  <span>{{ phoneCopied ? copy.copied : copy.copyPhone }}</span>
                </button>
              </div>
            </div>

            <!-- LinkedIn Link -->
            <div class="mt-4">
              <a
                :href="nadiaProfile.linkedinUrl"
                target="_blank"
                rel="noopener"
                class="editorial-label inline-flex items-center gap-2 px-4 py-2 text-[11px] transition-opacity hover:opacity-85"
                style="background-color: var(--acc-soft); border: 1px solid var(--border-strong); color: var(--acc-bright)"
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
                :initial="{ opacity: 0, y: 6 }"
                :animate="{ opacity: 1, y: 0 }"
                :exit="{ opacity: 0, y: -6 }"
                class="mt-6 space-y-3.5"
                @submit.prevent="sendEmail"
              >
                <div class="grid gap-3 sm:grid-cols-2">
                  <input
                    v-model="formName"
                    type="text"
                    required
                    :placeholder="copy.formName"
                    class="w-full px-3.5 py-2.5 text-sm focus:outline-none"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  />
                  <input
                    v-model="formCompany"
                    type="text"
                    :placeholder="copy.formCompany"
                    class="w-full px-3.5 py-2.5 text-sm focus:outline-none"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  />
                </div>
                <textarea
                  v-model="formMessage"
                  rows="3"
                  required
                  :placeholder="copy.formMessage"
                  class="w-full resize-none px-3.5 py-2.5 text-sm focus:outline-none"
                  style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                />
                <motion.button
                  type="submit"
                  :while-hover="{ y: -1 }"
                  :while-press="{ scale: 0.98 }"
                  class="editorial-label flex w-full cursor-pointer items-center justify-center gap-2 px-5 py-3.5 transition-opacity hover:opacity-90"
                  style="background-color: var(--fg); color: var(--bg)"
                >
                  <Send class="h-3.5 w-3.5" />
                  <span>{{ copy.formSend }}</span>
                </motion.button>
              </motion.form>

              <motion.div
                v-else
                key="nadia-brief-sent"
                :initial="{ opacity: 0, scale: 0.96 }"
                :animate="{ opacity: 1, scale: 1 }"
                class="mt-6 p-5"
                style="background-color: var(--acc-soft); border: 1px solid var(--border-strong)"
              >
                <h3 class="font-editorial text-xl italic" style="color: var(--fg)">
                  {{ copy.formSentTitle }}
                </h3>
                <p class="mt-1 text-xs leading-relaxed sm:text-sm" style="color: var(--fg-muted)">
                  {{ copy.formSentDesc }}
                </p>
                <button
                  type="button"
                  class="editorial-label mt-4 inline-flex cursor-pointer items-center gap-1.5 px-4 py-2 text-[11px]"
                  style="background-color: var(--fg); color: var(--bg)"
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

      <!-- Signature Editorial Footer (mirrors nadia-p oversized Bodoni surname poster) -->
      <footer class="mt-20 border-t pt-8" style="border-color: var(--border)">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <span class="editorial-label text-[11px]" style="color: var(--fg-muted)">
            {{ nadiaProfile.location }} · {{ nadiaProfile.university }}
          </span>
          <div class="flex flex-wrap items-center gap-5">
            <a
              :href="`mailto:${nadiaProfile.email}`"
              class="editorial-label text-[11px] hover:underline"
              style="color: var(--fg)"
            >
              EMAIL
            </a>
            <a
              :href="nadiaProfile.linkedinUrl"
              target="_blank"
              rel="noopener"
              class="editorial-label text-[11px] hover:underline"
              style="color: var(--fg)"
            >
              LINKEDIN
            </a>
            <a
              :href="nadiaProfile.phoneHref"
              class="editorial-label text-[11px] hover:underline"
              style="color: var(--fg)"
            >
              PHONE
            </a>
          </div>
        </div>

        <div class="mt-4 overflow-hidden select-none">
          <div
            class="font-didone text-[clamp(3.6rem,15.5vw,10.8rem)] font-normal leading-[0.95] tracking-[-0.035em]"
            style="color: var(--fg)"
          >
            Septiani
          </div>
        </div>

        <p class="font-editorial mt-3 text-sm italic sm:text-base" style="color: var(--fg-muted)">
          {{ copy.footerNote }} · {{ nadiaProfile.email }}
        </p>
      </footer>
    </div>
  </section>
</template>
