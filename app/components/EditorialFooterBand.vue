<script setup lang="ts">
import { ref, computed } from 'vue'
import { motion, AnimatePresence } from 'motion-v'
import { ArrowUp, Check, Download, Linkedin, Phone, Send, RotateCcw, AlertTriangle } from 'lucide-vue-next'
import { usePortfolioState } from '~/composables/usePortfolioState'

const {
  content,
  locale,
  cvHref,
  cvDownloadName,
  cvIsDirect,
  scrollToSection,
} = usePortfolioState()
const profile = computed(() => content.value.profile)
const copy = computed(() => content.value.uiCopy[locale.value])

const phoneCopied = ref(false)
const formName = ref('')
const formEmail = ref('')
const formCompany = ref('')
const formMessage = ref('')
const formWebsite = ref('')
const sending = ref(false)
const sendError = ref('')
const showMailtoFallback = ref(false)
const sent = ref(false)
const sentViaDirectApi = ref(false)

const isFormComplete = computed(
  () =>
    formName.value.trim().length > 0 &&
    formEmail.value.trim().length > 0 &&
    formCompany.value.trim().length > 0 &&
    formMessage.value.trim().length > 0,
)

const copyPhone = async () => {
  try {
    await navigator.clipboard.writeText(profile.value.phoneDisplay)
    phoneCopied.value = true
    setTimeout(() => {
      phoneCopied.value = false
    }, 2400)
  } catch {
    // Ignore clipboard fallback
  }
}

const openMailtoFallback = () => {
  const subject = encodeURIComponent(
    `Portfolio Inquiry from ${formName.value.trim() || 'Recruiter'} (${formCompany.value.trim() || 'Team'})`,
  )
  const body = encodeURIComponent(
    `Hi Nadia,\n\nName: ${formName.value.trim() || '-'}\nReply Email: ${formEmail.value.trim() || '-'}\nCompany/Team: ${formCompany.value.trim() || '-'}\n\nMessage:\n${formMessage.value.trim()}`,
  )
  window.location.href = `mailto:${profile.value.email}?subject=${subject}&body=${body}`
  sentViaDirectApi.value = false
  sent.value = true
}

const sendEmail = async () => {
  if (!isFormComplete.value || sending.value) return
  sending.value = true
  sendError.value = ''
  showMailtoFallback.value = false

  try {
    await $fetch('/api/contact', {
      method: 'POST',
      body: {
        name: formName.value.trim(),
        email: formEmail.value.trim(),
        company: formCompany.value.trim(),
        message: formMessage.value.trim(),
        locale: locale.value,
        website: formWebsite.value,
      },
    })
    sentViaDirectApi.value = true
    sent.value = true
  } catch (err: unknown) {
    const fetchErr = err as {
      statusCode?: number
      data?: { statusCode?: number; statusMessage?: string; data?: { fallbackMailto?: boolean } }
      statusMessage?: string
      message?: string
    }
    const status = fetchErr.data?.statusCode || fetchErr.statusCode
    sendError.value =
      fetchErr.data?.statusMessage ||
      fetchErr.statusMessage ||
      fetchErr.message ||
      (locale.value === 'id' ? 'Gagal mengirim email. Coba lagi.' : 'Failed to send message. Please try again.')
    if (status === 503 || fetchErr.data?.data?.fallbackMailto) {
      showMailtoFallback.value = true
    }
  } finally {
    sending.value = false
  }
}

const resetForm = () => {
  formName.value = ''
  formEmail.value = ''
  formCompany.value = ''
  formMessage.value = ''
  formWebsite.value = ''
  sendError.value = ''
  showMailtoFallback.value = false
  sentViaDirectApi.value = false
  sent.value = false
}

const sendButtonLabel = computed(() => {
  if (sending.value) return locale.value === 'id' ? 'Mengirim Email...' : 'Sending Email...'
  const raw = copy.value.formSend
  if (raw === 'Prepare Email Brief') return 'Send Email Directly'
  if (raw === 'Siapkan Draf Email') return 'Kirim Pesan ke Email'
  return raw
})

const sentHeadingText = computed(() => {
  if (!sentViaDirectApi.value) {
    return locale.value === 'id' ? 'Draf email siap dikirim!' : 'Email brief ready!'
  }
  const raw = copy.value.formSentTitle
  if (raw === 'Email brief ready!') return 'Message delivered to inbox!'
  if (raw === 'Draf email siap dikirim!') return 'Pesan terkirim ke inbox!'
  return raw
})

const sentDescText = computed(() => {
  if (!sentViaDirectApi.value) {
    return locale.value === 'id'
      ? `Aplikasi email Anda telah terbuka dengan pesan otomatis, atau salin ${profile.value.email} langsung.`
      : `Your mail app opened with your message pre-filled, or copy ${profile.value.email} directly.`
  }
  const raw = copy.value.formSentDesc
  if (raw.includes('mail app opened') || raw.includes('Aplikasi email Anda')) {
    return locale.value === 'id'
      ? `Terima kasih — pesan Anda sudah terkirim langsung ke inbox ${profile.value.email}.`
      : `Thank you — your message has been delivered directly to ${profile.value.email}.`
  }
  return raw
})
</script>

<template>
  <footer
    id="contact"
    class="relative w-full overflow-hidden hairline-t pt-16 pb-20 lg:pt-20 lg:pb-10"
    style="color: var(--fg)"
  >
    <div class="container-gallery relative z-10">
      <!-- Consistent Section Header matching 01, 02, and 03 -->
      <div class="flex flex-col justify-between gap-4 hairline-b pb-5 sm:flex-row sm:items-end">
        <div class="min-w-0">
          <div class="flex items-center gap-3">
            <span class="h-px w-8" style="background-color: var(--border-strong)" />
            <span class="editorial-label font-semibold" style="color: #E85A4F">
              04 · {{ locale === 'en' ? 'CONTACT' : 'KONTAK' }}
            </span>
          </div>
          <h2 class="mt-2.5 text-2xl font-normal tracking-tight sm:text-3xl lg:text-4xl" style="color: var(--fg)">
            <span>{{ locale === 'en' ? 'Let’s ' : 'Mari ' }}</span>
            <span class="font-didone font-medium italic" style="color: var(--acc)">
              {{ locale === 'en' ? 'Connect' : 'Terhubung' }}
            </span>
          </h2>
          <p class="mt-2 max-w-2xl text-sm leading-relaxed" style="color: var(--fg-muted)">
            {{ copy.contactSubtitle }}
          </p>
        </div>

        <div class="flex shrink-0 flex-wrap items-center gap-3">
          <span class="inline-flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-wider" style="color: var(--emerald)">
            <span class="h-1.5 w-1.5 rounded-full" style="background-color: var(--emerald)" />
            <span>{{ locale === 'en' ? 'Onsite & Remote Ready' : 'Siap Onsite & Remote' }}</span>
          </span>
          <button
            type="button"
            class="pill-outline h-8 cursor-pointer px-3.5 font-mono-tech text-[10.5px] font-semibold uppercase tracking-wider"
            @click="scrollToSection('overview')"
          >
            <span>{{ locale === 'en' ? 'Back to top' : 'Ke atas' }}</span>
            <ArrowUp class="h-3 w-3" />
          </button>
        </div>
      </div>

      <!-- Full Container-Width 12-Col Composition (Both columns aligned on matching 1px hairline-t) -->
      <div class="mt-8 grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <!-- Left (5 cols): Compact Interactive Channels -->
        <div class="min-w-0 lg:col-span-5">
          <div class="hairline-t">
            <!-- Base & Availability -->
            <div class="flex items-center justify-between gap-4 hairline-b py-4">
              <div class="min-w-0">
                <div class="font-mono-tech text-[10px] uppercase tracking-widest" style="color: var(--fg-faint)">
                  {{ locale === 'en' ? 'Location & Mode' : 'Lokasi & Sistem Kerja' }}
                </div>
                <div class="mt-0.5 text-sm font-medium" style="color: var(--fg)">
                  {{ profile.location }}
                </div>
              </div>
              <span class="shrink-0 font-mono-tech text-[10.5px] font-semibold" style="color: var(--emerald)">
                ● Fast Reply
              </span>
            </div>

            <!-- Phone / WhatsApp Interactive Copy Row -->
            <button
              type="button"
              :title="`${locale === 'id' ? 'Klik untuk menyalin nomor' : 'Click to copy phone number'}: ${profile.phoneDisplay}`"
              :aria-label="`Copy phone number ${profile.phoneDisplay}`"
              class="group flex w-full cursor-pointer items-center justify-between gap-4 hairline-b py-4 text-left transition-opacity hover:opacity-85"
              @click="copyPhone"
            >
              <div class="min-w-0">
                <div class="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-widest" style="color: var(--fg-faint)">
                  <span>Phone / WhatsApp</span>
                  <span v-if="phoneCopied" class="font-semibold" style="color: var(--emerald)">
                    · {{ copy.copied }}
                  </span>
                </div>
                <div class="mt-0.5 text-sm font-medium" style="color: var(--fg)">
                  {{ profile.phoneDisplay }}
                </div>
              </div>
              <span
                class="pill-outline h-9 w-9 shrink-0"
                :style="phoneCopied ? { borderColor: 'var(--emerald)', color: 'var(--emerald)' } : undefined"
              >
                <Check v-if="phoneCopied" class="h-3.5 w-3.5" />
                <Phone v-else class="h-3.5 w-3.5" />
              </span>
            </button>

            <!-- LinkedIn Interactive Row -->
            <a
              :href="profile.linkedinUrl"
              target="_blank"
              rel="noopener"
              aria-label="Open LinkedIn profile"
              class="group flex items-center justify-between gap-4 hairline-b py-4 transition-opacity hover:opacity-85"
            >
              <div class="min-w-0">
                <div class="font-mono-tech text-[10px] uppercase tracking-widest" style="color: var(--fg-faint)">
                  LinkedIn
                </div>
                <div class="mt-0.5 truncate text-sm font-medium" style="color: var(--fg)">
                  linkedin.com/in/{{ profile.linkedinHandle }}
                </div>
              </div>
              <span class="pill-outline h-9 w-9 shrink-0">
                <Linkedin class="h-3.5 w-3.5" />
              </span>
            </a>

            <!-- Optional CV Download Row -->
            <a
              v-if="cvHref"
              :href="cvHref"
              :download="cvIsDirect ? cvDownloadName : undefined"
              :target="cvIsDirect ? undefined : '_blank'"
              :rel="cvIsDirect ? undefined : 'noopener noreferrer'"
              class="group flex items-center justify-between gap-4 hairline-b py-4 transition-opacity hover:opacity-85"
            >
              <div class="min-w-0">
                <div class="font-mono-tech text-[10px] uppercase tracking-widest" style="color: var(--fg-faint)">
                  Curriculum Vitae
                </div>
                <div class="mt-0.5 text-sm font-medium" style="color: var(--fg)">
                  {{ copy.heroDownloadCv }}
                </div>
              </div>
              <span class="pill-outline h-9 w-9 shrink-0">
                <Download class="h-3.5 w-3.5" />
              </span>
            </a>
          </div>
        </div>

        <!-- Right (7 cols): Clean Hairline-Topped Editorial Message Form (Zero stray blue top line) -->
        <div class="min-w-0 hairline-t lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.form
              v-if="!sent"
              key="nadia-brief-form"
              :initial="{ opacity: 0, y: 4 }"
              :animate="{ opacity: 1, y: 0 }"
              :exit="{ opacity: 0, y: -4 }"
              @submit.prevent="sendEmail"
            >
              <!-- Row 1: Connected 2-Column Split (Name | Reply Email) -->
              <div class="grid gap-0 sm:grid-cols-2">
                <label class="editorial-field block px-2 py-3.5 sm:px-3.5">
                  <span class="editorial-field-label block font-mono-tech text-[10px] uppercase tracking-widest transition-colors" style="color: var(--fg-faint)">
                    01 · {{ locale === 'en' ? 'Name' : 'Nama' }}
                  </span>
                  <input
                    v-model="formName"
                    type="text"
                    required
                    :placeholder="copy.formName"
                    class="editorial-input mt-1 text-sm sm:text-base"
                  />
                </label>

                <label
                  class="editorial-field block px-2 py-3.5 sm:border-l sm:px-3.5"
                  style="border-left-color: var(--border)"
                >
                  <span class="editorial-field-label block font-mono-tech text-[10px] uppercase tracking-widest transition-colors" style="color: var(--fg-faint)">
                    02 · {{ locale === 'en' ? 'Reply Email' : 'Email Balasan' }}
                  </span>
                  <input
                    v-model="formEmail"
                    type="email"
                    required
                    :placeholder="copy.formEmail || (locale === 'id' ? 'Email Anda (untuk balasan)' : 'Your email (for reply)')"
                    class="editorial-input mt-1 text-sm sm:text-base"
                  />
                </label>
              </div>

              <!-- Row 2: Company / Team -->
              <label class="editorial-field block px-2 py-3.5 sm:px-3.5">
                <span class="editorial-field-label block font-mono-tech text-[10px] uppercase tracking-widest transition-colors" style="color: var(--fg-faint)">
                  03 · {{ locale === 'en' ? 'Company / Team' : 'Perusahaan / Tim' }}
                </span>
                <input
                  v-model="formCompany"
                  type="text"
                  required
                  :placeholder="copy.formCompany"
                  class="editorial-input mt-1 text-sm sm:text-base"
                />
              </label>

              <input
                v-model="formWebsite"
                type="text"
                tabindex="-1"
                autocomplete="off"
                aria-hidden="true"
                class="pointer-events-none absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              <!-- Row 3: Direct Message -->
              <label class="editorial-field block px-2 py-3.5 sm:px-3.5">
                <span class="editorial-field-label block font-mono-tech text-[10px] uppercase tracking-widest transition-colors" style="color: var(--fg-faint)">
                  04 · {{ locale === 'en' ? 'Direct Message' : 'Pesan Langsung' }}
                </span>
                <textarea
                  v-model="formMessage"
                  rows="2"
                  required
                  :placeholder="copy.formMessage"
                  class="editorial-input mt-1 resize-none text-sm leading-relaxed sm:text-base"
                />
              </label>

              <div
                v-if="sendError"
                class="mt-4 flex flex-wrap items-center justify-between gap-2 border-l-2 py-2 pl-3 text-xs"
                style="border-color: #E11D48; color: #E11D48"
              >
                <div class="flex items-center gap-2">
                  <AlertTriangle class="h-3.5 w-3.5 shrink-0" />
                  <span>{{ sendError }}</span>
                </div>
                <button
                  v-if="showMailtoFallback"
                  type="button"
                  class="cursor-pointer font-mono-tech text-[10.5px] font-semibold underline"
                  @click="openMailtoFallback"
                >
                  {{ locale === 'id' ? 'Buka Aplikasi Email' : 'Open Mail App' }}
                </button>
              </div>

              <!-- Action Row -->
              <div class="flex flex-wrap items-center justify-between gap-4 pt-5">
                <span class="font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">
                  {{ locale === 'en' ? 'Delivered directly to ' : 'Dikirim langsung ke ' }}
                  <a :href="`mailto:${profile.email}`" class="underline-offset-4 hover:underline" style="color: var(--fg)">
                    {{ profile.email }}
                  </a>
                </span>
                <button
                  type="submit"
                  :disabled="sending || !isFormComplete"
                  :aria-disabled="sending || !isFormComplete"
                  :title="!isFormComplete ? (locale === 'id' ? 'Isi semua kolom terlebih dahulu untuk mengirim' : 'Fill in all fields first to send') : undefined"
                  class="pill-solid h-11 cursor-pointer px-6 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
                >
                  <Send class="h-3.5 w-3.5" />
                  <span>{{ sendButtonLabel }}</span>
                </button>
              </div>
            </motion.form>

            <motion.div
              v-else
              key="nadia-brief-sent"
              :initial="{ opacity: 0, y: 4 }"
              :animate="{ opacity: 1, y: 0 }"
              class="mt-6 border-l-2 py-5 pl-5"
              style="border-left-color: var(--emerald)"
            >
              <h3 class="font-editorial text-xl font-semibold" style="color: var(--fg)">{{ sentHeadingText }}</h3>
              <p class="mt-1.5 text-sm" style="color: var(--fg-muted)">{{ sentDescText }}</p>
              <button
                type="button"
                class="pill-outline mt-4 h-9 cursor-pointer px-4 font-mono-tech text-[11px] font-semibold uppercase tracking-wider"
                @click="resetForm"
              >
                <RotateCcw class="h-3.5 w-3.5" />
                <span>{{ copy.formReset }}</span>
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <!-- Quiet Colophon -->
      <div class="mt-10 flex flex-wrap items-center justify-between gap-3 hairline-t pt-4 font-mono-tech text-[10.5px] uppercase tracking-wider" style="color: var(--fg-muted)">
        <span>{{ profile.location }} · {{ profile.university }}</span>
        <div class="flex items-center gap-4">
          <span>&copy; 2026 {{ profile.fullName }}</span>
          <NuxtLink
            to="/admin"
            class="opacity-55 transition-opacity hover:opacity-100"
            style="color: var(--fg-muted)"
          >
            Admin
          </NuxtLink>
        </div>
      </div>
    </div>
  </footer>
</template>
