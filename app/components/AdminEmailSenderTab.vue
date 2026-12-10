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
import type { EmailProvider, MaskedEmailSenderStatus } from '~~/server/utils/emailSender'

const props = defineProps<{
  profileEmail: string
  displayName: string
  persistentStorage: boolean
}>()

const emit = defineEmits<{
  toast: [payload: { type: 'ok' | 'err'; text: string }]
}>()

const providerOptions: { value: EmailProvider; label: string }[] = [
  { value: 'gmail', label: 'Gmail SMTP (App Password — Rekomendasi)' },
  { value: 'smtp', label: 'Custom SMTP (Brevo / Zoho / Hosting)' },
  { value: 'resend', label: 'Resend HTTP API' },
]

const loading = ref(true)
const saving = ref(false)
const testing = ref(false)
const clearing = ref(false)

const status = ref<MaskedEmailSenderStatus>({
  configured: false,
  source: 'none',
  provider: 'gmail',
  senderName: 'Portfolio Contact',
  senderEmail: '',
  recipientEmail: '',
  effectiveRecipientEmail: props.profileEmail,
  smtpHost: 'smtp.gmail.com',
  smtpPort: 465,
  smtpSecure: true,
  smtpUser: '',
  hasSecret: false,
  maskedSecret: '',
  envConfigured: false,
  envProvider: null,
  updatedAt: null,
})

const form = ref({
  provider: 'gmail' as EmailProvider,
  senderName: `${props.displayName || 'Portfolio'} Contact`,
  senderEmail: '',
  recipientEmail: '',
  smtpHost: 'smtp.gmail.com',
  smtpPort: 465,
  smtpSecure: true,
  smtpUser: '',
  secret: '',
})

const applyStatus = (res: MaskedEmailSenderStatus) => {
  status.value = res
  form.value = {
    provider: res.provider,
    senderName: res.senderName || `${props.displayName || 'Portfolio'} Contact`,
    senderEmail: res.senderEmail || '',
    recipientEmail: res.recipientEmail || '',
    smtpHost: res.smtpHost || (res.provider === 'gmail' ? 'smtp.gmail.com' : ''),
    smtpPort: res.smtpPort || (res.provider === 'gmail' ? 465 : 587),
    smtpSecure: res.smtpSecure,
    smtpUser: res.smtpUser || '',
    secret: '',
  }
}

const handleProviderChange = (next: EmailProvider) => {
  if (next === 'resend' && !form.value.senderEmail.trim()) {
    form.value.senderEmail = 'onboarding@resend.dev'
  } else if (next !== 'resend' && form.value.senderEmail.trim() === 'onboarding@resend.dev') {
    form.value.senderEmail = ''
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
        provider: form.value.provider,
        senderName: form.value.senderName,
        senderEmail: form.value.senderEmail,
        recipientEmail: form.value.recipientEmail,
        smtpHost: form.value.smtpHost,
        smtpPort: form.value.smtpPort,
        smtpSecure: form.value.smtpSecure,
        smtpUser: form.value.smtpUser,
        secret: form.value.secret,
      },
    })
    applyStatus(res)
    emit('toast', {
      type: 'ok',
      text: 'Konfigurasi Sender Email berhasil disimpan. Silakan klik "Kirim Email Tes" untuk memastikan masuk ke inbox Gmail.',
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
          provider: form.value.provider,
          senderName: form.value.senderName,
          senderEmail: form.value.senderEmail,
          recipientEmail: form.value.recipientEmail,
          smtpHost: form.value.smtpHost,
          smtpPort: form.value.smtpPort,
          smtpSecure: form.value.smtpSecure,
          smtpUser: form.value.smtpUser,
          secret: form.value.secret,
        },
      },
    )
    emit('toast', {
      type: 'ok',
      text: `Email tes terkirim ke ${res.recipient}! Cek inbox Gmail (atau folder Spam/Promotions jika baru pertama kali).`,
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
  if (!window.confirm('Hapus konfigurasi Sender Email yang tersimpan di CMS?')) return
  clearing.value = true
  try {
    const res = await $fetch<MaskedEmailSenderStatus>('/api/admin/email-config', {
      method: 'DELETE',
    })
    applyStatus(res)
    emit('toast', {
      type: 'ok',
      text: 'Konfigurasi Sender Email di CMS berhasil dihapus.',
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
  () => form.value.recipientEmail.trim() || props.profileEmail || form.value.senderEmail || '-',
)

const secretLabel = computed(() => {
  if (form.value.provider === 'gmail') return 'Gmail App Password (16 Karakter)'
  if (form.value.provider === 'resend') return 'Resend API Key'
  return 'SMTP Password (Opsional jika tanpa auth)'
})

onMounted(() => {
  loadEmailConfig()
})
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-12">
    <!-- Left Column: Configuration Form -->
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
              <h2 class="text-base font-semibold">Konfigurasi Sender Email → Inbox Gmail</h2>
              <p class="text-xs" style="color: var(--fg-muted)">
                Pesan dari form kontak portfolio akan dikirim langsung ke inbox Gmail Anda.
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
                ? `Aktif (${status.provider.toUpperCase()} · ${status.source === 'admin' ? 'CMS' : 'ENV'})`
                : 'Belum Dikonfigurasi'
            }}
          </span>
        </div>

        <div v-if="loading" class="py-10 text-center font-mono-tech text-xs" style="color: var(--fg-muted)">
          Memuat pengaturan email sender...
        </div>

        <form v-else class="mt-5 space-y-4" @submit.prevent="handleSaveEmailConfig">
          <div>
            <label class="mb-1.5 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
              Layanan Pengirim (Provider)
            </label>
            <AdminSelect v-model="form.provider" :options="providerOptions" @change="handleProviderChange" />
          </div>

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
                Sender Email {{ form.provider === 'gmail' ? '(Akun Gmail Pengirim)' : form.provider === 'resend' ? '(Default onboarding@resend.dev)' : '' }}
              </label>
              <input
                v-model="form.senderEmail"
                type="email"
                :required="form.provider !== 'resend'"
                :placeholder="form.provider === 'resend' ? 'onboarding@resend.dev' : 'sender.anda@gmail.com'"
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
              Pesan masuk akan dikirim ke: <strong class="font-mono-tech">{{ effectiveRecipientPreview }}</strong> (dengan Reply-To otomatis ke email pengunjung).
            </p>
          </div>

          <!-- Custom SMTP Fields -->
          <div v-if="form.provider === 'smtp'" class="grid gap-3 rounded-xl p-4 sm:grid-cols-3" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
            <div class="sm:col-span-2">
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">SMTP Host</label>
              <input
                v-model="form.smtpHost"
                type="text"
                placeholder="smtp-relay.brevo.com"
                class="h-9 w-full rounded-lg px-2.5 text-xs"
                style="background-color: var(--bg-card); border: 1px solid var(--border)"
              />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Port</label>
              <input
                v-model.number="form.smtpPort"
                type="number"
                min="1"
                max="65535"
                class="h-9 w-full rounded-lg px-2.5 font-mono-tech text-xs"
                style="background-color: var(--bg-card); border: 1px solid var(--border)"
              />
            </div>
            <div class="sm:col-span-2">
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">SMTP Username</label>
              <input
                v-model="form.smtpUser"
                type="text"
                placeholder="Kosongkan jika sama dengan Sender Email"
                class="h-9 w-full rounded-lg px-2.5 text-xs"
                style="background-color: var(--bg-card); border: 1px solid var(--border)"
              />
            </div>
            <label class="flex cursor-pointer items-center gap-2 pt-5 text-xs">
              <input v-model="form.smtpSecure" type="checkbox" class="h-3.5 w-3.5 accent-blue-600" />
              <span>SSL/TLS (Port 465)</span>
            </label>
          </div>

          <!-- Secret / App Password -->
          <div>
            <div class="mb-1 flex items-center justify-between gap-2">
              <label class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
                {{ secretLabel }}
              </label>
              <span
                v-if="status.hasSecret"
                class="inline-flex items-center gap-1 font-mono-tech text-[10px]"
                style="color: var(--emerald)"
              >
                <KeyRound class="h-3 w-3" />
                <span>Tersimpan ({{ status.maskedSecret }})</span>
              </span>
            </div>
            <input
              v-model="form.secret"
              type="password"
              autocomplete="new-password"
              :placeholder="
                status.hasSecret
                  ? 'Biarkan kosong jika tidak ingin mengubah password/key tersimpan'
                  : form.provider === 'gmail'
                    ? 'Contoh: abcd efgh ijkl mnop'
                    : form.provider === 'resend'
                      ? 're_xxxxxxxxxxxxx'
                      : 'Masukkan SMTP password'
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
              Storage cloud belum terhubung di Vercel — tombol Simpan membutuhkan KV/Supabase, atau atur via Environment Variables Vercel (lihat panduan di kanan).
            </span>
          </div>

          <div class="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="submit"
              :disabled="saving"
              class="pill-solid h-10 cursor-pointer px-5 font-mono-tech text-[11px] font-semibold uppercase disabled:opacity-60"
            >
              <Save class="h-3.5 w-3.5" />
              <span>{{ saving ? 'Menyimpan...' : 'Simpan Konfigurasi Email' }}</span>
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
              <span>Reset</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Right Column: Gmail App Password & Vercel Env Guide -->
    <div class="space-y-5 lg:col-span-5">
      <div class="card-surface space-y-4 rounded-2xl p-5 sm:p-6">
        <div class="flex items-center gap-2">
          <CheckCircle2 class="h-4 w-4" style="color: var(--acc)" />
          <h3 class="text-sm font-semibold">Cara Setup Gmail Sender (Gratis)</h3>
        </div>
        <ol class="list-decimal space-y-2 pl-4 text-xs leading-relaxed" style="color: var(--fg-muted)">
          <li>Buka <strong>Google Account → Security</strong> (<code class="font-mono-tech">myaccount.google.com/security</code>) pada akun Gmail yang ingin dipakai sebagai pengirim.</li>
          <li>Pastikan fitur <strong>2-Step Verification</strong> sudah aktif.</li>
          <li>Cari menu <strong>App passwords</strong>, buat password baru (beri nama misalnya <em>Portfolio Sender</em>), lalu salin <strong>16 karakter</strong> sandi aplikasi tersebut.</li>
          <li>Masukkan email Gmail Anda di kolom <strong>Sender Email</strong>, tempel 16-karakter tersebut di <strong>Gmail App Password</strong>, klik <strong>Simpan Konfigurasi Email</strong>, lalu uji dengan <strong>Kirim Email Tes ke Inbox</strong>.</li>
        </ol>
      </div>

      <div class="card-surface space-y-3 rounded-2xl p-5 sm:p-6">
        <h3 class="text-sm font-semibold">Alternatif via Environment Variables (.env / Vercel)</h3>
        <p class="text-xs leading-relaxed" style="color: var(--fg-muted)">
          <strong>Paling praktis (Resend):</strong> cukup pasang 1 baris <code class="font-mono-tech">RESEND_API_KEY</code> di <code class="font-mono-tech">.env</code> atau Vercel Environment Variables — otomatis mengirim dari <code class="font-mono-tech">onboarding@resend.dev</code> ke email profil (<code class="font-mono-tech">{{ profileEmail || 'email@gmail.com' }}</code>):
        </p>
        <pre class="overflow-x-auto rounded-xl p-3 font-mono-tech text-[11px] leading-relaxed" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">RESEND_API_KEY=re_xxxxxxxxxxxxxxxxx</pre>
        <p class="text-xs leading-relaxed" style="color: var(--fg-muted)">
          Atau gunakan Gmail SMTP langsung di <code class="font-mono-tech">.env</code>:
        </p>
        <pre class="overflow-x-auto rounded-xl p-3 font-mono-tech text-[11px] leading-relaxed" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">GMAIL_USER=sender@gmail.com
GMAIL_APP_PASSWORD=abcdefghijklmnop
MAIL_TO={{ profileEmail || 'inbox.tujuan@gmail.com' }}</pre>
        <p class="text-[11px]" style="color: var(--fg-muted)">
          Status Env saat ini:
          <strong class="font-mono-tech">{{ status.envConfigured ? `Terdeteksi (${status.envProvider})` : 'Tidak disetel' }}</strong>
        </p>
      </div>
    </div>
  </div>
</template>
