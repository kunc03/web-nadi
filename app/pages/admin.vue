<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  Save,
  LogOut,
  ArrowLeft,
  ArrowUpRight,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Upload,
  Download,
  RotateCcw,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Database,
  Briefcase,
  User,
  Layers,
  SlidersHorizontal,
  HardDrive,
  Sparkles,
  Mail,
} from 'lucide-vue-next'
import {
  deepClone,
  getSafeCvHref,
  getSafeImageSrc,
  getCvDownloadName,
  isDirectCvFile,
  type PortfolioBundle,
  type ProjectCase,
  type ProjectCategory,
  type ProjectPreviewKind,
  type Theme,
  type Locale,
  type LedgerEntry,
} from '~/data/portfolio'
import { usePortfolioState, type CmsMetaState } from '~/composables/usePortfolioState'

const {
  content,
  cmsMeta,
  applyPortfolioResponse,
  theme,
  toggleTheme,
} = usePortfolioState()

interface AdminSessionStatus {
  authenticated: boolean
  configured: boolean
  mode: 'env' | 'local-dev' | 'unconfigured'
  canSetupLocal: boolean
  aiCvAvailable?: boolean
  storage: {
    provider: string
    persistent: boolean
    vercel: boolean
  }
}

type AdminTabId = 'profile' | 'projects' | 'about' | 'skills' | 'settings' | 'email' | 'storage'

const session = ref<AdminSessionStatus>({
  authenticated: false,
  configured: false,
  mode: 'unconfigured',
  canSetupLocal: false,
  aiCvAvailable: false,
  storage: {
    provider: cmsMeta.value.provider,
    persistent: cmsMeta.value.persistent,
    vercel: cmsMeta.value.vercel,
  },
})

const loadingSession = ref(true)
const passwordInput = ref('')
const confirmPasswordInput = ref('')
const authError = ref('')
const authSubmitting = ref(false)

const activeTab = ref<AdminTabId>('profile')
const draft = ref<PortfolioBundle>(deepClone(content.value))
const selectedProjectIdx = ref(0)
const saving = ref(false)
const resetting = ref(false)
const toastMessage = ref<{ type: 'ok' | 'err'; text: string } | null>(null)
const dirty = ref(false)
const showCvImportModal = ref(false)
const newRoleEnInput = ref('')
const newRoleIdInput = ref('')

const tabs: { id: AdminTabId; label: string; icon: unknown }[] = [
  { id: 'profile', label: 'Profil & Hero', icon: User },
  { id: 'projects', label: 'Proyek', icon: Briefcase },
  { id: 'about', label: 'Tentang & Pengalaman', icon: Layers },
  { id: 'skills', label: 'Keahlian & Tools', icon: Database },
  { id: 'settings', label: 'Tampilan & Teks Seksi', icon: SlidersHorizontal },
  { id: 'email', label: 'Email Sender', icon: Mail },
  { id: 'storage', label: 'Storage & Backup', icon: HardDrive },
]

const categoryOptions: { value: Exclude<ProjectCategory, 'all'>; label: string }[] = [
  { value: 'pm-systems', label: 'PM & Systems' },
  { value: 'iot-mobile', label: 'IoT & Mobile' },
  { value: 'data-ml', label: 'Data & ML' },
]

const previewOptions: { value: ProjectPreviewKind; label: string }[] = [
  { value: 'generic', label: 'Custom Metrics Card (Otomatis)' },
  { value: 'gacha', label: 'Template Gacha & Event Spin (Samaran)' },
  { value: 'ecommerce', label: 'Template E-Commerce & Stripe (Samaran)' },
  { value: 'nfc-venue', label: 'Template Venue Check-In NFC & Skor (Samaran)' },
  { value: 'recruitment', label: 'Template Multi-Portal Rekrutmen (Samaran)' },
  { value: 'ocr-exam', label: 'Template Sertifikasi & ID-OCR (Samaran)' },
  { value: 'tax-analytics', label: 'Template Tax-Refund QR & Analitik (Samaran)' },
  { value: 'pugo', label: 'Template PUGO SPL' },
  { value: 'aquasense', label: 'Template AquaSense IoT' },
  { value: 'beautybank', label: 'Template BeautyBank' },
  { value: 'aqi', label: 'Template Jakarta AQI' },
  { value: 'diabetes', label: 'Template Diabetes SVM' },
]

const themeOptions: { value: Theme; label: string }[] = [
  { value: 'daylight', label: 'Gallery Light (Off-white)' },
  { value: 'vibrant', label: 'Obsidian Dark' },
]

const localeOptions: { value: Locale; label: string }[] = [
  { value: 'en', label: 'English (EN)' },
  { value: 'id', label: 'Bahasa Indonesia (ID)' },
]

const markDirty = () => {
  dirty.value = true
}

const showToast = (type: 'ok' | 'err', text: string) => {
  toastMessage.value = { type, text }
  setTimeout(() => {
    toastMessage.value = null
  }, 4200)
}

const loadSessionAndPortfolio = async () => {
  loadingSession.value = true
  try {
    const [sessRes, portRes] = await Promise.all([
      $fetch<AdminSessionStatus>('/api/admin/session'),
      $fetch<{ content: PortfolioBundle; meta: CmsMetaState }>('/api/portfolio'),
    ])
    session.value = sessRes
    applyPortfolioResponse(portRes)
    draft.value = deepClone(portRes.content)
    dirty.value = false
  } catch (err) {
    authError.value = err instanceof Error ? err.message : 'Gagal memuat status admin.'
  } finally {
    loadingSession.value = false
  }
}

const handleSetupPassword = async () => {
  authError.value = ''
  if (passwordInput.value.trim().length < 4) {
    authError.value = 'Password minimal 4 karakter.'
    return
  }
  if (passwordInput.value !== confirmPasswordInput.value) {
    authError.value = 'Konfirmasi password tidak cocok.'
    return
  }
  authSubmitting.value = true
  try {
    await $fetch('/api/admin/setup', {
      method: 'POST',
      body: { password: passwordInput.value },
    })
    passwordInput.value = ''
    confirmPasswordInput.value = ''
    await loadSessionAndPortfolio()
    showToast('ok', 'Password admin lokal tersimpan dan siap digunakan.')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    authError.value = fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Gagal setup password.'
  } finally {
    authSubmitting.value = false
  }
}

const handleLogin = async () => {
  authError.value = ''
  authSubmitting.value = true
  try {
    await $fetch('/api/admin/login', {
      method: 'POST',
      body: { password: passwordInput.value },
    })
    passwordInput.value = ''
    await loadSessionAndPortfolio()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    authError.value = fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Password salah.'
  } finally {
    authSubmitting.value = false
  }
}

const handleLogout = async () => {
  await $fetch('/api/admin/logout', { method: 'POST' })
  session.value.authenticated = false
}

const handleSave = async () => {
  saving.value = true
  try {
    const res = await $fetch<{ content: PortfolioBundle; meta: CmsMetaState }>('/api/portfolio', {
      method: 'PUT',
      body: draft.value,
    })
    applyPortfolioResponse(res)
    draft.value = deepClone(res.content)
    dirty.value = false
    showToast('ok', 'Perubahan tersimpan dan langsung live di portfolio!')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string; message?: string }
    showToast(
      'err',
      fetchErr.data?.statusMessage || fetchErr.statusMessage || fetchErr.message || 'Gagal menyimpan perubahan.',
    )
  } finally {
    saving.value = false
  }
}

const handleReset = async () => {
  if (!window.confirm('Reset semua data kembali ke bawaan default? Perubahan kustom akan dihapus.')) return
  resetting.value = true
  try {
    const res = await $fetch<{ content: PortfolioBundle; meta: CmsMetaState }>('/api/portfolio/reset', {
      method: 'POST',
    })
    applyPortfolioResponse(res)
    draft.value = deepClone(res.content)
    selectedProjectIdx.value = 0
    dirty.value = false
    showToast('ok', 'Portfolio berhasil dikembalikan ke data default.')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    showToast('err', fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Gagal mereset portfolio.')
  } finally {
    resetting.value = false
  }
}

// Shared Image Compression to Lightweight WebP Data URL
const compressImageFile = (
  file: File,
  maxDim: number,
  quality: number,
  onDone: (dataUrl: string) => void,
) => {
  const reader = new FileReader()
  reader.onload = () => {
    const img = new Image()
    img.onload = () => {
      let w = img.width
      let h = img.height
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w)
          w = maxDim
        } else {
          w = Math.round((w * maxDim) / h)
          h = maxDim
        }
      }
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.drawImage(img, 0, 0, w, h)
        onDone(canvas.toDataURL('image/webp', quality))
      }
    }
    img.src = String(reader.result)
  }
  reader.readAsDataURL(file)
}

const handlePortraitUpload = (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  compressImageFile(file, 760, 0.85, (dataUrl) => {
    draft.value.profile.portraitUrl = dataUrl
    markDirty()
    showToast('ok', 'Foto siap. Klik "Simpan Perubahan" untuk menerapkan.')
    input.value = ''
  })
}

const handleProjectImageUpload = (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  const proj = activeProject.value
  if (!file || !proj) return
  compressImageFile(file, 1120, 0.82, (dataUrl) => {
    proj.imageUrl = dataUrl
    markDirty()
    showToast('ok', 'Gambar proyek siap. Klik "Simpan Perubahan" untuk menerapkan.')
    input.value = ''
  })
}

const draftCvHref = computed(() => getSafeCvHref(draft.value.profile.cvUrl))
const draftCvDownloadName = computed(() => getCvDownloadName(draft.value.profile))
const draftCvIsDirect = computed(() => isDirectCvFile(draftCvHref.value))
const draftCvHasInvalidUrl = computed(
  () => draft.value.profile.cvUrl.trim().length > 0 && !draftCvHref.value,
)

const handleCvUpload = (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
  if (!isPdf) {
    showToast('err', 'Format file harus PDF (.pdf).')
    input.value = ''
    return
  }

  if (file.size > 1_200_000) {
    showToast(
      'err',
      'File PDF maksimal 1,2 MB untuk upload langsung. Untuk file lebih besar, masukkan URL Google Drive / PDF.',
    )
    input.value = ''
    return
  }

  const reader = new FileReader()
  reader.onload = () => {
    draft.value.profile.cvUrl = String(reader.result)
    draft.value.profile.cvFileName = file.name
    markDirty()
    showToast('ok', 'File CV siap. Klik "Simpan Perubahan" untuk menerapkan.')
    input.value = ''
  }
  reader.readAsDataURL(file)
}

const clearCv = () => {
  draft.value.profile.cvUrl = ''
  draft.value.profile.cvFileName = ''
  markDirty()
}

// Rotating Roles Helpers
const addRole = (lang: 'en' | 'id') => {
  const val = (lang === 'en' ? newRoleEnInput.value : newRoleIdInput.value).trim()
  if (!val) return
  draft.value.profile.rotatingRoles[lang].push(val)
  if (lang === 'en') newRoleEnInput.value = ''
  else newRoleIdInput.value = ''
  markDirty()
}

const removeRole = (lang: 'en' | 'id', idx: number) => {
  if (draft.value.profile.rotatingRoles[lang].length <= 1) return
  draft.value.profile.rotatingRoles[lang].splice(idx, 1)
  markDirty()
}

// Projects CRUD
const activeProject = computed<ProjectCase | undefined>(
  () => draft.value.projects[selectedProjectIdx.value] ?? draft.value.projects[0],
)
const activeProjectImageSrc = computed(() => getSafeImageSrc(activeProject.value?.imageUrl))
const activeProjectHasInvalidImageUrl = computed(
  () => Boolean(activeProject.value?.imageUrl?.trim()) && !activeProjectImageSrc.value,
)

const addProject = () => {
  const nextNum = String(draft.value.projects.length + 1).padStart(2, '0')
  const newItem: ProjectCase = {
    id: `project-${Date.now()}`,
    number: nextNum,
    category: 'pm-systems',
    preview: 'generic',
    accentHex: '#2563EB',
    title: 'New Case Study',
    subtitle: { en: 'Project subtitle & organization', id: 'Subjudul proyek & organisasi' },
    role: { en: 'Project Manager & System Analyst', id: 'Project Manager & System Analyst' },
    contextTag: { en: 'Product · Systems', id: 'Produk · Sistem' },
    impactBadge: { en: 'Key Outcome', id: 'Dampak Utama' },
    overview: {
      en: 'Summarize the problem solved, methodology used, and measurable result.',
      id: 'Ringkas masalah yang diselesaikan, metodologi, serta hasil terukurnya.',
    },
    highlightsTitle: { en: 'Key Contributions', id: 'Kontribusi Utama' },
    highlights: {
      en: ['Led stakeholder discovery and system requirements specification.'],
      id: ['Memimpin analisis kebutuhan stakeholder dan spesifikasi sistem.'],
    },
    metrics: [
      { label: { en: 'Methodology', id: 'Metodologi' }, value: 'Agile / Kanban' },
      { label: { en: 'Architecture', id: 'Arsitektur' }, value: 'ERD + SQL' },
      { label: { en: 'Outcome', id: 'Hasil' }, value: 'Deployed' },
    ],
    stack: ['Jira', 'Figma', 'SQL'],
    imageUrl: '',
    externalUrl: '',
    externalLabel: '',
  }
  draft.value.projects.push(newItem)
  selectedProjectIdx.value = draft.value.projects.length - 1
  markDirty()
}

const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1) => {
  const target = idx + dir
  if (target < 0 || target >= arr.length) return
  const [removed] = arr.splice(idx, 1)
  if (removed !== undefined) {
    arr.splice(target, 0, removed)
    markDirty()
  }
}

const moveProject = (idx: number, dir: -1 | 1) => {
  moveItem(draft.value.projects, idx, dir)
  selectedProjectIdx.value = Math.max(0, Math.min(draft.value.projects.length - 1, idx + dir))
}

const deleteProject = (idx: number) => {
  if (draft.value.projects.length <= 1) {
    showToast('err', 'Minimal harus ada 1 proyek di portfolio.')
    return
  }
  draft.value.projects.splice(idx, 1)
  selectedProjectIdx.value = Math.max(0, selectedProjectIdx.value - 1)
  markDirty()
}

const parseStackInput = (proj: ProjectCase, raw: string) => {
  proj.stack = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  markDirty()
}

const handleImportProjectsFromCv = ({
  projects: imported,
  replaceExisting,
}: {
  projects: ProjectCase[]
  replaceExisting: boolean
}) => {
  if (!imported.length) return

  const existingIds = new Set(replaceExisting ? [] : draft.value.projects.map((p) => p.id))
  const startIndex = replaceExisting ? 0 : draft.value.projects.length
  const stamp = Date.now()

  const normalized = imported.map((item, idx) => {
    const cloned = deepClone(item)
    let candidateId = cloned.id || `cv-project-${stamp}-${idx + 1}`
    if (existingIds.has(candidateId)) {
      candidateId = `${candidateId}-${stamp}-${idx + 1}`
    }
    existingIds.add(candidateId)
    cloned.id = candidateId
    cloned.number = String(startIndex + idx + 1).padStart(2, '0')
    return cloned
  })

  if (replaceExisting) {
    draft.value.projects = normalized
    selectedProjectIdx.value = 0
  } else {
    const firstNewIdx = draft.value.projects.length
    draft.value.projects.push(...normalized)
    selectedProjectIdx.value = firstNewIdx
  }

  showCvImportModal.value = false
  markDirty()
  showToast(
    'ok',
    `${normalized.length} proyek dari CV ditambahkan ke draft. Klik "Simpan Perubahan" untuk menerbitkan.`,
  )
}

// Experience Ledger CRUD
const addExperience = () => {
  const entry: LedgerEntry = {
    id: `exp-${Date.now()}`,
    title: { en: 'New Role / Achievement', id: 'Peran / Pencapaian Baru' },
    place: 'Company / University',
    badge: '2026',
    colorHex: '#2563EB',
  }
  draft.value.experienceLedger.push(entry)
  markDirty()
}

// Export & Import JSON Backup
const exportJson = () => {
  const blob = new Blob([JSON.stringify(draft.value, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `nadia-portfolio-cms-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const importJson = (e: Event) => {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result)) as PortfolioBundle
      if (!parsed.profile || !parsed.projects) {
        throw new Error('Format JSON tidak cocok dengan struktur portfolio.')
      }
      draft.value = parsed
      dirty.value = true
      showToast('ok', 'JSON berhasil dimuat ke editor. Klik "Simpan Perubahan" untuk menerapkan.')
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'File JSON tidak valid.')
    }
  }
  reader.readAsText(file)
}

onMounted(() => {
  loadSessionAndPortfolio()
})
</script>

<template>
  <div class="min-h-screen w-full pb-20" style="background-color: var(--bg); color: var(--fg)">
    <!-- Top Sticky Admin Header -->
    <header
      class="sticky top-0 z-40 hairline-b backdrop-blur-xl"
      style="background-color: var(--bg-glass)"
    >
      <div class="container-gallery flex min-h-16 flex-wrap items-center justify-between gap-3 py-2.5 sm:py-0">
        <div class="flex items-center gap-3">
          <NuxtLink
            to="/"
            class="pill-outline h-8 px-3 font-mono-tech text-[10.5px] font-semibold uppercase"
          >
            <ArrowLeft class="h-3.5 w-3.5" />
            <span>Portfolio</span>
          </NuxtLink>

          <div class="flex items-center gap-2">
            <span class="text-sm font-semibold tracking-tight">Admin CMS</span>
            <span
              class="hidden rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold sm:inline-block"
              :style="{
                backgroundColor: cmsMeta.persistent ? 'rgba(5,150,105,0.12)' : 'rgba(217,119,6,0.15)',
                color: cmsMeta.persistent ? 'var(--emerald)' : '#D97706',
              }"
            >
              {{ cmsMeta.provider }}
            </span>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <span
            v-if="session.authenticated && dirty"
            class="hidden rounded-full px-2.5 py-1 font-mono-tech text-[10px] font-semibold sm:inline-block"
            style="background-color: rgba(217,119,6,0.14); color: #D97706"
          >
            Belum disimpan
          </span>

          <button
            type="button"
            class="pill-outline h-8 px-3 font-mono-tech text-[10.5px] font-semibold uppercase"
            @click="toggleTheme"
          >
            {{ theme === 'daylight' ? 'Dark' : 'Light' }}
          </button>

          <template v-if="session.authenticated">
            <button
              type="button"
              :disabled="saving"
              class="pill-solid h-8 cursor-pointer px-4 font-mono-tech text-[10.5px] font-semibold uppercase disabled:opacity-60"
              @click="handleSave"
            >
              <Save class="h-3.5 w-3.5" />
              <span>{{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}</span>
            </button>

            <button
              type="button"
              class="pill-outline h-8 cursor-pointer px-3 font-mono-tech text-[10.5px] font-semibold uppercase"
              @click="handleLogout"
            >
              <LogOut class="h-3.5 w-3.5" />
              <span class="hidden sm:inline">Keluar</span>
            </button>
          </template>
        </div>
      </div>
    </header>

    <!-- Toast Feedback -->
    <div v-if="toastMessage" class="container-gallery pt-4">
      <div
        class="flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium"
        :style="{
          backgroundColor: toastMessage.type === 'ok' ? 'rgba(5,150,105,0.12)' : 'rgba(225,29,72,0.12)',
          border: `1px solid ${toastMessage.type === 'ok' ? 'rgba(5,150,105,0.35)' : 'rgba(225,29,72,0.35)'}`,
          color: toastMessage.type === 'ok' ? 'var(--emerald)' : '#E11D48',
        }"
      >
        <CheckCircle2 v-if="toastMessage.type === 'ok'" class="h-4 w-4 shrink-0" />
        <AlertTriangle v-else class="h-4 w-4 shrink-0" />
        <span>{{ toastMessage.text }}</span>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="loadingSession" class="container-gallery py-20 text-center font-mono-tech text-xs" style="color: var(--fg-muted)">
      Memuat Admin CMS...
    </div>

    <!-- Authentication Gate -->
    <div v-else-if="!session.authenticated" class="container-gallery flex min-h-[75vh] items-center justify-center py-12">
      <div class="card-surface w-full max-w-md rounded-2xl p-6 sm:p-8">
        <div class="flex items-center gap-2.5">
          <span
            class="flex h-9 w-9 items-center justify-center rounded-xl"
            style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
          >
            <Lock class="h-4 w-4" />
          </span>
          <div>
            <h1 class="text-lg font-semibold">Portfolio Admin CMS</h1>
            <p class="font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">
              Custom data secara dinamis tanpa deploy ulang
            </p>
          </div>
        </div>

        <!-- Case A: First-time setup in Local Dev -->
        <form v-if="!session.configured && session.canSetupLocal" class="mt-6 space-y-4" @submit.prevent="handleSetupPassword">
          <div class="rounded-xl p-3.5 text-xs leading-relaxed" style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg-muted)">
            Setup pertama di localhost: buat password admin lokal Anda (tersimpan aman dengan hash di <code class="font-mono-tech">.data/</code>, tidak masuk git).
          </div>
          <div>
            <label class="mb-1.5 block font-mono-tech text-[10.5px] uppercase" style="color: var(--fg-muted)">Password Baru</label>
            <input
              v-model="passwordInput"
              type="password"
              required
              minlength="4"
              placeholder="Minimal 4 karakter"
              class="h-10 w-full rounded-xl px-3.5 text-sm focus:outline-none"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
            />
          </div>
          <div>
            <label class="mb-1.5 block font-mono-tech text-[10.5px] uppercase" style="color: var(--fg-muted)">Ulangi Password</label>
            <input
              v-model="confirmPasswordInput"
              type="password"
              required
              minlength="4"
              placeholder="Konfirmasi password"
              class="h-10 w-full rounded-xl px-3.5 text-sm focus:outline-none"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
            />
          </div>
          <p v-if="authError" class="text-xs font-medium text-rose-500">{{ authError }}</p>
          <button type="submit" :disabled="authSubmitting" class="pill-solid h-11 w-full cursor-pointer font-mono-tech text-xs font-semibold uppercase">
            {{ authSubmitting ? 'Menyimpan...' : 'Buat Password & Masuk' }}
          </button>
        </form>

        <!-- Case B: Production (Vercel) missing ADMIN_PASSWORD env -->
        <div v-else-if="!session.configured" class="mt-6 space-y-3 text-xs leading-relaxed" style="color: var(--fg-muted)">
          <div class="rounded-xl p-4" style="background-color: rgba(217,119,6,0.12); border: 1px solid rgba(217,119,6,0.35); color: var(--fg)">
            <strong>ADMIN_PASSWORD belum disetel di server.</strong>
            <p class="mt-1.5" style="color: var(--fg-muted)">
              Buka Vercel Project Settings → Environment Variables, tambahkan <code class="font-mono-tech">ADMIN_PASSWORD</code> serta koneksi database <code class="font-mono-tech">KV_REST_API_URL</code> + <code class="font-mono-tech">KV_REST_API_TOKEN</code> (Upstash Redis), lalu redeploy 1 kali.
            </p>
          </div>
        </div>

        <!-- Case C: Normal Login -->
        <form v-else class="mt-6 space-y-4" @submit.prevent="handleLogin">
          <div>
            <label class="mb-1.5 block font-mono-tech text-[10.5px] uppercase" style="color: var(--fg-muted)">Password Admin</label>
            <input
              v-model="passwordInput"
              type="password"
              required
              placeholder="Masukkan password admin..."
              class="h-10 w-full rounded-xl px-3.5 text-sm focus:outline-none"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
            />
          </div>
          <p v-if="authError" class="text-xs font-medium text-rose-500">{{ authError }}</p>
          <button type="submit" :disabled="authSubmitting" class="pill-solid h-11 w-full cursor-pointer font-mono-tech text-xs font-semibold uppercase">
            {{ authSubmitting ? 'Memeriksa...' : 'Masuk ke Admin CMS' }}
          </button>
        </form>
      </div>
    </div>

    <!-- Main CMS Workspace -->
    <div v-else class="container-gallery pt-6">
      <!-- Warning if running on Vercel without Storage connected -->
      <div
        v-if="!session.storage.persistent"
        class="mb-6 flex flex-wrap items-start justify-between gap-3 rounded-2xl p-4 text-xs leading-relaxed"
        style="background-color: rgba(217,119,6,0.12); border: 1px solid rgba(217,119,6,0.35)"
      >
        <div>
          <strong class="font-semibold">Perhatian — Vercel Storage belum terhubung:</strong>
          <span style="color: var(--fg-muted)">
            Agar perubahan langsung tersimpan permanen di Vercel tanpa deploy ulang, hubungkan <strong>Upstash Redis / Vercel KV</strong> atau <strong>Supabase</strong> di Vercel Dashboard → Storage (cek tab <em>Storage &amp; Backup</em>).
          </span>
        </div>
        <button
          type="button"
          class="pill-outline h-8 px-3 font-mono-tech text-[10.5px] font-semibold uppercase"
          @click="activeTab = 'storage'"
        >
          Panduan Setup
        </button>
      </div>

      <!-- Tab Switcher Pills -->
      <div class="mb-6 flex flex-wrap gap-2">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          class="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-4 font-mono-tech text-[11px] font-semibold transition-colors"
          :style="{
            backgroundColor: activeTab === tab.id ? 'var(--fg)' : 'var(--bg-card)',
            color: activeTab === tab.id ? 'var(--bg)' : 'var(--fg-muted)',
            border: `1px solid ${activeTab === tab.id ? 'var(--fg)' : 'var(--border)'}`,
          }"
          @click="activeTab = tab.id"
        >
          <component :is="tab.icon" class="h-3.5 w-3.5" />
          <span>{{ tab.label }}</span>
        </button>
      </div>

      <!-- TAB 1: PROFILE & HERO -->
      <div v-if="activeTab === 'profile'" class="grid gap-6 lg:grid-cols-12">
        <div class="space-y-5 lg:col-span-8">
          <div class="card-surface rounded-2xl p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="text-base font-semibold">Identitas &amp; Kontak Utama</h2>
              <span class="font-mono-tech text-[10px]" style="color: var(--fg-muted)">Hero · Tentang · Kontak</span>
            </div>
            <div class="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Nama Lengkap</label>
                <input v-model="draft.profile.fullName" type="text" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Display Name (Hero &amp; Header)</label>
                <input v-model="draft.profile.displayName" type="text" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Universitas / Institusi</label>
                <input v-model="draft.profile.university" type="text" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Lokasi</label>
                <input v-model="draft.profile.location" type="text" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Email (Tujuan Form Kontak)</label>
                <input v-model="draft.profile.email" type="email" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Nomor HP / WhatsApp (Klik untuk Salin)</label>
                <input v-model="draft.profile.phoneDisplay" type="text" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">LinkedIn Handle</label>
                <input v-model="draft.profile.linkedinHandle" type="text" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">LinkedIn Full URL</label>
                <input v-model="draft.profile.linkedinUrl" type="url" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
            </div>
          </div>

          <div class="card-surface rounded-2xl p-5 sm:p-6">
            <h2 class="text-base font-semibold">Hero Tagline, Bio &amp; Animasi Peran (EN / ID)</h2>
            <div class="mt-4 space-y-4">
              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Badge Tagline (EN)</label>
                  <input v-model="draft.profile.tagline.en" type="text" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
                </div>
                <div>
                  <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Badge Tagline (ID)</label>
                  <input v-model="draft.profile.tagline.id" type="text" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
                </div>
              </div>

              <!-- Rotating Typewriter Roles EN & ID -->
              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-1.5 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Peran Animasi Hero (EN)</label>
                  <div class="flex flex-wrap gap-1.5">
                    <span
                      v-for="(r, rIdx) in draft.profile.rotatingRoles.en"
                      :key="`en-r-${rIdx}`"
                      class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-tech text-[11px]"
                      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                    >
                      <span>{{ r }}</span>
                      <button type="button" class="cursor-pointer opacity-60 hover:opacity-100" @click="removeRole('en', rIdx)">&times;</button>
                    </span>
                  </div>
                  <div class="mt-2 flex gap-2">
                    <input v-model="newRoleEnInput" type="text" placeholder="Tambah peran EN" class="h-8 flex-1 rounded-lg px-2.5 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @keydown.enter.prevent="addRole('en')" />
                    <button type="button" class="pill-outline h-8 px-3 text-xs" @click="addRole('en')"><Plus class="h-3.5 w-3.5" /></button>
                  </div>
                </div>

                <div>
                  <label class="mb-1.5 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Peran Animasi Hero (ID)</label>
                  <div class="flex flex-wrap gap-1.5">
                    <span
                      v-for="(r, rIdx) in draft.profile.rotatingRoles.id"
                      :key="`id-r-${rIdx}`"
                      class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono-tech text-[11px]"
                      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                    >
                      <span>{{ r }}</span>
                      <button type="button" class="cursor-pointer opacity-60 hover:opacity-100" @click="removeRole('id', rIdx)">&times;</button>
                    </span>
                  </div>
                  <div class="mt-2 flex gap-2">
                    <input v-model="newRoleIdInput" type="text" placeholder="Tambah peran ID" class="h-8 flex-1 rounded-lg px-2.5 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @keydown.enter.prevent="addRole('id')" />
                    <button type="button" class="pill-outline h-8 px-3 text-xs" @click="addRole('id')"><Plus class="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </div>

              <div class="grid gap-4 sm:grid-cols-2">
                <div>
                  <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Hero Bio (EN)</label>
                  <textarea v-model="draft.profile.introBio.en" rows="4" class="w-full rounded-xl p-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
                </div>
                <div>
                  <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Hero Bio (ID)</label>
                  <textarea v-model="draft.profile.introBio.id" rows="4" class="w-full rounded-xl p-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
                </div>
              </div>
            </div>
          </div>

          <div class="card-surface rounded-2xl p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="text-base font-semibold">4 Metrik Sorotan HRD</h2>
                <p class="mt-0.5 text-xs" style="color: var(--fg-muted)">
                  Angka ringkas yang langsung tampil di bawah Hero section untuk dibaca cepat tim HR.
                </p>
              </div>
            </div>
            <div class="mt-4 grid gap-3 sm:grid-cols-2">
              <div
                v-for="(stat, idx) in draft.uiCopy.en.manifestoStats"
                :key="`stat-en-${idx}`"
                class="space-y-2 rounded-xl p-3"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
              >
                <div class="font-mono-tech text-[10px] font-bold uppercase" style="color: var(--fg-muted)">Statistik #{{ idx + 1 }}</div>
                <div class="grid grid-cols-12 items-center gap-1.5">
                  <span class="col-span-1 font-mono-tech text-[9.5px] font-bold" style="color: var(--fg-faint)">EN</span>
                  <input v-model="stat.value" type="text" placeholder="Nilai" class="col-span-4 h-8 rounded-lg px-2 text-xs font-bold" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                  <input v-model="stat.label" type="text" placeholder="Label EN" class="col-span-7 h-8 rounded-lg px-2 text-xs" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                </div>
                <div v-if="draft.uiCopy.id.manifestoStats[idx]" class="grid grid-cols-12 items-center gap-1.5">
                  <span class="col-span-1 font-mono-tech text-[9.5px] font-bold" style="color: var(--fg-faint)">ID</span>
                  <input v-model="draft.uiCopy.id.manifestoStats[idx]!.value" type="text" placeholder="Nilai ID" class="col-span-4 h-8 rounded-lg px-2 text-xs font-bold" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                  <input v-model="draft.uiCopy.id.manifestoStats[idx]!.label" type="text" placeholder="Label ID" class="col-span-7 h-8 rounded-lg px-2 text-xs" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Compact & Simple Portrait + CV Editor Sidebar -->
        <div class="space-y-5 lg:col-span-4">
          <div class="card-surface rounded-2xl p-5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-base font-semibold">Foto Profil Hero</h2>
              <span class="font-mono-tech text-[10px]" style="color: var(--fg-muted)">Tampil di Hero</span>
            </div>

            <div class="mt-4 flex items-center gap-4">
              <div
                class="h-28 w-24 shrink-0 overflow-hidden rounded-xl select-none"
                style="background: radial-gradient(circle at 30% 20%, #f5efe6 0%, #e5eef5 58%, #e4f3eb 100%); border: 1px solid var(--border)"
              >
                <img
                  :src="draft.profile.portraitUrl"
                  :alt="draft.profile.fullName"
                  draggable="false"
                  class="pointer-events-none h-full w-full origin-[56%_32%] scale-[1.82] select-none object-contain"
                />
              </div>

              <div class="min-w-0 flex-1 space-y-2">
                <label class="pill-solid flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 font-mono-tech text-[10.5px] font-semibold uppercase">
                  <Upload class="h-3.5 w-3.5" />
                  <span>Upload Foto</span>
                  <input type="file" accept="image/*" class="hidden" @change="handlePortraitUpload" />
                </label>

                <button
                  type="button"
                  class="pill-outline h-8 w-full cursor-pointer font-mono-tech text-[10px] font-semibold uppercase"
                  @click="draft.profile.portraitUrl = '/images/nadia-portrait.png'; markDirty()"
                >
                  Reset Default
                </button>
              </div>
            </div>

            <div class="mt-4">
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">URL / Path Gambar</label>
              <input
                v-model="draft.profile.portraitUrl"
                type="text"
                class="h-9 w-full rounded-xl px-3 font-mono-tech text-xs"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                @input="markDirty"
              />
            </div>
          </div>

          <div class="card-surface rounded-2xl p-5">
            <div class="flex items-center justify-between gap-2">
              <h2 class="text-base font-semibold">CV / Resume (Opsional)</h2>
              <span
                class="rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-semibold"
                :style="{
                  backgroundColor: draftCvHref ? 'rgba(5,150,105,0.12)' : 'var(--bg-subtle)',
                  color: draftCvHref ? 'var(--emerald)' : 'var(--fg-muted)',
                  border: `1px solid ${draftCvHref ? 'rgba(5,150,105,0.35)' : 'var(--border)'}`,
                }"
              >
                {{ draftCvHref ? 'Tampil' : 'Kosong' }}
              </span>
            </div>

            <p class="mt-2 text-xs leading-relaxed" style="color: var(--fg-muted)">
              Tombol Download CV otomatis tampil di bagian Hero dan Kontak hanya jika URL atau file PDF di bawah diisi.
            </p>

            <div class="mt-4 flex flex-wrap gap-2">
              <label class="pill-solid flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 px-3 font-mono-tech text-[10.5px] font-semibold uppercase">
                <Upload class="h-3.5 w-3.5" />
                <span>Upload PDF</span>
                <input type="file" accept="application/pdf,.pdf" class="hidden" @change="handleCvUpload" />
              </label>

              <button
                v-if="draft.profile.cvUrl.trim()"
                type="button"
                class="pill-outline h-9 cursor-pointer px-3 font-mono-tech text-[10.5px] font-semibold uppercase"
                @click="clearCv"
              >
                <Trash2 class="h-3.5 w-3.5 text-rose-500" />
                <span>Kosongkan</span>
              </button>
            </div>

            <div class="mt-4 space-y-3">
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
                  URL CV (Google Drive / PDF Link)
                </label>
                <input
                  v-model="draft.profile.cvUrl"
                  type="text"
                  placeholder="https://drive.google.com/... atau /cv.pdf"
                  class="h-9 w-full rounded-xl px-3 font-mono-tech text-xs"
                  style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                  @input="markDirty"
                />
                <p v-if="draftCvHasInvalidUrl" class="mt-1 text-[11px] text-rose-500">
                  URL harus diawali https://, http://, /, atau upload file PDF.
                </p>
              </div>

              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
                  Nama File / Label CV (Opsional)
                </label>
                <input
                  v-model="draft.profile.cvFileName"
                  type="text"
                  placeholder="Nadia-Putri-Septiani-CV.pdf"
                  class="h-9 w-full rounded-xl px-3 font-mono-tech text-xs"
                  style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                  @input="markDirty"
                />
              </div>

              <a
                v-if="draftCvHref"
                :href="draftCvHref"
                :download="draftCvIsDirect ? draftCvDownloadName : undefined"
                :target="draftCvIsDirect ? undefined : '_blank'"
                :rel="draftCvIsDirect ? undefined : 'noopener noreferrer'"
                class="pill-outline flex h-9 w-full items-center justify-center gap-1.5 font-mono-tech text-[10.5px] font-semibold uppercase"
              >
                <Download class="h-3.5 w-3.5" />
                <span>Uji Unduh / Buka CV</span>
              </a>

              <button
                v-if="draftCvIsDirect"
                type="button"
                class="pill-outline flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 font-mono-tech text-[10.5px] font-semibold uppercase"
                @click="activeTab = 'projects'; showCvImportModal = true"
              >
                <Sparkles class="h-3.5 w-3.5" />
                <span>Ekstrak Proyek dari CV Ini</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: PROJECTS CRUD -->
      <div v-else-if="activeTab === 'projects'" class="grid gap-6 lg:grid-cols-12">
        <!-- Left Project List -->
        <div class="space-y-3 lg:col-span-4">
          <div class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <button type="button" class="pill-solid h-10 w-full cursor-pointer font-mono-tech text-[11px] font-semibold uppercase" @click="addProject">
              <Plus class="h-4 w-4" />
              <span>Tambah Proyek</span>
            </button>
            <button type="button" class="pill-outline h-10 w-full cursor-pointer font-mono-tech text-[11px] font-semibold uppercase" @click="showCvImportModal = true">
              <Sparkles class="h-3.5 w-3.5" />
              <span>Import dari CV</span>
            </button>
          </div>

          <div class="space-y-2">
            <div
              v-for="(p, pIdx) in draft.projects"
              :key="p.id"
              class="card-surface flex items-center justify-between gap-2 rounded-xl p-3 transition-colors"
              :style="{
                borderColor: selectedProjectIdx === pIdx ? p.accentHex : 'var(--border)',
                backgroundColor: selectedProjectIdx === pIdx ? `${p.accentHex}10` : 'var(--bg-card)',
              }"
            >
              <button type="button" class="min-w-0 flex-1 cursor-pointer text-left" @click="selectedProjectIdx = pIdx">
                <div class="flex items-center gap-2">
                  <span class="rounded px-1.5 py-0.5 font-mono-tech text-[10px] font-bold text-white" :style="{ backgroundColor: p.accentHex }">{{ p.number }}</span>
                  <span class="truncate text-sm font-semibold">{{ p.title }}</span>
                </div>
                <div class="mt-0.5 truncate font-mono-tech text-[10px]" style="color: var(--fg-muted)">
                  {{ p.category }} · {{ p.metrics[0]?.value }}
                </div>
              </button>

              <div class="flex shrink-0 items-center gap-1">
                <button type="button" :disabled="pIdx === 0" title="Naikkan urutan" aria-label="Naikkan urutan proyek" class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md disabled:opacity-25" style="border: 1px solid var(--border)" @click="moveProject(pIdx, -1)">
                  <ChevronUp class="h-3.5 w-3.5" />
                </button>
                <button type="button" :disabled="pIdx === draft.projects.length - 1" title="Turunkan urutan" aria-label="Turunkan urutan proyek" class="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md disabled:opacity-25" style="border: 1px solid var(--border)" @click="moveProject(pIdx, 1)">
                  <ChevronDown class="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Right Project Editor -->
        <div v-if="activeProject" class="lg:col-span-8">
          <div class="card-surface space-y-5 rounded-2xl p-5 sm:p-6">
            <div class="flex flex-wrap items-center justify-between gap-3 hairline-b pb-4">
              <div class="flex items-center gap-2.5">
                <span class="rounded-full px-2.5 py-0.5 font-mono-tech text-xs font-bold text-white" :style="{ backgroundColor: activeProject.accentHex }">
                  {{ activeProject.number }}
                </span>
                <h2 class="text-lg font-semibold">{{ activeProject.title }}</h2>
              </div>

              <button
                type="button"
                class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 font-mono-tech text-[10.5px] font-semibold text-rose-500 transition-opacity hover:opacity-80"
                style="border: 1px solid rgba(225,29,72,0.3)"
                @click="deleteProject(selectedProjectIdx)"
              >
                <Trash2 class="h-3.5 w-3.5" />
                <span>Hapus Proyek</span>
              </button>
            </div>

            <div class="grid gap-4 sm:grid-cols-3">
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Nomor Urut</label>
                <input v-model="activeProject.number" type="text" class="h-9 w-full rounded-xl px-3 font-mono-tech text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Kategori</label>
                <AdminSelect v-model="activeProject.category" :options="categoryOptions" size="sm" @change="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Warna Aksen</label>
                <div class="flex items-center gap-2">
                  <input v-model="activeProject.accentHex" type="color" class="h-9 w-12 cursor-pointer rounded-lg border-0 bg-transparent" @input="markDirty" />
                  <input v-model="activeProject.accentHex" type="text" class="h-9 flex-1 rounded-xl px-2.5 font-mono-tech text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
                </div>
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Judul Proyek</label>
                <input v-model="activeProject.title" type="text" class="h-10 w-full rounded-xl px-3 text-sm font-semibold" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Template Mockup (Jika Gambar Kosong)</label>
                <AdminSelect v-model="activeProject.preview" :options="previewOptions" @change="markDirty" />
              </div>
            </div>

            <!-- Gambar Proyek (Opsional - menyesuaikan Grid, Spotlight & Modal otomatis) -->
            <div class="rounded-xl p-4" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label class="block font-mono-tech text-[10px] font-semibold uppercase" style="color: var(--fg)">Gambar Proyek (Opsional)</label>
                  <p class="mt-0.5 text-[11px]" style="color: var(--fg-muted)">
                    Jika diisi, tampilan Grid, Spotlight, dan Modal otomatis menampilkan gambar ini menggantikan mockup bawaan.
                  </p>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  <label class="pill-outline h-8 cursor-pointer px-3 font-mono-tech text-[10.5px] font-semibold">
                    <Upload class="h-3 w-3" />
                    <span>Upload Gambar</span>
                    <input type="file" accept="image/*" class="hidden" @change="handleProjectImageUpload" />
                  </label>
                  <button
                    v-if="activeProject.imageUrl"
                    type="button"
                    class="h-8 cursor-pointer rounded-full px-3 font-mono-tech text-[10.5px] font-semibold text-rose-500 transition-opacity hover:opacity-80"
                    style="border: 1px solid rgba(225,29,72,0.3)"
                    @click="activeProject.imageUrl = ''; markDirty()"
                  >
                    Hapus Gambar
                  </button>
                </div>
              </div>

              <div class="mt-3 grid items-center gap-4 sm:grid-cols-12">
                <div
                  class="aspect-[16/10] overflow-hidden rounded-lg sm:col-span-5"
                  style="background-color: var(--bg-card); border: 1px solid var(--border)"
                >
                  <img
                    v-if="activeProjectImageSrc"
                    :src="activeProjectImageSrc"
                    :alt="activeProject.title"
                    class="h-full w-full object-cover"
                  />
                  <div
                    v-else
                    class="flex h-full w-full items-center justify-center px-3 text-center font-mono-tech text-[10px]"
                    style="color: var(--fg-faint)"
                  >
                    Belum ada gambar · Pakai mockup template
                  </div>
                </div>

                <div class="space-y-1.5 sm:col-span-7">
                  <label class="block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
                    atau URL Gambar (https:// / /images/...)
                  </label>
                  <input
                    v-model="activeProject.imageUrl"
                    type="text"
                    placeholder="https://... atau /images/proyek.png"
                    class="h-9 w-full rounded-xl px-3 font-mono-tech text-xs"
                    style="background-color: var(--bg-card); border: 1px solid var(--border)"
                    @input="markDirty"
                  />
                  <p v-if="activeProjectHasInvalidImageUrl" class="text-[11px] text-rose-500">
                    URL gambar harus diawali https://, http://, /, atau upload gambar langsung.
                  </p>
                </div>
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Subjudul (EN)</label>
                <input v-model="activeProject.subtitle.en" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Subjudul (ID)</label>
                <input v-model="activeProject.subtitle.id" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Peran (EN)</label>
                <input v-model="activeProject.role.en" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Peran (ID)</label>
                <input v-model="activeProject.role.id" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Context Badge (EN)</label>
                <input v-model="activeProject.contextTag.en" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Context Badge (ID)</label>
                <input v-model="activeProject.contextTag.id" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Ringkasan (EN)</label>
                <textarea v-model="activeProject.overview.en" rows="3" class="w-full rounded-xl p-3 text-xs leading-relaxed" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Ringkasan (ID)</label>
                <textarea v-model="activeProject.overview.id" rows="3" class="w-full rounded-xl p-3 text-xs leading-relaxed" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
            </div>

            <!-- 3 KPI Metrics -->
            <div>
              <label class="mb-2 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">3 Metrik KPI Proyek</label>
              <div class="grid gap-3 sm:grid-cols-3">
                <div
                  v-for="(m, mIdx) in activeProject.metrics"
                  :key="`pm-${mIdx}`"
                  class="space-y-1.5 rounded-xl p-3"
                  style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                >
                  <input v-model="m.value" type="text" placeholder="Nilai KPI" class="h-8 w-full rounded-lg px-2 text-xs font-bold" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                  <input v-model="m.label.en" type="text" placeholder="Label EN" class="h-8 w-full rounded-lg px-2 text-[11px]" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                  <input v-model="m.label.id" type="text" placeholder="Label ID" class="h-8 w-full rounded-lg px-2 text-[11px]" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                </div>
              </div>
            </div>

            <!-- Highlights / Contributions -->
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <div class="mb-1.5 flex items-center justify-between">
                  <label class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Poin Kontribusi (EN)</label>
                  <button type="button" class="cursor-pointer font-mono-tech text-[10px] font-semibold" style="color: var(--acc)" @click="activeProject.highlights.en.push('New contribution bullet.'); markDirty()">+ Tambah</button>
                </div>
                <div class="space-y-2">
                  <div v-for="(_, hIdx) in activeProject.highlights.en" :key="`hen-${hIdx}`" class="flex gap-1.5">
                    <textarea v-model="activeProject.highlights.en[hIdx]" rows="2" class="flex-1 rounded-lg p-2 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
                    <button type="button" class="h-8 w-7 shrink-0 cursor-pointer text-rose-500" @click="activeProject.highlights.en.splice(hIdx, 1); markDirty()">&times;</button>
                  </div>
                </div>
              </div>

              <div>
                <div class="mb-1.5 flex items-center justify-between">
                  <label class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Poin Kontribusi (ID)</label>
                  <button type="button" class="cursor-pointer font-mono-tech text-[10px] font-semibold" style="color: var(--acc)" @click="activeProject.highlights.id.push('Poin kontribusi baru.'); markDirty()">+ Tambah</button>
                </div>
                <div class="space-y-2">
                  <div v-for="(_, hIdx) in activeProject.highlights.id" :key="`hid-${hIdx}`" class="flex gap-1.5">
                    <textarea v-model="activeProject.highlights.id[hIdx]" rows="2" class="flex-1 rounded-lg p-2 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
                    <button type="button" class="h-8 w-7 shrink-0 cursor-pointer text-rose-500" @click="activeProject.highlights.id.splice(hIdx, 1); markDirty()">&times;</button>
                  </div>
                </div>
              </div>
            </div>

            <div class="grid gap-4 sm:grid-cols-3">
              <div class="sm:col-span-1">
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Tech Stack (pisah koma)</label>
                <input :value="activeProject.stack.join(', ')" type="text" class="h-9 w-full rounded-xl px-3 font-mono-tech text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @change="parseStackInput(activeProject, ($event.target as HTMLInputElement).value)" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">External URL (opsional)</label>
                <input v-model="activeProject.externalUrl" type="url" placeholder="https://..." class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Label Link (opsional)</label>
                <input v-model="activeProject.externalLabel" type="text" placeholder="tinyurl.com/..." class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 3: ABOUT & EXPERIENCE LEDGER -->
      <div v-else-if="activeTab === 'about'" class="space-y-6">
        <div class="card-surface rounded-2xl p-5 sm:p-6">
          <div>
            <h2 class="text-base font-semibold">Narasi Seksi Pengalaman &amp; Pendidikan (EN / ID)</h2>
            <p class="mt-0.5 text-xs" style="color: var(--fg-muted)">
              Tampil di sisi kiri section 02 bersama tautan profil LinkedIn Anda.
            </p>
          </div>
          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Heading About (EN)</label>
              <input v-model="draft.uiCopy.en.aboutHeading" type="text" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Heading About (ID)</label>
              <input v-model="draft.uiCopy.id.aboutHeading" type="text" class="h-10 w-full rounded-xl px-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Paragraf Pendukung (EN)</label>
              <textarea v-model="draft.uiCopy.en.aboutSecondaryBio" rows="3" class="w-full rounded-xl p-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Paragraf Pendukung (ID)</label>
              <textarea v-model="draft.uiCopy.id.aboutSecondaryBio" rows="3" class="w-full rounded-xl p-3 text-sm" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
          </div>
        </div>

        <div class="card-surface rounded-2xl p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-base font-semibold">Rekam Jejak Pengalaman &amp; Akademik</h2>
              <p class="mt-0.5 text-xs" style="color: var(--fg-muted)">
                Ditampilkan sebagai daftar kronologis ringkas di sisi kanan section 02.
              </p>
            </div>
            <button type="button" class="pill-solid h-9 cursor-pointer px-4 font-mono-tech text-[11px] font-semibold uppercase" @click="addExperience">
              <Plus class="h-3.5 w-3.5" />
              <span>Tambah Pengalaman</span>
            </button>
          </div>

          <div class="mt-4 space-y-3">
            <div
              v-for="(exp, eIdx) in draft.experienceLedger"
              :key="exp.id"
              class="rounded-xl p-4"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            >
              <div class="grid gap-2.5 sm:grid-cols-12 sm:items-center">
                <input v-model="exp.title.en" type="text" placeholder="Jabatan / Peran EN" class="h-9 rounded-lg px-2.5 text-xs font-semibold sm:col-span-3" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                <input v-model="exp.title.id" type="text" placeholder="Jabatan / Peran ID" class="h-9 rounded-lg px-2.5 text-xs sm:col-span-3" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                <input v-model="exp.place" type="text" placeholder="Tempat / Institusi" class="h-9 rounded-lg px-2.5 text-xs sm:col-span-3" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                <input v-model="exp.badge" type="text" placeholder="Tahun / Badge" class="h-9 rounded-lg px-2.5 font-mono-tech text-xs sm:col-span-1" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                <div class="flex items-center justify-end gap-1 sm:col-span-2">
                  <button type="button" :disabled="eIdx === 0" title="Naikkan urutan" aria-label="Naikkan urutan" class="flex h-7 w-7 cursor-pointer items-center justify-center rounded disabled:opacity-25" style="border: 1px solid var(--border)" @click="moveItem(draft.experienceLedger, eIdx, -1)">
                    <ChevronUp class="h-3.5 w-3.5" />
                  </button>
                  <button type="button" :disabled="eIdx === draft.experienceLedger.length - 1" title="Turunkan urutan" aria-label="Turunkan urutan" class="flex h-7 w-7 cursor-pointer items-center justify-center rounded disabled:opacity-25" style="border: 1px solid var(--border)" @click="moveItem(draft.experienceLedger, eIdx, 1)">
                    <ChevronDown class="h-3.5 w-3.5" />
                  </button>
                  <input v-model="exp.colorHex" type="color" title="Warna badge" class="h-7 w-7 cursor-pointer rounded border-0 bg-transparent" @input="markDirty" />
                  <button type="button" title="Hapus entri" aria-label="Hapus pengalaman" class="flex h-7 w-7 cursor-pointer items-center justify-center text-rose-500" @click="draft.experienceLedger.splice(eIdx, 1); markDirty()">
                    <Trash2 class="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 4: SKILLS & TOOLS -->
      <div v-else-if="activeTab === 'skills'" class="space-y-6">
        <div class="card-surface rounded-2xl p-5 sm:p-6">
          <div>
            <h2 class="text-base font-semibold">5 Pilar Keahlian &amp; Fokus Peran</h2>
            <p class="mt-0.5 text-xs" style="color: var(--fg-muted)">
              Ditampilkan pada daftar pemilih interaktif di section 03 (Skills). Alat yang dicantumkan otomatis disorot pada matriks Daily Tools.
            </p>
          </div>
          <div class="mt-4 space-y-3">
            <div
              v-for="(p, pIdx) in draft.priorities"
              :key="p.id"
              class="space-y-2.5 rounded-xl p-4"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            >
              <div class="grid gap-2.5 sm:grid-cols-12 sm:items-center">
                <div class="flex items-center gap-1.5 sm:col-span-2">
                  <input v-model="p.colorHex" type="color" title="Warna aksen pilar" class="h-9 w-9 shrink-0 cursor-pointer rounded-lg border-0 bg-transparent" @input="markDirty" />
                  <input v-model="p.rankTag" type="text" placeholder="Tag" class="h-9 min-w-0 flex-1 rounded-lg px-2 text-center font-mono-tech text-xs font-bold uppercase" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                </div>
                <input v-model="p.title.en" type="text" placeholder="Judul EN" class="h-9 rounded-lg px-2.5 text-xs font-semibold sm:col-span-4" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                <input v-model="p.title.id" type="text" placeholder="Judul ID" class="h-9 rounded-lg px-2.5 text-xs font-semibold sm:col-span-5" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                <div class="flex items-center justify-end gap-1 sm:col-span-1">
                  <button type="button" :disabled="pIdx === 0" title="Naikkan urutan" aria-label="Naikkan urutan" class="flex h-7 w-7 cursor-pointer items-center justify-center rounded disabled:opacity-25" style="border: 1px solid var(--border)" @click="moveItem(draft.priorities, pIdx, -1)"><ChevronUp class="h-3.5 w-3.5" /></button>
                  <button type="button" :disabled="pIdx === draft.priorities.length - 1" title="Turunkan urutan" aria-label="Turunkan urutan" class="flex h-7 w-7 cursor-pointer items-center justify-center rounded disabled:opacity-25" style="border: 1px solid var(--border)" @click="moveItem(draft.priorities, pIdx, 1)"><ChevronDown class="h-3.5 w-3.5" /></button>
                </div>
              </div>
              <div class="grid gap-2.5 sm:grid-cols-2">
                <textarea v-model="p.detail.en" rows="2" placeholder="Detail EN" class="rounded-lg p-2 text-xs" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                <textarea v-model="p.detail.id" rows="2" placeholder="Detail ID" class="rounded-lg p-2 text-xs" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
              </div>
              <div>
                <label class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Tools Sorotan (pisah koma · maksimal 5 tampil)</label>
                <input :value="p.tools.join(', ')" type="text" class="mt-1 h-8 w-full rounded-lg px-2.5 font-mono-tech text-xs" style="background-color: var(--bg-card); border: 1px solid var(--border)" @change="p.tools = ($event.target as HTMLInputElement).value.split(',').map((s) => s.trim()).filter(Boolean); markDirty()" />
              </div>
            </div>
          </div>
        </div>

        <div class="card-surface rounded-2xl p-5 sm:p-6">
          <div>
            <h2 class="text-base font-semibold">Daftar Daily Tools &amp; Tech Stack</h2>
            <p class="mt-0.5 text-xs" style="color: var(--fg-muted)">
              Tampil di sisi kanan bawah section Skills. Keterangan di kolom kanan muncul saat kursor diarahkan ke nama alat.
            </p>
          </div>
          <div class="mt-4 grid gap-4 lg:grid-cols-3">
            <div v-for="cat in draft.toolCategories" :key="cat.id" class="space-y-3 rounded-xl p-4" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
              <div class="flex items-start justify-between gap-2">
                <div class="grid flex-1 gap-1.5 sm:grid-cols-2">
                  <input v-model="cat.label.en" type="text" placeholder="Label EN" class="h-8 w-full rounded-lg px-2 text-xs font-bold" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                  <input v-model="cat.label.id" type="text" placeholder="Label ID" class="h-8 w-full rounded-lg px-2 text-xs font-bold" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                </div>
                <button type="button" class="mt-1 shrink-0 cursor-pointer font-mono-tech text-[10.5px] font-semibold" style="color: var(--acc)" @click="cat.items.push({ name: 'New Tool', note: 'Purpose' }); markDirty()">+ Alat</button>
              </div>
              <div class="space-y-1.5">
                <div v-for="(tool, tIdx) in cat.items" :key="`tl-${cat.id}-${tIdx}`" class="flex items-center gap-1.5">
                  <input v-model="tool.name" type="text" placeholder="Nama alat" class="h-8 w-24 rounded-lg px-2 text-xs font-medium" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                  <input v-model="tool.note" type="text" placeholder="Fungsi singkat" class="h-8 flex-1 rounded-lg px-2 text-[11px]" style="background-color: var(--bg-card); border: 1px solid var(--border)" @input="markDirty" />
                  <button type="button" aria-label="Hapus alat" class="h-8 w-6 shrink-0 cursor-pointer text-rose-500" @click="cat.items.splice(tIdx, 1); markDirty()">&times;</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 5: DISPLAY SETTINGS & SECTION COPY -->
      <div v-else-if="activeTab === 'settings'" class="space-y-6">
        <div class="card-surface rounded-2xl p-5 sm:p-6">
          <h2 class="text-base font-semibold">Pengaturan Tampilan Bawaan</h2>
          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Tema Bawaan</label>
              <AdminSelect v-model="draft.settings.defaultTheme" :options="themeOptions" @change="markDirty" />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Bahasa Bawaan</label>
              <AdminSelect v-model="draft.settings.defaultLocale" :options="localeOptions" @change="markDirty" />
            </div>
          </div>
          <p class="mt-4 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed" style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg-muted)">
            Tampilan proyek default untuk pengunjung kini diseragamkan menggunakan <strong style="color: var(--fg)">Grid Cards (6 kartu per halaman)</strong> agar ringkas dibaca HR; pengunjung tetap bisa beralih ke mode <strong style="color: var(--fg)">Spotlight</strong> langsung di section Selected Work.
          </p>
        </div>

        <div class="card-surface rounded-2xl p-5 sm:p-6">
          <div>
            <h2 class="text-base font-semibold">Judul Seksi &amp; Teks Halaman (EN / ID)</h2>
            <p class="mt-0.5 text-xs" style="color: var(--fg-muted)">
              Menyesuaikan judul utama tiap section yang tampil di halaman portfolio.
            </p>
          </div>
          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Judul Selected Work (EN)</label>
              <input v-model="draft.uiCopy.en.projectsTitle" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Judul Selected Work (ID)</label>
              <input v-model="draft.uiCopy.id.projectsTitle" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Judul Seksi Keahlian (EN)</label>
              <input v-model="draft.uiCopy.en.skillsTitle" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Judul Seksi Keahlian (ID)</label>
              <input v-model="draft.uiCopy.id.skillsTitle" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Subjudul Matriks Tools (EN)</label>
              <input v-model="draft.uiCopy.en.toolsTitle" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Subjudul Matriks Tools (ID)</label>
              <input v-model="draft.uiCopy.id.toolsTitle" type="text" class="h-9 w-full rounded-xl px-3 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Subjudul Kontak (EN)</label>
              <textarea v-model="draft.uiCopy.en.contactSubtitle" rows="2" class="w-full rounded-xl p-2.5 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
            <div>
              <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Subjudul Kontak (ID)</label>
              <textarea v-model="draft.uiCopy.id.contactSubtitle" rows="2" class="w-full rounded-xl p-2.5 text-xs" style="background-color: var(--bg-subtle); border: 1px solid var(--border)" @input="markDirty" />
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 6: EMAIL SENDER (GMAIL / SMTP / RESEND) -->
      <AdminEmailSenderTab
        v-else-if="activeTab === 'email'"
        :profile-email="draft.profile.email"
        :display-name="draft.profile.displayName"
        :persistent-storage="session.storage.persistent"
        @toast="showToast($event.type, $event.text)"
      />

      <!-- TAB 7: STORAGE DIAGNOSTICS, VERCEL GUIDE & BACKUP -->
      <div v-else-if="activeTab === 'storage'" class="grid gap-6 lg:grid-cols-12">
        <div class="space-y-6 lg:col-span-7">
          <div class="card-surface rounded-2xl p-5 sm:p-6">
            <h2 class="text-base font-semibold">Status Penyimpanan Server</h2>
            <div class="mt-4 grid gap-3 sm:grid-cols-3">
              <div class="rounded-xl p-3.5" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
                <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Adapter Aktif</div>
                <div class="mt-1 font-mono-tech text-sm font-bold">{{ cmsMeta.provider }}</div>
              </div>
              <div class="rounded-xl p-3.5" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
                <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Persistensi Live</div>
                <div class="mt-1 font-mono-tech text-sm font-bold" :style="{ color: cmsMeta.persistent ? 'var(--emerald)' : '#D97706' }">
                  {{ cmsMeta.persistent ? 'Aktif (Tanpa Deploy)' : 'Perlu Database Cloud' }}
                </div>
              </div>
              <div class="rounded-xl p-3.5" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
                <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Update Terakhir</div>
                <div class="mt-1 font-mono-tech text-xs">{{ cmsMeta.updatedAt ? new Date(cmsMeta.updatedAt).toLocaleString() : 'Data Default' }}</div>
              </div>
            </div>

            <div class="mt-5 space-y-3 text-xs leading-relaxed" style="color: var(--fg-muted)">
              <p class="font-semibold" style="color: var(--fg)">Agar ubah data di Vercel langsung tersimpan tanpa deploy ulang:</p>
              <ol class="list-decimal space-y-2 pl-4">
                <li>Di Vercel Project Settings → <strong>Environment Variables</strong>, tambahkan <code class="font-mono-tech">ADMIN_PASSWORD</code> dan <code class="font-mono-tech">ADMIN_SESSION_SECRET</code>.</li>
                <li>Buka Vercel Dashboard → tab <strong>Storage</strong> → sambungkan <strong>Upstash Redis</strong> / <strong>Vercel KV</strong> (otomatis mengisi <code class="font-mono-tech">KV_REST_API_URL</code> &amp; <code class="font-mono-tech">KV_REST_API_TOKEN</code>), lalu redeploy 1 kali.</li>
                <li>Setelah terhubung, setiap edit dari <code class="font-mono-tech">/admin</code> akan langsung tampil untuk semua pengunjung di seluruh dunia dalam 1 detik tanpa perlu commit maupun redeploy.</li>
              </ol>
            </div>
          </div>
        </div>

        <div class="space-y-4 lg:col-span-5">
          <div class="card-surface space-y-4 rounded-2xl p-5 sm:p-6">
            <h2 class="text-base font-semibold">Backup, Restore &amp; Reset</h2>
            <p class="text-xs leading-relaxed" style="color: var(--fg-muted)">
              Ekspor seluruh isi portfolio ke file JSON sebagai cadangan, atau muat file JSON lama ke editor kapan saja.
            </p>
            <div class="flex flex-col gap-2.5">
              <button type="button" class="pill-outline h-10 w-full cursor-pointer font-mono-tech text-xs font-semibold uppercase" @click="exportJson">
                <Download class="h-3.5 w-3.5" />
                <span>Export Data (.json)</span>
              </button>

              <label class="pill-outline flex h-10 w-full cursor-pointer items-center justify-center gap-2 font-mono-tech text-xs font-semibold uppercase">
                <Upload class="h-3.5 w-3.5" />
                <span>Import Data (.json)</span>
                <input type="file" accept="application/json" class="hidden" @change="importJson" />
              </label>

              <button
                type="button"
                :disabled="resetting"
                class="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full font-mono-tech text-xs font-semibold uppercase text-rose-500 transition-opacity hover:opacity-80"
                style="border: 1px solid rgba(225,29,72,0.35)"
                @click="handleReset"
              >
                <RotateCcw class="h-3.5 w-3.5" />
                <span>{{ resetting ? 'Mereset...' : 'Reset Semua ke Default' }}</span>
              </button>

              <NuxtLink to="/" target="_blank" class="pill-solid flex h-10 w-full items-center justify-center gap-2 font-mono-tech text-xs font-semibold uppercase">
                <span>Buka Tab Preview Live</span>
                <ArrowUpRight class="h-3.5 w-3.5" />
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ImportCvProjectsModal
      :open="showCvImportModal"
      :existing-projects="draft.projects"
      :profile-cv-url="draft.profile.cvUrl"
      :profile-cv-file-name="draft.profile.cvFileName"
      :ai-cv-available="Boolean(session.aiCvAvailable)"
      @close="showCvImportModal = false"
      @import="handleImportProjectsFromCv"
    />
  </div>
</template>
