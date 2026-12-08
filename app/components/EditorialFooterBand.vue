<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { ArrowUp, ArrowUpRight, Copy, Check, Download, Send, RotateCcw } from 'lucide-vue-next'
import { usePortfolioState } from '~/composables/usePortfolioState'

const {
  content,
  locale,
  cvHref,
  cvDownloadName,
  cvIsDirect,
  cvDisplayLabel,
  scrollToSection,
  expandedProjectId,
} = usePortfolioState()
const profile = computed(() => content.value.profile)
const projectsList = computed(() => content.value.projects)
const copy = computed(() => content.value.uiCopy[locale.value])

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
    `Portfolio Inquiry from ${formName.value.trim() || 'Recruiter'} (${formCompany.value.trim() || 'Team'})`,
  )
  const body = encodeURIComponent(
    `Hi Nadia,\n\nName: ${formName.value.trim() || '-'}\nCompany/Team: ${formCompany.value.trim() || '-'}\n\nMessage:\n${formMessage.value.trim()}`,
  )
  window.location.href = `mailto:${profile.value.email}?subject=${subject}&body=${body}`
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
  <!-- Full-Screen Architectural Ink-Wash Contact & Footer Finale (vandanar.design #contact pattern) -->
  <footer
    id="contact"
    class="relative flex min-h-[85svh] w-full flex-col justify-between overflow-hidden hairline-t pt-12 pb-28 lg:pb-12"
    style="background-color: var(--bg); color: var(--fg)"
  >
    <InkCanvasStage variant="footer" />

    <!-- Top Strip: Wordmark & Back to Top Pill -->
    <div class="container-gallery relative z-10 flex items-center justify-between gap-4">
      <div class="flex flex-col leading-[1.06]">
        <span class="text-xs font-semibold uppercase tracking-[0.14em]" style="color: var(--fg)">
          {{ profile.displayName }}
        </span>
        <span class="font-mono-tech text-[10px]" style="color: var(--fg-muted)">
          {{ profile.rotatingRoles[locale]?.slice(0, 3).join(' · ') || 'PM · System Analyst · UX & Data' }}
        </span>
      </div>

      <button
        type="button"
        class="pill-outline h-9 cursor-pointer px-4 font-mono-tech text-[10.5px] font-semibold uppercase tracking-wider"
        @click="scrollToSection('overview')"
      >
        <span>Back to top</span>
        <ArrowUp class="h-3.5 w-3.5" />
      </button>
    </div>

    <!-- Main Center Display & Dual Reach + Quick HRD Brief -->
    <div class="container-gallery relative z-10 my-12">
      <h2 class="text-[2.65rem] font-normal leading-[0.9] tracking-[-0.03em] sm:text-[5rem] lg:text-[6.8rem]">
        <span class="block">{{ locale === 'en' ? 'LET’S' : 'MARI' }}</span>
        <span class="font-didone block font-medium italic sm:ml-[14%]" style="color: var(--acc)">
          {{ locale === 'en' ? 'CONNECT!' : 'TERHUBUNG!' }}
        </span>
      </h2>

      <p class="mt-5 max-w-2xl text-sm leading-relaxed sm:text-base" style="color: var(--fg-muted)">
        {{ copy.contactSubtitle }}
      </p>

      <div class="mt-10 grid items-start gap-10 lg:grid-cols-12">
        <!-- Left (6 cols): vandanar.design Hairline Reach Rows (Uniform 32px h-8 Action Pills) -->
        <div class="min-w-0 lg:col-span-6">
          <div class="hairline-t">
            <!-- Email Row -->
            <div class="flex flex-wrap items-center justify-between gap-3 hairline-b py-4">
              <div class="min-w-0">
                <div class="font-mono-tech text-[10px] uppercase tracking-widest" style="color: var(--fg-faint)">
                  Email
                </div>
                <a :href="`mailto:${profile.email}`" class="mt-0.5 block break-all text-sm font-medium hover:underline sm:text-base" style="color: var(--fg)">
                  {{ profile.email }}
                </a>
              </div>
              <div class="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  class="pill-outline h-8 cursor-pointer px-3 font-mono-tech text-[10.5px] font-semibold leading-none uppercase"
                  @click="copyValue(profile.email, 'email')"
                >
                  <Check v-if="emailCopied" class="h-3 w-3" style="color: var(--emerald)" />
                  <Copy v-else class="h-3 w-3" />
                  <span>{{ emailCopied ? copy.copied : copy.copyEmail }}</span>
                </button>
                <a
                  :href="`mailto:${profile.email}`"
                  class="pill-solid h-8 px-3 font-mono-tech text-[10.5px] font-semibold leading-none uppercase"
                >
                  <span>Mail</span>
                  <ArrowUpRight class="h-3 w-3" />
                </a>
              </div>
            </div>

            <!-- Phone / WhatsApp Row -->
            <div class="flex flex-wrap items-center justify-between gap-3 hairline-b py-4">
              <div class="min-w-0">
                <div class="font-mono-tech text-[10px] uppercase tracking-widest" style="color: var(--fg-faint)">
                  Phone / WhatsApp
                </div>
                <a :href="profile.phoneHref" class="mt-0.5 block text-sm font-medium hover:underline sm:text-base" style="color: var(--fg)">
                  {{ profile.phoneDisplay }}
                </a>
              </div>
              <div class="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  class="pill-outline h-8 cursor-pointer px-3 font-mono-tech text-[10.5px] font-semibold leading-none uppercase"
                  @click="copyValue(profile.phoneDisplay, 'phone')"
                >
                  <Check v-if="phoneCopied" class="h-3 w-3" style="color: var(--emerald)" />
                  <Copy v-else class="h-3 w-3" />
                  <span>{{ phoneCopied ? copy.copied : copy.copyPhone }}</span>
                </button>
              </div>
            </div>

            <!-- LinkedIn Row -->
            <div class="flex flex-wrap items-center justify-between gap-3 hairline-b py-4">
              <div class="min-w-0">
                <div class="font-mono-tech text-[10px] uppercase tracking-widest" style="color: var(--fg-faint)">
                  LinkedIn
                </div>
                <a
                  :href="profile.linkedinUrl"
                  target="_blank"
                  rel="noopener"
                  class="mt-0.5 block truncate text-sm font-medium hover:underline sm:text-base"
                  style="color: var(--fg)"
                >
                  linkedin.com/in/{{ profile.linkedinHandle }}
                </a>
              </div>
              <a
                :href="profile.linkedinUrl"
                target="_blank"
                rel="noopener"
                class="pill-outline h-8 px-3 font-mono-tech text-[10.5px] font-semibold leading-none uppercase"
              >
                <span>Open</span>
                <ArrowUpRight class="h-3 w-3" />
              </a>
            </div>

            <!-- Optional CV Row (shown only when profile.cvUrl is filled) -->
            <div v-if="cvHref" class="flex flex-wrap items-center justify-between gap-3 hairline-b py-4">
              <div class="min-w-0">
                <div class="font-mono-tech text-[10px] uppercase tracking-widest" style="color: var(--fg-faint)">
                  Curriculum Vitae
                </div>
                <div class="mt-0.5 truncate text-sm font-medium sm:text-base" style="color: var(--fg)">
                  {{ cvDisplayLabel }}
                </div>
              </div>
              <a
                :href="cvHref"
                :download="cvIsDirect ? cvDownloadName : undefined"
                :target="cvIsDirect ? undefined : '_blank'"
                :rel="cvIsDirect ? undefined : 'noopener noreferrer'"
                class="pill-outline h-8 px-3 font-mono-tech text-[10.5px] font-semibold leading-none uppercase"
              >
                <Download class="h-3 w-3" />
                <span>{{ copy.heroDownloadCv }}</span>
              </a>
            </div>
          </div>

          <!-- Quick Case Studies Links Row -->
          <div class="mt-6">
            <div class="mb-2.5 font-mono-tech text-[10px] uppercase tracking-widest" style="color: var(--fg-faint)">
              {{ locale === 'en' ? 'Quick Jump to Case Studies' : 'Akses Cepat Studi Kasus' }}
            </div>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="p in projectsList"
                :key="`ft-link-${p.id}`"
                type="button"
                class="pill-outline h-8 cursor-pointer px-3 font-mono-tech text-[10.5px]"
                @click="expandedProjectId = p.id"
              >
                <span :style="{ color: p.accentHex }">{{ p.number }}</span>
                <span>{{ p.title }}</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Right (6 cols): Direct Hiring / Interview Brief Form -->
        <div class="min-w-0 lg:col-span-6">
          <div class="card-surface rounded-2xl p-5 sm:p-6">
            <div class="mb-4 flex items-center justify-between">
              <span class="editorial-label font-semibold" style="color: var(--fg)">
                {{ locale === 'en' ? 'Direct Hiring / Interview Brief' : 'Kirim Pesan Rekrutmen / Kolaborasi' }}
              </span>
              <span class="font-mono-tech text-[10px]" style="color: var(--emerald)">● Fast Reply</span>
            </div>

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
                <div class="grid gap-3 sm:grid-cols-2">
                  <input
                    v-model="formName"
                    type="text"
                    required
                    :placeholder="copy.formName"
                    class="h-10 w-full rounded-xl px-3.5 text-sm focus:outline-none"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  />
                  <input
                    v-model="formCompany"
                    type="text"
                    :placeholder="copy.formCompany"
                    class="h-10 w-full rounded-xl px-3.5 text-sm focus:outline-none"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                  />
                </div>
                <textarea
                  v-model="formMessage"
                  rows="3"
                  required
                  :placeholder="copy.formMessage"
                  class="w-full resize-none rounded-xl p-3.5 text-sm focus:outline-none"
                  style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
                />
                <button
                  type="submit"
                  class="pill-solid h-11 w-full cursor-pointer font-mono-tech text-xs font-semibold uppercase tracking-wider"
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
                class="rounded-xl p-5"
                style="background-color: rgba(5, 150, 105, 0.1); border: 1px solid rgba(5, 150, 105, 0.35)"
              >
                <h3 class="font-editorial text-xl font-semibold" style="color: var(--fg)">{{ copy.formSentTitle }}</h3>
                <p class="mt-1.5 text-sm" style="color: var(--fg-muted)">{{ copy.formSentDesc }}</p>
                <button
                  type="button"
                  class="pill-solid mt-4 h-9 cursor-pointer px-4 font-mono-tech text-[11px] font-semibold"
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
    </div>

    <!-- Bottom Colophon (vandanar.design footer colophon) -->
    <div class="container-gallery relative z-10 hairline-t pt-5">
      <div class="flex flex-wrap items-center justify-between gap-3 font-mono-tech text-[10.5px] uppercase tracking-wider" style="color: var(--fg-muted)">
        <span>{{ profile.location }} · {{ profile.university }}</span>
        <span class="hidden sm:inline">{{ copy.heroHint }}</span>
        <div class="flex items-center gap-3">
          <span>&copy; 2026 {{ profile.fullName }}</span>
          <NuxtLink
            to="/admin"
            class="rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition-opacity hover:opacity-80"
            style="border: 1px solid var(--border); background-color: var(--bg-subtle); color: var(--fg)"
          >
            Admin CMS
          </NuxtLink>
        </div>
      </div>
    </div>
  </footer>
</template>
