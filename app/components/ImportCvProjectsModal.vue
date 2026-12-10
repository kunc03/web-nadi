<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import {
  X,
  Upload,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Check,
} from 'lucide-vue-next'
import type { ProjectCase, ProjectCategory } from '~/data/portfolio'
import { deepClone, getSafeCvHref, isDirectCvFile } from '~/data/portfolio'
import type { CvParseScope, CvParserMode, CvProjectCandidate } from '~~/server/utils/cvProjectParser'

interface ImportApiResponse {
  sourceName: string
  totalPages: number
  linksFound: number
  isLikelyScanned: boolean
  candidates: CvProjectCandidate[]
  cleanedText: string
  detectedSections: string[]
  usedFallbackSection: boolean
  parserModeUsed: CvParserMode
  aiAvailable: boolean
  warnings: string[]
}

interface CandidateDraft {
  selected: boolean
  expanded: boolean
  sourceSection: CvProjectCandidate['sourceSection']
  period: string
  isDuplicate: boolean
  project: ProjectCase
}

const props = defineProps<{
  open: boolean
  existingProjects: ProjectCase[]
  profileCvUrl: string
  profileCvFileName: string
  aiCvAvailable: boolean
}>()

const emit = defineEmits<{
  close: []
  import: [payload: { projects: ProjectCase[]; replaceExisting: boolean }]
}>()

const categoryOptions: { value: Exclude<ProjectCategory, 'all'>; label: string }[] = [
  { value: 'pm-systems', label: 'PM & Systems' },
  { value: 'iot-mobile', label: 'IoT & Mobile' },
  { value: 'data-ml', label: 'Data & ML' },
]

const inputMode = ref<'file' | 'paste'>('file')
const selectedFile = ref<File | null>(null)
const isDragging = ref(false)
const pastedText = ref('')
const scope = ref<CvParseScope>('projects')
const parserMode = ref<CvParserMode>('smart')

const extracting = ref(false)
const extractError = ref('')
const hasExtracted = ref(false)
const showRawTextEditor = ref(false)
const replaceExisting = ref(false)

const metaInfo = ref<{
  sourceName: string
  totalPages: number
  linksFound: number
  warnings: string[]
  parserModeUsed: CvParserMode
}>({
  sourceName: '',
  totalPages: 0,
  linksFound: 0,
  warnings: [],
  parserModeUsed: 'smart',
})

const candidates = ref<CandidateDraft[]>([])

const profileCvHref = computed(() => getSafeCvHref(props.profileCvUrl))
const hasDirectProfileCv = computed(
  () => Boolean(profileCvHref.value) && isDirectCvFile(profileCvHref.value),
)
const hasExternalProfileCv = computed(
  () => Boolean(profileCvHref.value) && !isDirectCvFile(profileCvHref.value),
)

const existingTitleSet = computed(() => {
  const set = new Set<string>()
  for (const p of props.existingProjects) {
    const norm = p.title.trim().toLowerCase().replace(/\s+/g, ' ')
    if (norm) set.add(norm)
  }
  return set
})

const isTitleDuplicate = (title: string): boolean => {
  const norm = title.trim().toLowerCase().replace(/\s+/g, ' ')
  if (!norm) return false
  if (existingTitleSet.value.has(norm)) return true
  for (const existing of existingTitleSet.value) {
    if (
      norm.length >= 5 &&
      existing.length >= 5 &&
      (existing.includes(norm) || norm.includes(existing))
    ) {
      return true
    }
  }
  return false
}

const selectedCandidates = computed(() => candidates.value.filter((c) => c.selected))

const resetModalState = () => {
  selectedFile.value = null
  isDragging.value = false
  extractError.value = ''
  hasExtracted.value = false
  showRawTextEditor.value = false
  replaceExisting.value = false
  candidates.value = []
  metaInfo.value = {
    sourceName: '',
    totalPages: 0,
    linksFound: 0,
    warnings: [],
    parserModeUsed: 'smart',
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      extractError.value = ''
      if (typeof document !== 'undefined') {
        document.body.style.overflow = 'hidden'
      }
    } else if (typeof document !== 'undefined') {
      document.body.style.overflow = ''
    }
  },
)

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.open) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
})

const applyExtractionResponse = (res: ImportApiResponse) => {
  hasExtracted.value = true
  pastedText.value = res.cleanedText || pastedText.value
  metaInfo.value = {
    sourceName: res.sourceName,
    totalPages: res.totalPages,
    linksFound: res.linksFound,
    warnings: res.warnings || [],
    parserModeUsed: res.parserModeUsed,
  }

  candidates.value = (res.candidates || []).map((cand, idx) => {
    const cloned = deepClone(cand.project)
    const dup = isTitleDuplicate(cloned.title)
    return {
      selected: !dup,
      expanded: idx === 0,
      sourceSection: cand.sourceSection,
      period: cand.period,
      isDuplicate: dup,
      project: cloned,
    }
  })

  if (candidates.value.length === 0 && res.cleanedText.trim().length > 0) {
    showRawTextEditor.value = true
  }
}

const runFileExtraction = async (file: File) => {
  extracting.value = true
  extractError.value = ''
  try {
    const form = new FormData()
    form.append('file', file)
    form.append('scope', scope.value)
    form.append('mode', parserMode.value)

    const res = await $fetch<ImportApiResponse>('/api/admin/import-cv-projects', {
      method: 'POST',
      body: form,
    })
    applyExtractionResponse(res)
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string; message?: string }
    extractError.value =
      fetchErr.data?.statusMessage ||
      fetchErr.statusMessage ||
      fetchErr.message ||
      'Gagal mengekstrak proyek dari file CV.'
  } finally {
    extracting.value = false
  }
}

const runTextExtraction = async (sourceName = 'Teks CV') => {
  if (!pastedText.value.trim()) {
    extractError.value = 'Tempel teks CV atau pilih file PDF terlebih dahulu.'
    return
  }
  extracting.value = true
  extractError.value = ''
  try {
    const res = await $fetch<ImportApiResponse>('/api/admin/import-cv-projects', {
      method: 'POST',
      body: {
        text: pastedText.value,
        scope: scope.value,
        mode: parserMode.value,
      },
    })
    res.sourceName = sourceName
    applyExtractionResponse(res)
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string; message?: string }
    extractError.value =
      fetchErr.data?.statusMessage ||
      fetchErr.statusMessage ||
      fetchErr.message ||
      'Gagal mengekstrak proyek dari teks CV.'
  } finally {
    extracting.value = false
  }
}

const handleFileSelected = (file: File | undefined | null) => {
  if (!file) return
  const lower = file.name.toLowerCase()
  const okExt = lower.endsWith('.pdf') || lower.endsWith('.txt') || lower.endsWith('.md')
  if (!okExt && !file.type.includes('pdf') && !file.type.startsWith('text/')) {
    extractError.value = 'Format file harus PDF (.pdf), TXT (.txt), atau Markdown (.md).'
    return
  }
  if (file.size > 6 * 1024 * 1024) {
    extractError.value = 'Ukuran file maksimal 6 MB.'
    return
  }
  selectedFile.value = file
  extractError.value = ''
  runFileExtraction(file)
}

const onFileInputChange = (e: Event) => {
  const input = e.target as HTMLInputElement
  handleFileSelected(input.files?.[0])
  input.value = ''
}

const onDropFile = (e: DragEvent) => {
  isDragging.value = false
  handleFileSelected(e.dataTransfer?.files?.[0])
}

const useProfileCv = async () => {
  if (!hasDirectProfileCv.value) return
  extracting.value = true
  extractError.value = ''
  try {
    const resp = await fetch(profileCvHref.value)
    if (!resp.ok) throw new Error('Gagal membaca file CV dari profil.')
    const blob = await resp.blob()
    const fileName = props.profileCvFileName.trim() || 'profile-cv.pdf'
    const file = new File([blob], fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`, {
      type: 'application/pdf',
    })
    selectedFile.value = file
    await runFileExtraction(file)
  } catch (err: unknown) {
    extracting.value = false
    extractError.value =
      err instanceof Error ? err.message : 'Gagal memuat file CV dari profil.'
  }
}

const handlePrimaryExtract = () => {
  if (inputMode.value === 'file') {
    if (selectedFile.value) {
      runFileExtraction(selectedFile.value)
    } else if (pastedText.value.trim()) {
      runTextExtraction()
    } else {
      extractError.value = 'Pilih file CV (.pdf / .txt) atau beralih ke tab Paste Teks.'
    }
  } else {
    runTextExtraction()
  }
}

const toggleSelectAll = (checked: boolean) => {
  for (const item of candidates.value) {
    item.selected = checked
  }
}

const updateCandidateStack = (cand: CandidateDraft, raw: string) => {
  cand.project.stack = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

const loadSampleCvText = () => {
  inputMode.value = 'paste'
  pastedText.value = `PROJECTS
Enterprise Inventory & Procurement Portal | PT. Nusantara Logistics (Jan 2025 - Apr 2025)
Role: Project Manager & System Analyst | https://github.com/example/inventory-portal
• Led stakeholder workshops to redesign purchase requisition approvals and eliminate manual spreadsheets.
• Modeled relational ERDs in Draw.io & MySQL and managed 4 sprint cycles using Jira Kanban boards.
• Reduced procurement approval turnaround by 45% across 6 warehouse branches.
Tech Stack: Jira, Kanban, Draw.io, MySQL, Figma

SmartCold — IoT Cold-Chain Temperature Monitor | BINUS University (2024)
Role: IoT Developer & UI Designer
• Built ESP32 & temperature sensor telemetry pipeline sending alerts to an Android Kotlin dashboard.
• Maintained 99.2% uptime across 12 cold-storage units with real-time threshold notifications.
Tools: ESP32, Arduino, Kotlin, Firebase, Android Studio`
  extractError.value = ''
}

const syncIdField = (target: { en: string; id: string }) => {
  if (metaInfo.value.parserModeUsed !== 'ai' || !target.id.trim()) {
    target.id = target.en
  }
}

const confirmImport = () => {
  const chosen = selectedCandidates.value.map((c) => {
    const p = deepClone(c.project)
    // Ensure bilingual subtitle/role/overview stay synced if user edited the English input in quick preview
    if (!p.subtitle.id.trim()) p.subtitle.id = p.subtitle.en
    if (!p.role.id.trim()) p.role.id = p.role.en
    if (!p.overview.id.trim()) p.overview.id = p.overview.en
    return p
  })
  if (chosen.length === 0) return

  emit('import', {
    projects: chosen,
    replaceExisting: replaceExisting.value,
  })
  resetModalState()
}

const sectionBadgeLabel = (sec: CvProjectCandidate['sourceSection']): string => {
  if (sec === 'projects') return 'Projects'
  if (sec === 'experience') return 'Experience'
  return 'Teks CV'
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      style="background-color: rgba(15, 19, 24, 0.58); backdrop-filter: blur(8px)"
      @click.self="emit('close')"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Import Proyek dari CV"
        class="card-surface flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl shadow-2xl"
        style="background-color: var(--bg-card); color: var(--fg); border: 1px solid var(--border-strong)"
      >
        <!-- Header -->
        <div class="flex items-start justify-between gap-4 hairline-b px-5 py-4 sm:px-6">
          <div class="flex items-center gap-3">
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
              style="background-color: var(--acc-soft); color: var(--acc)"
            >
              <Sparkles class="h-4 w-4" />
            </span>
            <div>
              <h2 class="text-base font-semibold tracking-tight sm:text-lg">
                Import Proyek dari CV
              </h2>
              <p class="text-xs" style="color: var(--fg-muted)">
                Upload file CV (PDF/TXT) atau tempel teks CV — pilih dan edit proyek sebelum dimasukkan ke portfolio.
              </p>
            </div>
          </div>

          <button
            type="button"
            class="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:opacity-80"
            style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            aria-label="Tutup modal"
            @click="emit('close')"
          >
            <X class="h-4 w-4" />
          </button>
        </div>

        <!-- Scrollable Body -->
        <div class="modal-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          <!-- Input Source Controls (always visible until extracted, or toggleable afterwards) -->
          <div
            v-if="!hasExtracted"
            class="space-y-4"
          >
            <!-- Mode Switcher & Scope -->
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="inline-flex rounded-full p-1" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
                <button
                  type="button"
                  class="cursor-pointer rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold transition-colors"
                  :style="{
                    backgroundColor: inputMode === 'file' ? 'var(--fg)' : 'transparent',
                    color: inputMode === 'file' ? 'var(--bg)' : 'var(--fg-muted)',
                  }"
                  @click="inputMode = 'file'"
                >
                  Upload PDF / TXT
                </button>
                <button
                  type="button"
                  class="cursor-pointer rounded-full px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold transition-colors"
                  :style="{
                    backgroundColor: inputMode === 'paste' ? 'var(--fg)' : 'transparent',
                    color: inputMode === 'paste' ? 'var(--bg)' : 'var(--fg-muted)',
                  }"
                  @click="inputMode = 'paste'"
                >
                  Paste Teks CV
                </button>
              </div>

              <button
                type="button"
                class="cursor-pointer font-mono-tech text-[11px] font-semibold underline-offset-4 hover:underline"
                style="color: var(--acc)"
                @click="loadSampleCvText"
              >
                Coba dengan Contoh CV
              </button>
            </div>

            <!-- 1-click Profile CV shortcut if uploaded PDF exists in Profile tab -->
            <div
              v-if="hasDirectProfileCv"
              class="flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3"
              style="background-color: var(--acc-soft); border: 1px solid var(--border)"
            >
              <div class="flex items-center gap-2.5 text-xs">
                <FileText class="h-4 w-4 shrink-0" style="color: var(--acc)" />
                <span>
                  CV sudah terpasang di Profil:
                  <strong class="font-mono-tech">{{ profileCvFileName || 'CV.pdf' }}</strong>
                </span>
              </div>
              <button
                type="button"
                :disabled="extracting"
                class="pill-solid h-8 cursor-pointer px-3.5 font-mono-tech text-[10.5px] font-semibold uppercase disabled:opacity-60"
                @click="useProfileCv"
              >
                <span>{{ extracting ? 'Memproses...' : 'Ekstrak dari CV Profil' }}</span>
              </button>
            </div>

            <div
              v-else-if="hasExternalProfileCv"
              class="rounded-xl px-4 py-2.5 text-xs"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg-muted)"
            >
              CV di Profil saat ini berupa tautan eksternal. Upload file <code>.pdf</code> di bawah atau paste isi teks CV untuk mengekstrak proyek.
            </div>

            <!-- File Dropzone -->
            <div
              v-if="inputMode === 'file'"
              class="rounded-2xl border-2 border-dashed p-7 text-center transition-colors"
              :style="{
                borderColor: isDragging ? 'var(--acc)' : 'var(--border-strong)',
                backgroundColor: isDragging ? 'var(--acc-soft)' : 'var(--bg-subtle)',
              }"
              @dragover.prevent="isDragging = true"
              @dragleave.prevent="isDragging = false"
              @drop.prevent="onDropFile"
            >
              <div
                class="mx-auto flex h-11 w-11 items-center justify-center rounded-xl"
                style="background-color: var(--bg-card); border: 1px solid var(--border)"
              >
                <Upload class="h-5 w-5" style="color: var(--acc)" />
              </div>

              <div class="mt-3 text-sm font-semibold">
                {{ selectedFile ? selectedFile.name : 'Drag & drop file CV di sini' }}
              </div>
              <p class="mt-1 text-xs" style="color: var(--fg-muted)">
                Mendukung format <strong>.pdf</strong>, <strong>.txt</strong>, dan <strong>.md</strong> (maks. 6 MB)
              </p>

              <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
                <label class="pill-solid h-9 cursor-pointer px-4 font-mono-tech text-[11px] font-semibold uppercase">
                  <Upload class="h-3.5 w-3.5" />
                  <span>{{ selectedFile ? 'Pilih File Lain' : 'Pilih File CV' }}</span>
                  <input
                    type="file"
                    accept="application/pdf,.pdf,.txt,.md,text/plain,text/markdown"
                    class="hidden"
                    @change="onFileInputChange"
                  />
                </label>
              </div>
            </div>

            <!-- Paste CV Textarea -->
            <div v-else class="space-y-2">
              <label class="block font-mono-tech text-[10.5px] uppercase" style="color: var(--fg-muted)">
                Tempel Teks CV atau Bagian Projects
              </label>
              <textarea
                v-model="pastedText"
                rows="9"
                placeholder="Tempel seluruh isi CV atau daftar proyek dari PDF/Word/LinkedIn di sini...&#10;&#10;Contoh:&#10;PROJECTS&#10;PUGO (Pura Teng N Go) — Enterprise Overtime System | Jan 2025 - Mar 2025&#10;Role: Product Owner & System Analyst&#10;• Merancang ERD dan mengelola sprint Jira Kanban..."
                class="w-full rounded-xl p-3.5 font-mono-tech text-xs leading-relaxed focus:outline-none"
                style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
              />
            </div>

            <!-- Extraction Scope & Parser Options -->
            <div
              class="flex flex-wrap items-center justify-between gap-3 rounded-xl p-3.5"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            >
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
                  Cakupan Bagian:
                </span>
                <button
                  type="button"
                  class="cursor-pointer rounded-full px-3 py-1 font-mono-tech text-[10.5px] font-semibold transition-colors"
                  :style="{
                    backgroundColor: scope === 'projects' ? 'var(--fg)' : 'var(--bg-card)',
                    color: scope === 'projects' ? 'var(--bg)' : 'var(--fg-muted)',
                    border: '1px solid var(--border)',
                  }"
                  @click="scope = 'projects'"
                >
                  Bagian Projects
                </button>
                <button
                  type="button"
                  class="cursor-pointer rounded-full px-3 py-1 font-mono-tech text-[10.5px] font-semibold transition-colors"
                  :style="{
                    backgroundColor: scope === 'projects-and-experience' ? 'var(--fg)' : 'var(--bg-card)',
                    color: scope === 'projects-and-experience' ? 'var(--bg)' : 'var(--fg-muted)',
                    border: '1px solid var(--border)',
                  }"
                  @click="scope = 'projects-and-experience'"
                >
                  Projects + Pengalaman Kerja
                </button>
              </div>

              <div v-if="aiCvAvailable" class="flex items-center gap-2">
                <span class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
                  Ekstraktor:
                </span>
                <button
                  type="button"
                  class="cursor-pointer rounded-full px-3 py-1 font-mono-tech text-[10.5px] font-semibold transition-colors"
                  :style="{
                    backgroundColor: parserMode === 'ai' ? 'var(--acc)' : 'var(--bg-card)',
                    color: parserMode === 'ai' ? 'var(--acc-contrast)' : 'var(--fg-muted)',
                    border: '1px solid var(--border)',
                  }"
                  @click="parserMode = parserMode === 'ai' ? 'smart' : 'ai'"
                >
                  {{ parserMode === 'ai' ? 'AI Enhanced (EN/ID)' : 'Smart Parser' }}
                </button>
              </div>
            </div>
          </div>

          <!-- Error Banner -->
          <div
            v-if="extractError"
            class="flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs font-medium"
            style="background-color: rgba(225, 29, 72, 0.1); border: 1px solid rgba(225, 29, 72, 0.35); color: #E11D48"
          >
            <AlertTriangle class="mt-0.5 h-4 w-4 shrink-0" />
            <span>{{ extractError }}</span>
          </div>

          <!-- Extracted Candidates Review View -->
          <div v-if="hasExtracted" class="space-y-4">
            <!-- Summary & Toolbar -->
            <div
              class="flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            >
              <div class="space-y-0.5">
                <div class="flex flex-wrap items-center gap-2 text-sm font-semibold">
                  <CheckCircle2 v-if="candidates.length > 0" class="h-4 w-4" style="color: var(--emerald)" />
                  <AlertTriangle v-else class="h-4 w-4 text-amber-500" />
                  <span>
                    {{
                      candidates.length > 0
                        ? `Ditemukan ${candidates.length} kandidat proyek`
                        : 'Tidak ada proyek terdeteksi'
                    }}
                  </span>
                  <span
                    v-if="metaInfo.totalPages > 0"
                    class="rounded-full px-2 py-0.5 font-mono-tech text-[10px]"
                    style="background-color: var(--bg-card); border: 1px solid var(--border); color: var(--fg-muted)"
                  >
                    {{ metaInfo.totalPages }} hal · {{ metaInfo.linksFound }} link
                  </span>
                </div>
                <div class="font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">
                  Sumber: {{ metaInfo.sourceName || 'Teks CV' }} · {{ selectedCandidates.length }} dipilih
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2">
                <button
                  v-if="candidates.length > 0"
                  type="button"
                  class="pill-outline h-8 cursor-pointer px-3 font-mono-tech text-[10px] font-semibold uppercase"
                  @click="toggleSelectAll(selectedCandidates.length < candidates.length)"
                >
                  {{ selectedCandidates.length < candidates.length ? 'Pilih Semua' : 'Batal Pilih' }}
                </button>
                <button
                  type="button"
                  class="pill-outline h-8 cursor-pointer px-3 font-mono-tech text-[10px] font-semibold uppercase"
                  @click="showRawTextEditor = !showRawTextEditor"
                >
                  {{ showRawTextEditor ? 'Tutup Teks CV' : 'Edit Teks & Ekstrak Ulang' }}
                </button>
                <button
                  type="button"
                  class="pill-outline h-8 cursor-pointer px-3 font-mono-tech text-[10px] font-semibold uppercase"
                  @click="resetModalState"
                >
                  Ganti Sumber
                </button>
              </div>
            </div>

            <!-- Warnings (e.g. fallback section or scanned PDF) -->
            <div
              v-for="(warn, wIdx) in metaInfo.warnings"
              :key="`warn-${wIdx}`"
              class="flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs leading-relaxed"
              style="background-color: rgba(217, 119, 6, 0.12); border: 1px solid rgba(217, 119, 6, 0.35)"
            >
              <AlertTriangle class="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
              <span>{{ warn }}</span>
            </div>

            <!-- Optional Inline Raw Text Tweaker & Re-extract -->
            <div
              v-if="showRawTextEditor"
              class="space-y-3 rounded-xl p-4"
              style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
            >
              <div class="flex flex-wrap items-center justify-between gap-2">
                <span class="font-mono-tech text-[10.5px] font-semibold uppercase" style="color: var(--fg-muted)">
                  Teks CV Terbaca (Dapat Diedit Sebelum Ekstrak Ulang)
                </span>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    class="cursor-pointer rounded-full px-2.5 py-1 font-mono-tech text-[10px] font-semibold"
                    :style="{
                      backgroundColor: scope === 'projects' ? 'var(--fg)' : 'var(--bg-card)',
                      color: scope === 'projects' ? 'var(--bg)' : 'var(--fg-muted)',
                      border: '1px solid var(--border)',
                    }"
                    @click="scope = 'projects'"
                  >
                    Projects
                  </button>
                  <button
                    type="button"
                    class="cursor-pointer rounded-full px-2.5 py-1 font-mono-tech text-[10px] font-semibold"
                    :style="{
                      backgroundColor: scope === 'projects-and-experience' ? 'var(--fg)' : 'var(--bg-card)',
                      color: scope === 'projects-and-experience' ? 'var(--bg)' : 'var(--fg-muted)',
                      border: '1px solid var(--border)',
                    }"
                    @click="scope = 'projects-and-experience'"
                  >
                    + Pengalaman
                  </button>
                </div>
              </div>

              <textarea
                v-model="pastedText"
                rows="7"
                class="w-full rounded-xl p-3 font-mono-tech text-xs leading-relaxed focus:outline-none"
                style="background-color: var(--bg-card); border: 1px solid var(--border); color: var(--fg)"
              />

              <div class="flex justify-end">
                <button
                  type="button"
                  :disabled="extracting"
                  class="pill-solid h-8 cursor-pointer px-4 font-mono-tech text-[10.5px] font-semibold uppercase disabled:opacity-60"
                  @click="runTextExtraction(metaInfo.sourceName || 'Teks CV')"
                >
                  <RefreshCw class="h-3.5 w-3.5" :class="extracting ? 'animate-spin' : ''" />
                  <span>{{ extracting ? 'Mengekstrak...' : 'Ekstrak Ulang' }}</span>
                </button>
              </div>
            </div>

            <!-- Candidate Cards -->
            <div class="space-y-3">
              <div
                v-for="(cand, cIdx) in candidates"
                :key="`cand-${cIdx}-${cand.project.id}`"
                class="rounded-2xl p-4 transition-colors"
                :style="{
                  backgroundColor: cand.selected ? 'var(--bg-card)' : 'var(--bg-subtle)',
                  border: `1px solid ${cand.selected ? cand.project.accentHex : 'var(--border)'}`,
                  opacity: cand.selected ? 1 : 0.72,
                }"
              >
                <!-- Card Top Row -->
                <div class="flex items-start justify-between gap-3">
                  <div class="flex min-w-0 flex-1 items-start gap-3">
                    <button
                      type="button"
                      class="mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors"
                      :style="{
                        backgroundColor: cand.selected ? cand.project.accentHex : 'transparent',
                        border: `1.5px solid ${cand.selected ? cand.project.accentHex : 'var(--border-strong)'}`,
                        color: '#ffffff',
                      }"
                      :aria-pressed="cand.selected"
                      @click="cand.selected = !cand.selected"
                    >
                      <Check v-if="cand.selected" class="h-3.5 w-3.5" />
                    </button>

                    <div class="min-w-0 flex-1 space-y-1.5">
                      <div class="flex flex-wrap items-center gap-2">
                        <input
                          v-model="cand.project.title"
                          type="text"
                          class="min-w-[180px] flex-1 rounded-lg px-2 py-1 text-sm font-semibold focus:outline-none"
                          style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                        />
                        <span
                          class="rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-semibold"
                          style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg-muted)"
                        >
                          {{ sectionBadgeLabel(cand.sourceSection) }}
                        </span>
                        <span
                          v-if="cand.period"
                          class="rounded-full px-2 py-0.5 font-mono-tech text-[10px]"
                          style="background-color: var(--bg-subtle); color: var(--fg-muted)"
                        >
                          {{ cand.period }}
                        </span>
                        <span
                          v-if="cand.isDuplicate"
                          class="rounded-full px-2 py-0.5 font-mono-tech text-[10px] font-semibold"
                          style="background-color: rgba(217, 119, 6, 0.16); color: #D97706"
                        >
                          Judul mirip sudah ada
                        </span>
                      </div>

                      <div class="flex flex-wrap items-center gap-2 text-xs" style="color: var(--fg-muted)">
                        <span>{{ cand.project.role.en }}</span>
                        <span>·</span>
                        <span>{{ cand.project.stack.slice(0, 4).join(', ') }}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    class="flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 font-mono-tech text-[10px] font-semibold uppercase"
                    style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg-muted)"
                    @click="cand.expanded = !cand.expanded"
                  >
                    <span>{{ cand.expanded ? 'Ringkas' : 'Edit Detail' }}</span>
                    <ChevronUp v-if="cand.expanded" class="h-3.5 w-3.5" />
                    <ChevronDown v-else class="h-3.5 w-3.5" />
                  </button>
                </div>

                <!-- Expanded Editable Details -->
                <div v-if="cand.expanded" class="mt-4 space-y-3 border-t pt-4" style="border-color: var(--border)">
                  <div class="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Kategori</label>
                      <AdminSelect v-model="cand.project.category" :options="categoryOptions" size="sm" />
                    </div>
                    <div>
                      <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Peran (Role)</label>
                      <input
                        v-model="cand.project.role.en"
                        type="text"
                        class="h-9 w-full rounded-xl px-2.5 text-xs"
                        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                        @input="syncIdField(cand.project.role)"
                      />
                    </div>
                    <div>
                      <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Subjudul / Organisasi</label>
                      <input
                        v-model="cand.project.subtitle.en"
                        type="text"
                        class="h-9 w-full rounded-xl px-2.5 text-xs"
                        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                        @input="syncIdField(cand.project.subtitle)"
                      />
                    </div>
                  </div>

                  <div>
                    <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Ringkasan Proyek</label>
                    <textarea
                      v-model="cand.project.overview.en"
                      rows="2"
                      class="w-full rounded-xl p-2.5 text-xs leading-relaxed"
                      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                      @input="syncIdField(cand.project.overview)"
                    />
                  </div>

                  <div class="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Tech Stack (pisah koma)</label>
                      <input
                        :value="cand.project.stack.join(', ')"
                        type="text"
                        class="h-9 w-full rounded-xl px-2.5 font-mono-tech text-xs"
                        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                        @change="updateCandidateStack(cand, ($event.target as HTMLInputElement).value)"
                      />
                    </div>
                    <div>
                      <label class="mb-1 block font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">External URL (opsional)</label>
                      <div class="flex items-center gap-1.5">
                        <input
                          v-model="cand.project.externalUrl"
                          type="url"
                          placeholder="https://..."
                          class="h-9 flex-1 rounded-xl px-2.5 text-xs"
                          style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                          @input="cand.project.externalLabel = (cand.project.externalUrl || '').replace(/^https?:\/\//i, '').replace(/\/+$/, '')"
                        />
                        <a
                          v-if="cand.project.externalUrl"
                          :href="cand.project.externalUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                          style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                        >
                          <ExternalLink class="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <!-- Extracted 3 Metrics Preview -->
                  <div class="grid gap-2 sm:grid-cols-3">
                    <div
                      v-for="(m, mIdx) in cand.project.metrics"
                      :key="`cm-${cIdx}-${mIdx}`"
                      class="rounded-xl p-2.5"
                      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
                    >
                      <input
                        v-model="m.label.en"
                        type="text"
                        class="w-full bg-transparent font-mono-tech text-[10px] uppercase focus:outline-none"
                        style="color: var(--fg-muted)"
                        @input="syncIdField(m.label)"
                      />
                      <input
                        v-model="m.value"
                        type="text"
                        class="mt-0.5 w-full bg-transparent text-xs font-bold focus:outline-none"
                      />
                    </div>
                  </div>

                  <!-- Extracted Highlights -->
                  <div>
                    <div class="mb-1 font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
                      Poin Kontribusi ({{ cand.project.highlights.en.length }})
                    </div>
                    <ul class="space-y-1.5 text-xs leading-relaxed" style="color: var(--fg-muted)">
                      <li
                        v-for="(hl, hIdx) in cand.project.highlights.en"
                        :key="`hl-${cIdx}-${hIdx}`"
                        class="flex items-start gap-2 rounded-lg px-2.5 py-1.5"
                        style="background-color: var(--bg-subtle)"
                      >
                        <span class="mt-0.5 font-mono-tech text-[10px]" :style="{ color: cand.project.accentHex }">•</span>
                        <span class="flex-1" style="color: var(--fg)">{{ hl }}</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sticky Footer -->
        <div class="flex flex-wrap items-center justify-between gap-3 hairline-t px-5 py-4 sm:px-6" style="background-color: var(--bg-card)">
          <div v-if="hasExtracted && candidates.length > 0" class="flex items-center gap-2 text-xs">
            <label class="flex cursor-pointer items-center gap-2 select-none" style="color: var(--fg-muted)">
              <input v-model="replaceExisting" type="checkbox" class="h-3.5 w-3.5 accent-blue-600" />
              <span>Ganti daftar proyek saat ini (jika tidak dicentang, akan ditambahkan)</span>
            </label>
          </div>
          <div v-else class="text-xs" style="color: var(--fg-muted)">
            Hasil import masuk ke editor draft — klik "Simpan Perubahan" setelah meninjau.
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              class="pill-outline h-9 cursor-pointer px-4 font-mono-tech text-[11px] font-semibold uppercase"
              @click="emit('close')"
            >
              Batal
            </button>

            <button
              v-if="!hasExtracted"
              type="button"
              :disabled="extracting"
              class="pill-solid h-9 cursor-pointer px-5 font-mono-tech text-[11px] font-semibold uppercase disabled:opacity-60"
              @click="handlePrimaryExtract"
            >
              <Sparkles class="h-3.5 w-3.5" />
              <span>{{ extracting ? 'Mengekstrak CV...' : 'Ekstrak Proyek' }}</span>
            </button>

            <button
              v-else
              type="button"
              :disabled="selectedCandidates.length === 0"
              class="pill-solid h-9 cursor-pointer px-5 font-mono-tech text-[11px] font-semibold uppercase disabled:opacity-50"
              @click="confirmImport"
            >
              <CheckCircle2 class="h-3.5 w-3.5" />
              <span>
                {{
                  replaceExisting
                    ? `Gunakan ${selectedCandidates.length} Proyek Ini`
                    : `Tambahkan ${selectedCandidates.length} Proyek`
                }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </Teleport>
</template>
