<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { ChevronDown, Mail, Phone, Copy, Check, Send, RotateCcw, ExternalLink } from 'lucide-vue-next'
import { experienceLedger, faqItems, nadiaProfile, uiCopy } from '~/data/portfolio'
import { usePortfolioState } from '~/composables/usePortfolioState'

const { locale } = usePortfolioState()
const copy = computed(() => uiCopy[locale.value])

const faqDotColors = ['#2563EB', '#0891B2', '#E11D48', '#059669']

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
  <section id="contact" class="relative overflow-x-clip border-t pt-16 pb-28 sm:pt-24 lg:pb-16" style="border-color: var(--border)">
    <div class="mx-auto max-w-6xl px-4 sm:px-8">
      <!-- Top Rail -->
      <div class="border-b pb-4" style="border-color: var(--border)">
        <span class="editorial-label font-semibold" style="color: #E11D48">
          {{ locale === 'en' ? 'IV. PROFILE LEDGER, EXPERIENCE & CONTACT' : 'IV. REKAM JEJAK, PROFIL & KONTAK' }}
        </span>
      </div>

      <!-- 2-Column Editorial Experience & Education Ledger (siman.li motif) -->
      <div class="mt-8 grid gap-6 border-b pb-12 sm:grid-cols-2 lg:gap-10" style="border-color: var(--border)">
        <div
          v-for="entry in experienceLedger"
          :key="entry.id"
          class="flex items-start justify-between gap-4 border-b pb-4 last:border-b-0 sm:border-b"
          style="border-color: var(--border)"
        >
          <div class="min-w-0">
            <h3 class="font-editorial text-xl font-medium leading-snug" style="color: var(--fg)">
              {{ entry.title[locale] }}
            </h3>
            <p class="mt-0.5 text-sm" style="color: var(--fg-muted)">
              {{ entry.place }}
            </p>
          </div>
          <span
            class="shrink-0 rounded-full px-2.5 py-0.5 font-mono-tech text-[10.5px] font-semibold"
            :style="{ backgroundColor: `${entry.colorHex}14`, color: entry.colorHex }"
          >
            {{ entry.badge }}
          </span>
        </div>
      </div>

      <!-- Direct Wavy-Underline Contact Links Row (signature siman.li tactile underline) -->
      <div class="flex flex-wrap items-center justify-between gap-4 border-b py-6" style="border-color: var(--border)">
        <div class="font-editorial text-xl italic" style="color: var(--fg)">
          {{ locale === 'en' ? 'Say hello or explore a collaboration:' : 'Mari berdiskusi untuk kolaborasi berikutnya:' }}
        </div>
        <div class="flex flex-wrap items-center gap-6 font-mono-tech text-xs font-semibold">
          <a :href="`mailto:${nadiaProfile.email}`" class="wavy-link" style="color: #2563EB">
            <span>{{ nadiaProfile.email }}</span>
            <ExternalLink class="h-3 w-3" />
          </a>
          <a :href="nadiaProfile.linkedinUrl" target="_blank" rel="noopener" class="wavy-link" style="color: #0891B2">
            <span>linkedin.com/in/{{ nadiaProfile.linkedinHandle }}</span>
            <ExternalLink class="h-3 w-3" />
          </a>
          <a :href="nadiaProfile.phoneHref" class="wavy-link" style="color: #059669">
            <span>{{ nadiaProfile.phoneDisplay }}</span>
          </a>
        </div>
      </div>

      <div class="mt-12 grid gap-10 lg:grid-cols-12">
        <!-- Left: Color-Dotted FAQ Accordion (Motion Demo #6) -->
        <div class="min-w-0 lg:col-span-6">
          <h2 class="font-didone text-3xl font-normal tracking-tight" style="color: var(--fg)">
            <span class="italic">{{ copy.faqTitle }}</span>
          </h2>
          <p class="font-editorial mt-2.5 text-base leading-relaxed" style="color: var(--fg-muted)">
            {{ copy.faqSubtitle }}
          </p>

          <div class="mt-7 space-y-3">
            <div
              v-for="(item, fIdx) in faqItems"
              :key="item.id"
              class="card-surface overflow-hidden rounded-xl transition-colors"
              :style="
                openFaqId === item.id
                  ? { borderColor: faqDotColors[fIdx % faqDotColors.length] }
                  : undefined
              "
            >
              <button
                type="button"
                class="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left sm:p-5"
                @click="toggleFaq(item.id)"
              >
                <span class="flex items-center gap-3 font-editorial text-lg font-medium leading-snug sm:text-xl" style="color: var(--fg)">
                  <span
                    class="h-2.5 w-2.5 shrink-0 rounded-full"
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

        <!-- Right: Direct Contact Hub + HRD Brief Composer -->
        <div class="min-w-0 lg:col-span-6">
          <div class="card-surface rounded-2xl p-5 shadow-sm sm:p-8">
            <span
              class="mb-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase"
              style="background-color: rgba(225, 29, 72, 0.1); color: #E11D48"
            >
              {{ locale === 'en' ? 'Direct Inquiry' : 'Kontak Langsung' }}
            </span>
            <h2 class="font-didone text-2xl font-normal tracking-tight sm:text-3xl" style="color: var(--fg)">
              <span class="italic">{{ copy.contactTitle }}</span>
            </h2>
            <p class="mt-2.5 text-sm leading-relaxed" style="color: var(--fg-muted)">
              {{ copy.contactSubtitle }}
            </p>

            <!-- Copyable Email & Phone Cards -->
            <div class="mt-6 space-y-2.5">
              <div
                class="flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-3"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <div class="flex min-w-0 flex-1 items-center gap-2.5">
                  <Mail class="h-4 w-4 shrink-0" style="color: #2563EB" />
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
                  class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 font-mono-tech text-[11px] font-semibold leading-none"
                  style="background-color: var(--bg-card); border: 1px solid var(--border-strong); color: var(--fg)"
                  @click="copyValue(nadiaProfile.email, 'email')"
                >
                  <Check v-if="emailCopied" class="h-3.5 w-3.5" style="color: var(--emerald)" />
                  <Copy v-else class="h-3.5 w-3.5" style="color: var(--fg-muted)" />
                  <span>{{ emailCopied ? copy.copied : copy.copyEmail }}</span>
                </button>
              </div>

              <div
                class="flex flex-wrap items-center justify-between gap-2 rounded-lg px-4 py-3"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <div class="flex items-center gap-2.5">
                  <Phone class="h-4 w-4 shrink-0" style="color: #059669" />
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
                  class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 font-mono-tech text-[11px] font-semibold leading-none"
                  style="background-color: var(--bg-card); border: 1px solid var(--border-strong); color: var(--fg)"
                  @click="copyValue(nadiaProfile.phoneDisplay, 'phone')"
                >
                  <Check v-if="phoneCopied" class="h-3.5 w-3.5" style="color: var(--emerald)" />
                  <Copy v-else class="h-3.5 w-3.5" style="color: var(--fg-muted)" />
                  <span>{{ phoneCopied ? copy.copied : copy.copyPhone }}</span>
                </button>
              </div>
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
                    class="w-full rounded-lg px-3.5 py-2.5 text-sm focus:outline-none"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  />
                  <input
                    v-model="formCompany"
                    type="text"
                    :placeholder="copy.formCompany"
                    class="w-full rounded-lg px-3.5 py-2.5 text-sm focus:outline-none"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  />
                </div>
                <textarea
                  v-model="formMessage"
                  rows="3"
                  required
                  :placeholder="copy.formMessage"
                  class="w-full resize-none rounded-lg px-3.5 py-2.5 text-sm focus:outline-none"
                  style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                />
                <motion.button
                  type="submit"
                  :while-hover="{ y: -1 }"
                  :while-press="{ scale: 0.98 }"
                  class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-5 py-3.5 font-mono-tech text-xs font-semibold uppercase tracking-wider text-white shadow-md"
                  style="background: linear-gradient(135deg, #2563EB, #0891B2)"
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
                class="mt-6 rounded-xl p-5"
                style="background-color: rgba(5, 150, 105, 0.1); border: 1px solid rgba(5, 150, 105, 0.35)"
              >
                <h3 class="font-editorial text-xl italic" style="color: var(--fg)">
                  {{ copy.formSentTitle }}
                </h3>
                <p class="mt-1 text-xs leading-relaxed sm:text-sm" style="color: var(--fg-muted)">
                  {{ copy.formSentDesc }}
                </p>
                <button
                  type="button"
                  class="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-md px-4 py-2 font-mono-tech text-xs font-semibold text-white"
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
      </div>

      <!-- Creative Shore Wave Accent & Clean Editorial Footer (distinct from nadia-p) -->
      <footer class="mt-16 border-t pt-8" style="border-color: var(--border)">
        <div class="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div class="flex items-center gap-3">
            <!-- Minimalist Colorful Horizon Line Mark -->
            <svg width="38" height="20" viewBox="0 0 38 20" fill="none" aria-hidden="true">
              <path d="M2 14 Q10 6 19 14 T36 14" stroke="#0891B2" stroke-width="1.6" stroke-linecap="round" />
              <circle cx="24" cy="7" r="2.5" fill="#E85A4F" />
            </svg>
            <span class="font-editorial text-sm italic" style="color: var(--fg)">
              {{ copy.footerNote }}
            </span>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-4 font-mono-tech text-[11px]" style="color: var(--fg-muted)">
            <span>{{ nadiaProfile.location }}</span>
            <span>·</span>
            <span>{{ nadiaProfile.university }}</span>
          </div>
        </div>
      </footer>
    </div>
  </section>
</template>
