<script setup lang="ts">
import type { Locale, ProjectCase } from '~/data/portfolio'

defineProps<{
  project: ProjectCase
  locale: Locale
}>()

const pugoStages = ['SPL Submit', 'Supervisor Sign', 'HR Verification', 'Payroll Export']

const aqiRegions = [
  { name: 'Kelapa Gading', pct: 98 },
  { name: 'Bunderan HI', pct: 95 },
  { name: 'Jagakarsa', pct: 92 },
  { name: 'Lubang Buaya', pct: 90 },
  { name: 'Kebon Jeruk', pct: 89 },
]

const svmFeatures = [
  'Glucose',
  'BMI',
  'Age',
  'Insulin',
  'Blood Pressure',
  'Pedigree',
  'Skin',
  'Pregnancies',
]

const analyticsBars = [44, 70, 56, 92, 78]
</script>

<template>
  <!-- 01 PUGO SPL UI Flow -->
  <div v-if="project.preview === 'pugo'" class="space-y-4">
    <div class="grid grid-cols-4 gap-3">
      <div
        v-for="(st, sIdx) in pugoStages"
        :key="st"
        class="rounded-xl p-3.5"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
      >
        <div class="font-mono-tech text-[10px] font-bold" style="color: #2563EB">
          STAGE 0{{ sIdx + 1 }}
        </div>
        <div class="mt-1 text-sm font-semibold" style="color: var(--fg)">{{ st }}</div>
        <div class="mt-3 h-1.5 w-full overflow-hidden rounded-full" style="background-color: var(--border)">
          <div
            class="h-full rounded-full"
            :style="{ width: `${25 * (sIdx + 1)}%`, backgroundColor: '#2563EB' }"
          />
        </div>
      </div>
    </div>
    <div
      class="flex items-center justify-between rounded-xl px-4 py-3"
      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
    >
      <span class="font-mono-tech text-xs" style="color: var(--fg)">
        PT. Pura Barutama Paper Mill 3 · Relational ERD + MySQL + Jira Kanban
      </span>
      <span
        class="rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-white"
        style="background-color: #059669"
      >
        Zero Manual SPL Errors
      </span>
    </div>
  </div>

  <!-- 02 AquaSense IoT Telemetry -->
  <div v-else-if="project.preview === 'aquasense'" class="grid grid-cols-2 gap-4">
    <div class="rounded-xl p-4" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
      <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">pH Sensor Readout</div>
      <div class="font-didone mt-1 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl" style="color: #0891B2">
        7.2 <span class="text-lg font-medium">Normal</span>
      </div>
      <div class="mt-3 h-2 w-full rounded-full" style="background-color: var(--border)">
        <div class="h-full w-3/4 rounded-full" style="background-color: #0891B2" />
      </div>
    </div>
    <div class="rounded-xl p-4" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
      <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Turbidity &amp; Level</div>
      <div class="font-didone mt-1 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl" style="color: #059669">5 NTU · 75%</div>
      <div class="mt-3 font-mono-tech text-[11px]" style="color: var(--fg-muted)">
        Arduino Uno + ESP8266 WiFi → Cloud Sync
      </div>
    </div>
  </div>

  <!-- 03 BeautyBank Kotlin + Firebase -->
  <div v-else-if="project.preview === 'beautybank'" class="grid grid-cols-2 gap-4">
    <div class="rounded-xl p-4" style="background-color: var(--bg-subtle); border: 1px solid var(--border)">
      <div class="flex items-center justify-between">
        <span
          class="rounded px-2 py-0.5 font-mono-tech text-[10px] font-bold text-white"
          style="background-color: #E11D48"
        >
          OUR PRODUCT
        </span>
        <span class="font-mono-tech text-[10px]" style="color: var(--emerald)">● Firebase Sync</span>
      </div>
      <div class="mt-3 text-lg font-semibold" style="color: var(--fg)">Serum &amp; Lip Tint Catalog</div>
      <div class="mt-2 flex items-center justify-between font-mono-tech text-xs" style="color: var(--fg-muted)">
        <span>Rp 62.100</span>
        <span class="rounded px-2 py-0.5" style="border: 1px solid var(--border)">− &nbsp;1&nbsp; +</span>
      </div>
    </div>
    <div
      class="flex flex-col justify-between rounded-xl p-4"
      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
    >
      <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">Architecture Stack</div>
      <div class="text-base font-medium" style="color: var(--fg)">Kotlin · Android Studio · Realtime JSON</div>
      <div class="font-mono-tech text-[11px]" style="color: #E11D48">Instant inventory mutation sync</div>
    </div>
  </div>

  <!-- 04 Jakarta AQI Random Forest -->
  <div v-else-if="project.preview === 'aqi'" class="space-y-3">
    <div v-for="reg in aqiRegions" :key="reg.name" class="flex items-center gap-3 font-mono-tech text-xs">
      <span class="w-32 shrink-0" style="color: var(--fg)">{{ reg.name }}</span>
      <div class="h-2.5 flex-1 overflow-hidden rounded-full" style="background-color: var(--border)">
        <div class="h-full rounded-full" :style="{ width: `${reg.pct}%`, backgroundColor: '#059669' }" />
      </div>
      <span class="w-12 text-right font-semibold" style="color: #059669">{{ reg.pct }}%</span>
    </div>
  </div>

  <!-- 05 Predict Diabetes SVM -->
  <div v-else-if="project.preview === 'diabetes'" class="space-y-4">
    <div class="flex flex-wrap gap-2">
      <span
        v-for="feat in svmFeatures"
        :key="feat"
        class="rounded-full px-3 py-1 font-mono-tech text-[11px]"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
      >
        {{ feat }}
      </span>
    </div>
    <div
      class="flex items-center justify-between rounded-xl p-4"
      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
    >
      <div>
        <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">SVM Kernel Classification</div>
        <div class="font-editorial text-xl font-semibold sm:text-2xl" style="color: #D97706">
          8 Clinical Determinants → Live Streamlit App
        </div>
      </div>
    </div>
  </div>

  <!-- 06 NDA-Safe Template: Configurable Gacha & Event Spin -->
  <div v-else-if="project.preview === 'gacha'" class="grid grid-cols-12 items-center gap-4">
    <div
      class="col-span-5 flex flex-col items-center justify-center rounded-xl p-4"
      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
    >
      <div
        class="relative flex h-24 w-24 items-center justify-center rounded-full transition-transform duration-700 ease-out group-hover:rotate-[165deg]"
        :style="{
          backgroundColor: 'var(--bg-card)',
          border: `2px solid ${project.accentHex}`,
          boxShadow: `0 8px 24px -10px ${project.accentHex}55`,
        }"
      >
        <div
          class="absolute inset-2 rounded-full border border-dashed"
          :style="{ borderColor: `${project.accentHex}70` }"
        />
        <div
          class="absolute h-14 w-px opacity-50"
          :style="{ backgroundColor: project.accentHex }"
        />
        <div
          class="absolute h-px w-14 opacity-50"
          :style="{ backgroundColor: project.accentHex }"
        />
        <span
          class="z-10 flex h-8 w-8 items-center justify-center rounded-full font-mono-tech text-[9px] font-bold"
          :style="{
            backgroundColor: `${project.accentHex}24`,
            border: `1px solid ${project.accentHex}`,
            color: 'var(--fg)',
          }"
        >
          SPIN
        </span>
      </div>
      <span class="mt-2.5 font-mono-tech text-[10px] uppercase tracking-wider" style="color: var(--fg-muted)">
        {{ locale === 'id' ? 'Mesin Undian & Event' : 'Configurable Wheel Engine' }}
      </span>
    </div>

    <div class="col-span-7 space-y-2.5">
      <div
        class="flex items-center justify-between rounded-xl px-3.5 py-2.5"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
      >
        <span class="font-mono-tech text-[11px] font-medium" style="color: var(--fg)">
          {{ locale === 'id' ? 'Kampanye Aktif Multi-Wilayah' : 'Multi-Region Live Campaigns' }}
        </span>
        <span
          class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold"
          :style="{ backgroundColor: `${project.accentHex}1f`, border: `1px solid ${project.accentHex}45`, color: 'var(--fg)' }"
        >
          <span class="h-1.5 w-1.5 rounded-full" :style="{ backgroundColor: project.accentHex }" />
          {{ project.metrics[0]?.value || '7+ Live' }}
        </span>
      </div>

      <div
        class="rounded-xl px-3.5 py-2.5"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
      >
        <div class="flex items-center justify-between font-mono-tech text-[10.5px]">
          <span style="color: var(--fg)">Anti-Double-Spin Lock</span>
          <span style="color: var(--emerald)">● Verified</span>
        </div>
        <div class="mt-1 font-mono-tech text-[10px]" style="color: var(--fg-muted)">
          {{ locale === 'id' ? 'Peta Event · Caching Offline · WebView Siap Pakai' : 'Event Map · Service Worker Cache · WebView Ready' }}
        </div>
      </div>

      <div
        class="flex items-center justify-between rounded-xl px-3.5 py-2.5 font-mono-tech text-[10.5px]"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
      >
        <span style="color: var(--fg)">Signed CSV Stream (100k+ Rows)</span>
        <span style="color: var(--fg-muted)">6 Locales</span>
      </div>
    </div>
  </div>

  <!-- 07 NDA-Safe Template: Multilingual E-Commerce & Subscription -->
  <div v-else-if="project.preview === 'ecommerce'" class="space-y-3">
    <div
      class="flex items-center justify-between rounded-xl px-3.5 py-2"
      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
    >
      <span class="font-mono-tech text-[10.5px] font-semibold" style="color: var(--fg)">
        {{ locale === 'id' ? 'ETALASE B2B2C · CHECKOUT TERINTEGRASI' : 'B2B2C STOREFRONT · PAYMENT CHECKOUT' }}
      </span>
      <div class="flex items-center gap-1">
        <span
          v-for="lang in ['EN', 'JA', 'ID', 'KO', 'ZH']"
          :key="lang"
          class="rounded px-1.5 py-0.5 font-mono-tech text-[9px] font-medium"
          style="background-color: var(--bg-card); border: 1px solid var(--border); color: var(--fg-muted)"
        >
          {{ lang }}
        </span>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3.5">
      <div
        class="flex flex-col justify-between rounded-xl p-3.5 transition-transform duration-300 group-hover:-translate-y-0.5"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
      >
        <div class="flex items-center justify-between">
          <span
            class="inline-flex items-center gap-1.5 rounded px-2 py-0.5 font-mono-tech text-[9.5px] font-semibold"
            :style="{ backgroundColor: `${project.accentHex}1f`, border: `1px solid ${project.accentHex}45`, color: 'var(--fg)' }"
          >
            QR-AGENT BUNDLE
          </span>
          <span class="font-mono-tech text-[10px] font-semibold" style="color: var(--emerald)">● Active</span>
        </div>
        <div class="my-2.5">
          <div class="text-sm font-semibold" style="color: var(--fg)">
            {{ locale === 'id' ? 'Katalog Produk & Paket Langganan' : 'Storefront Catalog & Recurring Plan' }}
          </div>
          <div class="mt-0.5 font-mono-tech text-[10.5px]" style="color: var(--fg-muted)">
            Cutoff RPC · Tax &amp; Shipping Bundles
          </div>
        </div>
        <div class="flex items-center justify-between font-mono-tech text-[10px]">
          <span style="color: var(--fg-muted)">Multi-Currency</span>
          <span class="font-semibold" style="color: var(--fg)">{{ project.metrics[0]?.value || '5 Locales' }}</span>
        </div>
      </div>

      <div
        class="flex flex-col justify-between rounded-xl p-3.5"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
      >
        <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
          {{ locale === 'id' ? 'Konsol Admin Multi-Tab' : 'Tabbed Admin Console' }}
        </div>
        <div class="space-y-1.5 my-2">
          <div class="flex items-center justify-between font-mono-tech text-[10.5px]" style="color: var(--fg)">
            <span>Realtime Inventory Control</span>
            <span style="color: var(--emerald)">OK</span>
          </div>
          <div class="flex items-center justify-between font-mono-tech text-[10.5px]" style="color: var(--fg)">
            <span>Mid-Cycle Subscription Sync</span>
            <span style="color: var(--emerald)">OK</span>
          </div>
        </div>
        <div class="font-mono-tech text-[10px]" style="color: var(--fg-muted)">
          Automated Vitest E2E Validated
        </div>
      </div>
    </div>
  </div>

  <!-- 08 NDA-Safe Template: Real-Time Venue Check-In & Scoring -->
  <div v-else-if="project.preview === 'nfc-venue'" class="grid grid-cols-12 items-center gap-4">
    <div
      class="col-span-5 flex flex-col items-center justify-center rounded-xl p-4"
      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
    >
      <div class="relative flex h-20 w-20 items-center justify-center">
        <span
          class="absolute inset-0 rounded-full border border-dashed transition-transform duration-700 group-hover:scale-110"
          :style="{ borderColor: `${project.accentHex}66` }"
        />
        <span
          class="absolute inset-2 rounded-full border opacity-60 transition-transform duration-500 group-hover:scale-105"
          :style="{ borderColor: project.accentHex }"
        />
        <div
          class="z-10 flex h-11 w-11 items-center justify-center rounded-xl font-mono-tech text-[11px] font-bold"
          :style="{
            backgroundColor: `${project.accentHex}22`,
            border: `1px solid ${project.accentHex}`,
            color: 'var(--fg)',
          }"
        >
          NFC
        </div>
      </div>
      <span class="mt-2 font-mono-tech text-[10px] uppercase tracking-wider" style="color: var(--fg-muted)">
        {{ locale === 'id' ? 'Tap Kartu & Sesi Venue' : 'Contactless Tap Check-In' }}
      </span>
    </div>

    <div class="col-span-7 space-y-2.5">
      <div
        class="flex items-center justify-between rounded-xl px-3.5 py-2.5"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
      >
        <span class="font-mono-tech text-[11px] font-semibold" style="color: var(--fg)">Table #04 · Live Scoreboard</span>
        <span class="font-mono-tech text-[10px] font-semibold" style="color: var(--emerald)">● LIVE SYNC</span>
      </div>
      <div
        class="rounded-xl px-3.5 py-2.5 font-mono-tech text-[10.5px]"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
      >
        27-Permission RBAC Guard + Auto Rotation Parser
      </div>
      <div
        class="rounded-xl px-3.5 py-2.5 font-mono-tech text-[10px]"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg-muted)"
      >
        {{ locale === 'id' ? 'Cache Offline IndexedDB + Sinkronisasi Cloud Real-Time' : 'IndexedDB Offline Queue + Realtime Cloud Snapshot' }}
      </div>
    </div>
  </div>

  <!-- 09 NDA-Safe Template: Multi-Portal Recruitment Ecosystem -->
  <div v-else-if="project.preview === 'recruitment'" class="space-y-2.5">
    <div
      v-for="(portal, idx) in [
        {
          step: 'PORTAL 01',
          name: locale === 'id' ? 'Portal Kandidat & Profil' : 'Candidate & Portfolio Portal',
          tag: 'Responsive UI · 5 Locales',
        },
        {
          step: 'PORTAL 02',
          name: locale === 'id' ? 'Portal Perusahaan & Lowongan' : 'Corporate Employer Pipeline',
          tag: 'Edge API + Job Screening',
        },
        {
          step: 'PORTAL 03',
          name: locale === 'id' ? 'Panel Admin & Analitik Lintas Negara' : 'Admin Workspace & Analytics',
          tag: 'SQL + Maps + Charts',
        },
      ]"
      :key="portal.step"
      class="flex items-center justify-between rounded-xl px-4 py-2.5 transition-transform duration-300"
      :class="idx % 2 === 0 ? 'group-hover:translate-x-1' : 'group-hover:-translate-x-1'"
      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
    >
      <div class="flex items-center gap-3 min-w-0">
        <span
          class="shrink-0 rounded px-2 py-0.5 font-mono-tech text-[9.5px] font-bold"
          :style="{ backgroundColor: `${project.accentHex}1f`, border: `1px solid ${project.accentHex}45`, color: 'var(--fg)' }"
        >
          {{ portal.step }}
        </span>
        <span class="truncate text-xs font-semibold" style="color: var(--fg)">{{ portal.name }}</span>
      </div>
      <span class="shrink-0 font-mono-tech text-[10px]" style="color: var(--fg-muted)">{{ portal.tag }}</span>
    </div>
  </div>

  <!-- 10 NDA-Safe Template: Certification Exam & ID-OCR Portal -->
  <div v-else-if="project.preview === 'ocr-exam'" class="grid grid-cols-2 gap-4">
    <div
      class="relative flex flex-col justify-between overflow-hidden rounded-xl p-4"
      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
    >
      <div
        class="pointer-events-none absolute inset-x-3 top-8 h-[2px] opacity-80 transition-all duration-700 group-hover:top-[76%]"
        :style="{ backgroundColor: project.accentHex, boxShadow: `0 0 10px ${project.accentHex}` }"
      />
      <div class="flex items-center justify-between font-mono-tech text-[10px]">
        <span class="font-semibold" style="color: var(--fg)">ID-OCR VERIFIER</span>
        <span style="color: var(--emerald)">FUZZY MATCH</span>
      </div>
      <div class="my-3 flex items-center gap-3">
        <div
          class="h-10 w-10 shrink-0 rounded-lg"
          style="background-color: var(--bg-card); border: 1px solid var(--border)"
        />
        <div class="flex-1 space-y-1.5">
          <div class="h-2 w-4/5 rounded" style="background-color: var(--border-strong)" />
          <div class="h-2 w-1/2 rounded" style="background-color: var(--border)" />
        </div>
      </div>
      <div class="flex items-center justify-between font-mono-tech text-[10px]" style="color: var(--fg-muted)">
        <span>Automated KTP / ID Parse</span>
        <span style="color: var(--emerald)">SYNCED</span>
      </div>
    </div>

    <div
      class="flex flex-col justify-between rounded-xl p-4"
      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
    >
      <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
        {{ locale === 'id' ? 'Modul Sertifikasi & Ujian' : 'Exam & Certification Ops' }}
      </div>
      <div class="space-y-1.5 my-2 text-xs font-medium" style="color: var(--fg)">
        <div>• Server-Time Anti-Drift Timer</div>
        <div>• Socket Real-Time + Proctoring</div>
        <div>• Bulk Cards &amp; PDF/Excel Export</div>
      </div>
      <div class="font-mono-tech text-[10px]" style="color: var(--fg-muted)">
        Enterprise Role &amp; Audit Ready
      </div>
    </div>
  </div>

  <!-- 11 NDA-Safe Template: QR Tax-Refund & Analytics Suite -->
  <div v-else-if="project.preview === 'tax-analytics'" class="grid grid-cols-12 items-stretch gap-4">
    <div
      class="col-span-6 flex flex-col justify-between rounded-xl p-4"
      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
    >
      <div class="flex items-center justify-between font-mono-tech text-[10px]" style="color: var(--fg-muted)">
        <span>ANALYTICS MATRIX</span>
        <span style="color: var(--emerald)">PDF READY</span>
      </div>
      <div class="mt-3 flex h-20 items-end gap-2">
        <div
          v-for="(h, idx) in analyticsBars"
          :key="`bar-${idx}`"
          class="flex-1 rounded-t-md transition-all duration-500"
          :style="{
            height: `${h}%`,
            backgroundColor: project.accentHex,
            opacity: idx === 3 ? 0.95 : 0.45 + idx * 0.1,
          }"
        />
      </div>
    </div>

    <div class="col-span-6 space-y-2.5">
      <div
        class="rounded-xl px-3.5 py-2.5 font-mono-tech text-[10.5px]"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg)"
      >
        QR Tax-Refund Scanner Flow
      </div>
      <div
        class="rounded-xl px-3.5 py-2.5 font-mono-tech text-[10.5px]"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg-muted)"
      >
        Investment Risk Grid &amp; Chart Export
      </div>
      <div
        class="rounded-xl px-3.5 py-2.5 font-mono-tech text-[10.5px]"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border); color: var(--fg-muted)"
      >
        Offline Image Showcase &amp; 3D Canvas
      </div>
    </div>
  </div>

  <!-- 12 Generic Custom Project Preview Plate -->
  <div v-else class="space-y-4">
    <div class="grid grid-cols-3 gap-3">
      <div
        v-for="(m, mIdx) in project.metrics"
        :key="`gen-m-${mIdx}`"
        class="rounded-xl p-4"
        style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
      >
        <div class="font-mono-tech text-[10px] uppercase" style="color: var(--fg-muted)">
          {{ m.label[locale] }}
        </div>
        <div class="font-didone mt-1.5 text-2xl font-semibold tracking-tight tabular-nums" :style="{ color: project.accentHex }">
          {{ m.value }}
        </div>
      </div>
    </div>
    <div
      class="rounded-xl p-4"
      style="background-color: var(--bg-subtle); border: 1px solid var(--border)"
    >
      <div class="font-mono-tech text-[10px] uppercase" :style="{ color: project.accentHex }">
        {{ project.highlightsTitle[locale] }}
      </div>
      <div class="mt-1.5 text-sm font-medium leading-relaxed" style="color: var(--fg)">
        {{ project.highlights[locale][0] ?? project.overview[locale] }}
      </div>
    </div>
  </div>
</template>
