<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  Mail,
  Send,
  Save,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  KeyRound,
} from 'lucide-vue-next'
import type { MaskedEmailSenderStatus } from '~~/server/utils/emailSender'

const props = defineProps<{
  profileEmail: string
  displayName: string
  persistentStorage: boolean
}>()

const emit = defineEmits<{
  toast: [payload: { type: 'ok' | 'err'; text: string }]
}>()

const loading = ref(true)
const saving = ref(false)
const testing = ref(false)
const clearing = ref(false)

const status = ref<MaskedEmailSenderStatus>({
  configured: false,
  source: 'none',
  provider: 'resend',
  senderName: 'Portfolio Contact',
  senderEmail: 'onboarding@resend.dev',
  recipientEmail: '',
  effectiveRecipientEmail: props.profileEmail,
  hasSecret: false,
  maskedSecret: '',
  envConfigured: false,
  updatedAt: null,
})

const form = ref({
  senderName: `${props.displayName || 'Portfolio'} Contact`,
  senderEmail: 'onboarding@resend.dev',
  recipientEmail: '',
  secret: '',
})

const applyStatus = (res: MaskedEmailSenderStatus) => {
  status.value = res
  form.value = {
    senderName: res.senderName || `${props.displayName || 'Portfolio'} Contact`,
    senderEmail: res.senderEmail || 'onboarding@resend.dev',
    recipientEmail: res.recipientEmail || '',
    secret: '',
  }
}

const loadEmailConfig = async () => {
  loading.value = true
  try {
    const res = await $fetch<MaskedEmailSenderStatus>('/api/admin/email-config')
    applyStatus(res)
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    emit('toast', {
      type: 'err',
      text: fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Gagal memuat pengaturan email sender.',
    })
  } finally {
    loading.value = false
  }
}

const handleSaveEmailConfig = async () => {
  saving.value = true
  try {
    const res = await $fetch<MaskedEmailSenderStatus>('/api/admin/email-config', {
      method: 'PUT',
      body: {
        senderName: form.value.senderName,
        senderEmail: form.value.senderEmail,
        recipientEmail: form.value.recipientEmail,
        secret: form.value.secret,
      },
    })
    applyStatus(res)
    emit('toast', {
      type: 'ok',
      text: 'Konfigurasi Resend berhasil disimpan. Silakan klik "Kirim Email Tes ke Inbox" untuk menguji pengiriman.',
    })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string; message?: string }
    emit('toast', {
      type: 'err',
      text: fetchErr.data?.statusMessage || fetchErr.statusMessage || fetchErr.message || 'Gagal menyimpan konfigurasi email.',
    })
  } finally {
    saving.value = false
  }
}

const handleSendTestEmail = async () => {
  testing.value = true
  try {
    const res = await $fetch<{ ok: boolean; recipient: string; messageId: string }>(
      '/api/admin/email-test',
      {
        method: 'POST',
        body: {
          senderName: form.value.senderName,
          senderEmail: form.value.senderEmail,
          recipientEmail: form.value.recipientEmail,
          secret: form.value.secret,
        },
      },
    )
    emit('toast', {
      type: 'ok',
      text: `Email tes terkirim ke ${res.recipient}! Cek inbox Gmail Anda.`,
    })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string; message?: string }
    emit('toast', {
      type: 'err',
      text: fetchErr.data?.statusMessage || fetchErr.statusMessage || fetchErr.message || 'Gagal mengirim email tes.',
    })
  } finally {
    testing.value = false
  }
}

const handleClearEmailConfig = async () => {
  if (!window.confirm('Hapus override pengaturan email di CMS (kembali memakai .env RESEND_API_KEY)?')) return
  clearing.value = true
  try {
    const res = await $fetch<MaskedEmailSenderStatus>('/api/admin/email-config', {
      method: 'DELETE',
    })
    applyStatus(res)
    emit('toast', {
      type: 'ok',
      text: 'Override pengaturan email di CMS berhasil dihapus.',
    })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    emit('toast', {
      type: 'err',
      text: fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Gagal menghapus konfigurasi email.',
    })
  } finally {
    clearing.value = false
  }
}

const effectiveRecipientPreview = computed(
  () => form.value.recipientEmail.trim() || props.profileEmail || '-',
)

onMounted(() => {
  loadEmailConfig()
})
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-12">
    <!-- Left Column: Resend Configuration & Test -->
    <div class="space-y-5 lg:col-span-7">
      <div class="card-surface rounded-2xl p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3 hairline-b pb-4">
          <div class="flex items-center gap-2.5">
            <span
              class="flex h-9 w-9 items-center justify-center rounded-xl"
              style="background-color: var(--acc-soft); color: var(--acc)"
            >
              <Mail class="h-4 w-4" />
            </span>
            <div>
              <h2 class="text-base font-semibold">Email Sender (Resend → Inbox Gmail)</h2>
              <p class="text-xs" style="color: var(--fg-muted)">
                Pesan dari form kontak portfolio dikirim otomatis via Resend API ke inbox Gmail Anda.
              </p>
            </div>
          </div>

          <span
            class="rounded-full px-2.5 py-1 font-mono-tech text-[10px] font-semibold"
            :style="{
              backgroundColor: status.configured ? 'rgba(5,150,105,0.12)' : 'rgba(217,119,6,0.14)',
              color: status.configured ? 'var(--emerald)' : '#D97706',
              border: `1px solid ${status.configured ? 'rgba(5,150,105,0.35)' : 'rgba(217,119,6,0.35)'}`,
            }"
          >
            {{
              status.configured
                ? `Aktif (Resend · ${status.source === 'admin' ? 'CMS' : 'ENV'})`
                : 'RESEND_API_KEY Belum Disetel'
            }}
          </span>
        </div>

        <div v-if="loading" class="py-10 text-center font-mono-tech text-xs" style="color: var(--fg-muted)">
          Memuat status email sender...
        </div>

        <form v-else class="mt-5 space-y-4" @submit.prevent="handleSaveEmailConfig">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
                Nama Pengirim (Sender Name)
              </label>
              <input
                v-model="form.senderName"
                type="text"
                placeholder="Nadia Portfolio"
                class="h-10 w-full rounded-xl px-3 text-sm"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              />
            </div>

            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
                Sender Email (Default onboarding@resend.dev)
              </label>
              <input
                v-model="form.senderEmail"
                type="email"
                placeholder="onboarding@resend.dev"
                class="h-10 w-full rounded-xl px-3 text-sm"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              />
            </div>
          </div>

          <div>
            <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
              Email Penerima / Inbox Gmail Tujuan (Opsional)
            </label>
            <input
              v-model="form.recipientEmail"
              type="email"
              :placeholder="`Default mengikuti Profil: ${profileEmail || 'email@gmail.com'}`"
              class="h-10 w-full rounded-xl px-3 text-sm"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            />
            <p class="mt-1 text-[11px]" style="color: var(--fg-muted)">
              Pesan masuk dikirim ke: <strong class="font-mono-tech">{{ effectiveRecipientPreview }}</strong> (dengan Reply-To otomatis ke email pengirim).
            </p>
          </div>

          <div>
            <div class="mb-1 flex items-center justify-between gap-2">
              <label class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
                Resend API Key (Opsional jika sudah di .env)
              </label>
              <span
                v-if="status.hasSecret"
                class="inline-flex items-center gap-1 font-mono-tech text-[10px]"
                style="color: var(--emerald)"
              >
                <KeyRound class="h-3 w-3" />
                <span>{{ status.source === 'env' ? `Dari .env (${status.maskedSecret})` : `Tersimpan (${status.maskedSecret})` }}</span>
              </span>
            </div>
            <input
              v-model="form.secret"
              type="password"
              autocomplete="new-password"
              :placeholder="
                status.hasSecret
                  ? 'Biarkan kosong untuk tetap memakai RESEND_API_KEY yang aktif'
                  : 're_xxxxxxxxxxxxx'
              "
              class="h-10 w-full rounded-xl px-3 font-mono-tech text-xs"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            />
          </div>

          <div
            v-if="!persistentStorage"
            class="flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-xs"
            style="background-color: rgba(217,119,6,0.12); border: 1px solid rgba(217,119,6,0.35)"
          >
            <AlertTriangle class="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <span>
              Storage cloud belum terhubung di Vercel — cukup setel <code class="font-mono-tech">RESEND_API_KEY</code> di Vercel Environment Variables.
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="submit"
              :disabled="saving"
              class="pill-solid h-10 cursor-pointer px-5 font-mono-tech text-[11px] font-semibold uppercase disabled:opacity-60"
            >
              <Save class="h-3.5 w-3.5" />
              <span>{{ saving ? 'Menyimpan...' : 'Simpan Override CMS' }}</span>
            </button>

            <button
              type="button"
              :disabled="testing"
              class="pill-outline h-10 cursor-pointer px-4 font-mono-tech text-[11px] font-semibold uppercase disabled:opacity-60"
              @click="handleSendTestEmail"
            >
              <Send class="h-3.5 w-3.5" />
              <span>{{ testing ? 'Mengirim Tes...' : 'Kirim Email Tes ke Inbox' }}</span>
            </button>

            <button
              v-if="status.source === 'admin'"
              type="button"
              :disabled="clearing"
              class="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-3.5 font-mono-tech text-[11px] font-semibold uppercase text-rose-500 transition-opacity hover:opacity-80"
              style="border: 1px solid rgba(225,29,72,0.35)"
              @click="handleClearEmailConfig"
            >
              <Trash2 class="h-3.5 w-3.5" />
              <span>Reset ke .env</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Right Column: Resend Setup Guide -->
    <div class="space-y-5 lg:col-span-5">
      <div class="card-surface space-y-3 rounded-2xl p-5 sm:p-6">
        <div class="flex items-center gap-2">
          <CheckCircle2 class="h-4 w-4" style="color: var(--acc)" />
          <h3 class="text-sm font-semibold">Setup Cukup 1 Baris di .env / Vercel</h3>
        </div>
        <p class="text-xs leading-relaxed" style="color: var(--fg-muted)">
          Tambahkan <code class="font-mono-tech">RESEND_API_KEY</code> pada file <code class="font-mono-tech">.env</code> lokal atau Vercel Environment Variables:
        </p>
        <pre class="overflow-x-auto rounded-xl p-3 font-mono-tech text-[11px] leading-relaxed" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">RESEND_API_KEY=re_xxxxxxxxxxxxxxxxx</pre>
        <p class="text-[11px]" style="color: var(--fg-muted)">
          Status <code class="font-mono-tech">.env</code> saat ini:
          <strong class="font-mono-tech">{{ status.envConfigured ? 'Aktif (RESEND_API_KEY terdeteksi)' : 'Belum disetel' }}</strong>
        </p>
      </div>

      <div class="card-surface space-y-2.5 rounded-2xl p-5 sm:p-6">
        <h3 class="text-sm font-semibold">Catatan Pengiriman Resend</h3>
        <ul class="list-disc space-y-1.5 pl-4 text-xs leading-relaxed" style="color: var(--fg-muted)">
          <li>Secara default email dikirim dari <code class="font-mono-tech">onboarding@resend.dev</code> menuju email Profil (<code class="font-mono-tech">{{ profileEmail || 'email@gmail.com' }}</code>).</li>
          <li>Selama belum memakai domain sendiri yang terverifikasi di Resend, pastikan email akun Resend Anda sama dengan email penerima (<code class="font-mono-tech">{{ effectiveRecipientPreview }}</code>).</li>
        </ul>
      </div>
    </div>
  </div>
</template>
