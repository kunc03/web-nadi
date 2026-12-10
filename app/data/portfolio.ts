export type Locale = 'en' | 'id'
export type Theme = 'daylight' | 'vibrant'
export type WorkViewMode = 'spotlight' | 'grid'

export interface BilingualText {
  en: string
  id: string
}

export type ProjectCategory = 'all' | 'pm-systems' | 'iot-mobile' | 'data-ml'
export type ProjectPreviewKind =
  | 'pugo'
  | 'aquasense'
  | 'beautybank'
  | 'aqi'
  | 'diabetes'
  | 'gacha'
  | 'ecommerce'
  | 'nfc-venue'
  | 'recruitment'
  | 'ocr-exam'
  | 'tax-analytics'
  | 'generic'

export interface PortfolioSiteSettings {
  defaultTheme: Theme
  defaultLocale: Locale
  defaultWorkView: WorkViewMode
  motionDefault: boolean
}

export interface NadiaProfileData {
  fullName: string
  displayName: string
  firstName: string
  lastName: string
  tagline: BilingualText
  university: string
  location: string
  phoneDisplay: string
  phoneHref: string
  email: string
  linkedinHandle: string
  linkedinUrl: string
  portraitUrl: string
  cvUrl: string
  cvFileName: string
  rotatingRoles: {
    en: string[]
    id: string[]
  }
  introBio: BilingualText
  technicalSkills: string[]
}

export interface UiCopyData {
  navItems: { id: string; label: string }[]
  topCta: string
  heroExplore: string
  heroContact: string
  heroDownloadCv: string
  heroHint: string
  manifestoLead: string
  manifestoStats: { value: string; label: string }[]
  aboutHeading: string
  aboutSecondaryBio: string
  skillsEyebrow: string
  skillsTitle: string
  skillsSubtitle: string
  reorderLabel: string
  reorderHint: string
  toolsTitle: string
  workflowEyebrow: string
  workflowTitle: string
  workflowSubtitle: string
  scrubberLabel: string
  projectsEyebrow: string
  projectsTitle: string
  projectsSubtitle: string
  projectsHint: string
  filterLabels: Record<ProjectCategory, string>
  modalRole: string
  modalOverview: string
  modalHighlights: string
  modalStack: string
  modalVisit: string
  modalClose: string
  faqEyebrow: string
  faqTitle: string
  faqSubtitle: string
  contactTitle: string
  contactSubtitle: string
  copyEmail: string
  copyPhone: string
  copied: string
  formName: string
  formEmail: string
  formCompany: string
  formMessage: string
  formSend: string
  formSentTitle: string
  formSentDesc: string
  formReset: string
  footerNote: string
}

export interface ReorderCompetency {
  id: string
  rankTag: string
  colorHex: string
  title: BilingualText
  detail: BilingualText
  tools: string[]
}

export interface LedgerEntry {
  id: string
  title: BilingualText
  place: string
  badge: string
  colorHex: string
}

export interface ToolCategory {
  id: string
  label: BilingualText
  items: { name: string; note: string }[]
}

export interface KanbanStep {
  id: string
  column: BilingualText
  pct: number
  title: BilingualText
  taskName: BilingualText
  ownerRole: BilingualText
  summary: BilingualText
  deliverables: { en: string[]; id: string[] }
}

export interface ProjectCase {
  id: string
  number: string
  category: Exclude<ProjectCategory, 'all'>
  preview: ProjectPreviewKind
  accentHex: string
  title: string
  subtitle: BilingualText
  role: BilingualText
  contextTag: BilingualText
  impactBadge: BilingualText
  overview: BilingualText
  highlightsTitle: BilingualText
  highlights: { en: string[]; id: string[] }
  metrics: { label: BilingualText; value: string }[]
  stack: string[]
  externalUrl?: string
  externalLabel?: string
}

export interface FaqItem {
  id: string
  question: BilingualText
  answer: BilingualText
}

export interface PortfolioBundle {
  settings: PortfolioSiteSettings
  profile: NadiaProfileData
  uiCopy: Record<Locale, UiCopyData>
  priorities: ReorderCompetency[]
  experienceLedger: LedgerEntry[]
  toolCategories: ToolCategory[]
  kanbanSteps: KanbanStep[]
  projects: ProjectCase[]
  faqItems: FaqItem[]
}

export const nadiaProfile: NadiaProfileData = {
  fullName: 'Nadia Putri Septiani',
  displayName: 'Nadia Septiani',
  firstName: 'Nadia',
  lastName: 'Septiani',
  tagline: {
    en: 'DATA ANALYSIS ENTHUSIAST · PROJECT & SYSTEM LEAD',
    id: 'DATA ANALYSIS ENTHUSIAST · PROJECT & SYSTEM LEAD',
  },
  university: 'Computer Science · BINUS University',
  location: 'Semarang, Indonesia',
  phoneDisplay: '+62 895-1375-4169',
  phoneHref: 'tel:+6289513754169',
  email: 'nadiaaseptiani27@gmail.com',
  linkedinHandle: 'nadiaaseptiani',
  linkedinUrl: 'https://www.linkedin.com/in/nadiaaseptiani',
  portraitUrl: '/images/nadia-portrait.png',
  cvUrl: '',
  cvFileName: '',
  rotatingRoles: {
    en: ['Project Manager', 'System Analyst', 'UX Researcher', 'Data Enthusiast'],
    id: ['Project Manager', 'System Analyst', 'UX Researcher', 'Data Enthusiast'],
  },
  introBio: {
    en: 'I am Nadia Putri Septiani, a Computer Science student at Bina Nusantara University with a strong enthusiasm for technology development and problem-solving through data analysis and system development. My focus spans innovative digital solutions, system analysis, project management, market & business analysis, and user research.',
    id: 'Saya Nadia Putri Septiani, mahasiswa Computer Science di Universitas Bina Nusantara dengan antusiasme kuat pada pengembangan teknologi serta pemecahan masalah melalui analisis data dan pengembangan sistem — mencakup project management, system & business analysis, riset pengguna, dan desain solusi digital.',
  },
  technicalSkills: [
    'Project Manager',
    'System Analyst',
    'Business Analyst',
    'UX Researcher',
    'Quality Assurance',
    'Basic Data',
    'Communication',
    'Programming',
  ],
}

export const uiCopy: Record<Locale, UiCopyData> = {
  en: {
    navItems: [
      { id: 'overview', label: 'Overview' },
      { id: 'work', label: 'Work' },
      { id: 'about', label: 'About' },
      { id: 'playground', label: 'Skills & Process' },
      { id: 'contact', label: 'Contact' },
    ],
    topCta: 'Hire / Connect',
    heroExplore: 'Explore Selected Work',
    heroContact: 'Contact Nadia',
    heroDownloadCv: 'Download CV',
    heroHint: 'Move cursor to stir ink · Click to drop a ripple',
    manifestoLead:
      'I bridge business goals, system ERDs, Agile Jira boards, and Python data analysis so cross-functional teams ship clear, reliable digital products.',
    manifestoStats: [
      { value: '05', label: 'End-to-End Case Studies' },
      { value: '98%', label: 'ML Classification Accuracy' },
      { value: 'ERP · SPL', label: 'Enterprise Workflow Lead' },
      { value: 'PM · SA · UX', label: 'Cross-Functional Focus' },
    ],
    aboutHeading: 'Where analytical structure meets real-world execution.',
    aboutSecondaryBio:
      'Hands-on with relational ERDs (Draw.io & MySQL), Agile sprint execution (Jira & Kanban), mobile/IoT prototyping (Kotlin, Arduino ESP8266), and machine learning research (Python, Random Forest, SVM).',
    skillsEyebrow: '03 · CAPABILITIES, TOOLING & DELIVERY',
    skillsTitle: 'Product, Systems & Analytics Matrix',
    skillsSubtitle:
      'Blending Project Management, System Analysis, UX Research, and Data Science — drag pillars vertically to match your team priority or inspect tool fluency.',
    reorderLabel: 'Interactive Priority Stack (Drag to Reorder)',
    reorderHint: 'Drag grip vertically',
    toolsTitle: 'Production Stack & Daily Tools',
    workflowEyebrow: 'LIVE DELIVERY SIMULATION · PUGO SPL CASE',
    workflowTitle: 'From Manual Bottleneck to Stakeholder Sign-Off',
    workflowSubtitle:
      'Slide the stage scrubber or click each Kanban column to inspect how I orchestrated requirements, relational ERDs, Jira Kanban boards, and UAT at PT. Pura Barutama.',
    scrubberLabel: 'Delivery Stage Scrubber',
    projectsEyebrow: '01 · SELECTED WORK',
    projectsTitle: 'Structured systems, measurable product outcomes.',
    projectsSubtitle:
      'Browse flagship case studies via interactive Spotlight or scan all projects side-by-side in Grid view — click any project to inspect full deliverables and tech stack.',
    projectsHint: 'View case study',
    filterLabels: {
      all: 'All Projects',
      'pm-systems': 'PM & Systems',
      'iot-mobile': 'IoT & Mobile',
      'data-ml': 'Data & ML',
    },
    modalRole: 'Role & Ownership',
    modalOverview: 'Project Overview',
    modalHighlights: 'Contributions & Outcomes',
    modalStack: 'Tools & Stack',
    modalVisit: 'Open Live Project Link',
    modalClose: 'Close',
    faqEyebrow: 'RECRUITER & HIRING FAQ',
    faqTitle: 'How I partner with engineering, product & stakeholders.',
    faqSubtitle:
      'Clear documentation, structured Jira tracking, and hands-on analytical problem-solving from kickoff to deployment.',
    contactTitle: "LET'S CONNECT!",
    contactSubtitle:
      'Open to Project Manager, System / Business Analyst, Product Owner, and Data-driven internships or full-time roles across Indonesia and remote teams.',
    copyEmail: 'Copy',
    copyPhone: 'Copy',
    copied: 'Copied',
    formName: 'Your name',
    formEmail: 'Your email (for reply)',
    formCompany: 'Company or team',
    formMessage: 'Tell me about the role, team needs, or interview schedule...',
    formSend: 'Send Email Directly',
    formSentTitle: 'Message delivered to inbox!',
    formSentDesc: 'Thank you — your message has been sent directly to Nadia’s Gmail inbox.',
    formReset: 'Write another message',
    footerNote: 'Nadia Putri Septiani · Portfolio Showcase',
  },
  id: {
    navItems: [
      { id: 'overview', label: 'Beranda' },
      { id: 'work', label: 'Proyek' },
      { id: 'about', label: 'Tentang' },
      { id: 'playground', label: 'Keahlian & Alur' },
      { id: 'contact', label: 'Kontak' },
    ],
    topCta: 'Hubungi',
    heroExplore: 'Lihat Studi Kasus',
    heroContact: 'Kontak Nadia',
    heroDownloadCv: 'Unduh CV',
    heroHint: 'Gerakkan kursor untuk mengaduk tinta · Klik untuk efek riak',
    manifestoLead:
      'Saya menjembatani kebutuhan bisnis, rancangan ERD sistem, papan Jira Agile, dan analisis data Python agar tim lintas fungsi merilis produk yang tepat sasaran.',
    manifestoStats: [
      { value: '05', label: 'Studi Kasus Lengkap' },
      { value: '98%', label: 'Akurasi Klasifikasi ML' },
      { value: 'ERP · SPL', label: 'Sistem Persetujuan Enterprise' },
      { value: 'PM · SA · UX', label: 'Kompetensi Lintas Peran' },
    ],
    aboutHeading: 'Menyatukan analisis terstruktur dengan eksekusi produk nyata.',
    aboutSecondaryBio:
      'Berpengalaman langsung merancang ERD relasional (Draw.io & MySQL), mengelola sprint Agile (Jira & Kanban), membangun prototipe IoT/Mobile (Kotlin, Arduino ESP8266), serta riset machine learning (Python, Random Forest, SVM).',
    skillsEyebrow: '03 · KAPABILITAS, ALAT & PROSES KERJA',
    skillsTitle: 'Matriks Produk, Sistem & Data',
    skillsSubtitle:
      'Memadukan Project Management, System Analysis, UX Research, dan Data Science — seret prioritas di kiri sesuai kebutuhan tim atau cek daftar keahlian.',
    reorderLabel: 'Urutan Prioritas Interaktif (Drag untuk Mengubah)',
    reorderHint: 'Seret handle vertikal',
    toolsTitle: 'Ekosistem & Alat Harian',
    workflowEyebrow: 'SIMULASI PENGIRIMAN · KASUS PUGO SPL',
    workflowTitle: 'Dari Hambatan Manual Menuju Rilis Sistem',
    workflowSubtitle:
      'Geser pengukur tahap atau klik kolom Kanban untuk melihat bagaimana saya mengelola analisis kebutuhan, ERD relasional, papan Jira, dan UAT di PT. Pura Barutama.',
    scrubberLabel: 'Kontrol Tahap Pengiriman',
    projectsEyebrow: '01 · STUDI KASUS TERPILIH',
    projectsTitle: 'Sistem terstruktur, dampak produk yang terukur.',
    projectsSubtitle:
      'Telusuri proyek unggulan lewat tampilan Spotlight interaktif atau lihat seluruh proyek sekaligus dalam Grid — klik untuk membuka detail lengkap.',
    projectsHint: 'Buka studi kasus',
    filterLabels: {
      all: 'Semua Proyek',
      'pm-systems': 'PM & Sistem',
      'iot-mobile': 'IoT & Mobile',
      'data-ml': 'Data & ML',
    },
    modalRole: 'Peran & Kepemilikan',
    modalOverview: 'Ringkasan Proyek',
    modalHighlights: 'Kontribusi & Hasil Utama',
    modalStack: 'Teknologi & Alat',
    modalVisit: 'Buka Tautan Proyek',
    modalClose: 'Tutup',
    faqEyebrow: 'PERTANYAAN REKRUTER & HRD',
    faqTitle: 'Cara saya berkolaborasi bersama tim teknik & stakeholder.',
    faqSubtitle:
      'Komunikasi terstruktur, pelacakan Jira yang rapi, dan pendekatan analitis dari analisis kebutuhan hingga rilis.',
    contactTitle: "LET'S CONNECT!",
    contactSubtitle:
      'Terbuka untuk posisi Project Manager, System/Business Analyst, Product Owner, maupun kolaborasi berbasis data di Indonesia dan remote.',
    copyEmail: 'Salin',
    copyPhone: 'Salin',
    copied: 'Tersalin',
    formName: 'Nama Anda',
    formEmail: 'Email Anda (untuk balasan)',
    formCompany: 'Perusahaan / Tim',
    formMessage: 'Ceritakan kebutuhan posisi, peran tim, atau jadwal wawancara...',
    formSend: 'Kirim Pesan ke Email',
    formSentTitle: 'Pesan terkirim ke inbox!',
    formSentDesc: 'Terima kasih — pesan Anda telah terkirim langsung ke inbox Gmail Nadia.',
    formReset: 'Tulis pesan lagi',
    footerNote: 'Nadia Putri Septiani · Portofolio Profesional',
  },
}

export const initialPriorities: ReorderCompetency[] = [
  {
    id: 'pm-kanban',
    rankTag: 'PM',
    colorHex: '#2563EB',
    title: { en: 'Project Management & Jira/Kanban', id: 'Project Management & Jira/Kanban' },
    detail: {
      en: 'Coordinating developer sprints, tracking milestones on Jira, and running continuous stakeholder feedback loops.',
      id: 'Mengoordinasikan sprint programmer, memantau progres di Jira, serta menjaga umpan balik stakeholder berkelanjutan.',
    },
    tools: ['Jira', 'Kanban', 'Stakeholder Sync'],
  },
  {
    id: 'system-analysis',
    rankTag: 'SA',
    colorHex: '#0891B2',
    title: { en: 'System Analysis & ERD Modeling', id: 'Analisis Sistem & Pemodelan ERD' },
    detail: {
      en: 'Mapping manual bottlenecks into hierarchical digital approval flows, ERDs, and integrated database structures.',
      id: 'Memetakan kendala manual menjadi alur persetujuan berjenjang, ERD, dan struktur database terintegrasi.',
    },
    tools: ['Draw.io', 'MySQL', 'ERD'],
  },
  {
    id: 'ux-research',
    rankTag: 'UX',
    colorHex: '#E11D48',
    title: { en: 'UX Research & Interface Prototyping', id: 'Riset UX & Prototipe Antarmuka' },
    detail: {
      en: 'Translating user research into intuitive web, IoT, and mobile interfaces built in Figma and Canva.',
      id: 'Menerjemahkan riset pengguna menjadi antarmuka web, IoT, dan mobile yang intuitif di Figma dan Canva.',
    },
    tools: ['Figma', 'Canva', 'Bootstrap UI'],
  },
  {
    id: 'data-ml',
    rankTag: 'DA',
    colorHex: '#059669',
    title: { en: 'Data Analysis & Machine Learning', id: 'Analisis Data & Machine Learning' },
    detail: {
      en: 'Building predictive Random Forest & SVM pipelines in Python/Streamlit with rigorous confusion-matrix validation.',
      id: 'Membangun model prediksi Random Forest & SVM menggunakan Python/Streamlit dengan evaluasi metrik akurasi tinggi.',
    },
    tools: ['Python', 'Random Forest', 'SVM / Streamlit'],
  },
  {
    id: 'qa-business',
    rankTag: 'QA',
    colorHex: '#D97706',
    title: { en: 'Business Analysis & Quality Assurance', id: 'Analisis Bisnis & Quality Assurance' },
    detail: {
      en: 'Validating business accuracy, reducing manual data-entry errors, and ensuring software reliability before release.',
      id: 'Memvalidasi ketepatan proses bisnis, menekan kesalahan input manual, serta menguji keandalan sistem sebelum rilis.',
    },
    tools: ['QA Testing', 'Excel', 'UAT'],
  },
]

export const experienceLedger: LedgerEntry[] = [
  {
    id: 'pugo-lead',
    title: { en: 'Initiator & Product Owner · PUGO SPL', id: 'Inisiator & Product Owner · PUGO SPL' },
    place: 'PT. Pura Barutama Paper Mill 3',
    badge: 'Kanban · Jira',
    colorHex: '#2563EB',
  },
  {
    id: 'binus-cs',
    title: { en: 'Computer Science Undergraduate', id: 'Mahasiswa S1 Computer Science' },
    place: 'Bina Nusantara University · Semarang',
    badge: 'PM · Systems',
    colorHex: '#E11D48',
  },
  {
    id: 'aqi-author',
    title: { en: 'Lead Researcher & Main Author', id: 'Peneliti Utama & Penulis Pertama' },
    place: 'Jakarta Air Quality Index (ML Journal)',
    badge: '0.98 F1 Score',
    colorHex: '#059669',
  },
  {
    id: 'mobile-iot',
    title: { en: 'Developer & UI Designer', id: 'Developer & Desainer Antarmuka' },
    place: 'AquaSense IoT · BeautyBank Kotlin · SVM App',
    badge: 'Hardware + Cloud',
    colorHex: '#0891B2',
  },
]

export const toolCategories: ToolCategory[] = [
  {
    id: 'pm',
    label: { en: 'PM Tools', id: 'Alat PM' },
    items: [
      { name: 'Jira', note: 'Sprint & Task Tracking' },
      { name: 'Kanban', note: 'Workflow Coordination' },
      { name: 'Microsoft Word', note: 'Specs & Documentation' },
      { name: 'Microsoft Excel', note: 'Data & Reporting' },
      { name: 'Microsoft Outlook', note: 'Stakeholder Comms' },
    ],
  },
  {
    id: 'design',
    label: { en: 'Design & UX', id: 'Desain & UX' },
    items: [
      { name: 'Figma', note: 'UI/UX Prototyping' },
      { name: 'Canva', note: 'Visual Presentations' },
      { name: 'Draw.io', note: 'ERD & Flowcharts' },
      { name: 'Bootstrap UI', note: 'Responsive Web Design' },
    ],
  },
  {
    id: 'software',
    label: { en: 'Tech & Data', id: 'Tech & Data' },
    items: [
      { name: 'Python', note: 'ML, Random Forest, SVM' },
      { name: 'MySQL', note: 'Relational Database' },
      { name: 'Firebase', note: 'Realtime Cloud Sync' },
      { name: 'React / React Native', note: 'Web & Mobile Apps' },
      { name: 'Android Studio', note: 'Kotlin Mobile Dev' },
      { name: 'Unity', note: 'Interactive 3D/Apps' },
      { name: 'VS Code & HTML', note: 'Frontend Implementation' },
    ],
  },
]

export const kanbanSteps: KanbanStep[] = [
  {
    id: 'discovery',
    column: { en: '01 · Discovery', id: '01 · Eksplorasi' },
    pct: 25,
    title: { en: 'Stakeholder Needs Analysis', id: 'Analisis Kebutuhan Stakeholder' },
    taskName: { en: 'Audit Manual Overtime Paperwork', id: 'Audit Sistem Lembur Manual' },
    ownerRole: { en: 'Product Owner & Business Analyst', id: 'Product Owner & Business Analyst' },
    summary: {
      en: 'Identified time delays, calculation inaccuracies, and lack of wage transparency in PT. Pura Barutama Paper Mill 3’s manual overtime forms.',
      id: 'Mengidentifikasi keterlambatan proses, kesalahan input, dan minimnya transparansi upah pada sistem lembur manual PT. Pura Barutama.',
    },
    deliverables: {
      en: ['Problem Statement Brief', 'Stakeholder Pain-Point Map', 'Approval Hierarchy Scope'],
      id: ['Ringkasan Masalah Sistem', 'Peta Kendala Stakeholder', 'Ruang Lingkup Hirarki Approval'],
    },
  },
  {
    id: 'architecture',
    column: { en: '02 · System ERD', id: '02 · ERD & Desain' },
    pct: 50,
    title: { en: 'Hierarchical Workflow & ERD Design', id: 'Alur Berjenjang & Desain ERD' },
    taskName: { en: 'Design Overtime ERD & Bootstrap UI', id: 'Desain ERD & Antarmuka Bootstrap' },
    ownerRole: { en: 'System Analyst & UI/UX Designer', id: 'System Analyst & UI/UX Designer' },
    summary: {
      en: 'Modeled relational ERDs linking employee records, attendance logs, and overtime rates alongside clean Bootstrap dashboards.',
      id: 'Merancang ERD yang mengintegrasikan data karyawan, absensi, dan tarif lembur beserta antarmuka Bootstrap yang mudah digunakan.',
    },
    deliverables: {
      en: ['Entity Relationship Diagram (ERD)', 'Tiered Approval Flowchart', 'Interactive UI Mockups'],
      id: ['Entity Relationship Diagram (ERD)', 'Flowchart Approval Berjenjang', 'Prototipe UI Interaktif'],
    },
  },
  {
    id: 'sprint',
    column: { en: '03 · Kanban Build', id: '03 · Sprint Kanban' },
    pct: 75,
    title: { en: 'Jira & Kanban Sprint Execution', id: 'Eksekusi Sprint Jira & Kanban' },
    taskName: { en: 'Coordinate Devs on PUGO Modules', id: 'Koordinasi Programmer Modul PUGO' },
    ownerRole: { en: 'Project Manager (Jira · Kanban)', id: 'Project Manager (Jira · Kanban)' },
    summary: {
      en: 'Structured tasks inside Jira using Kanban boards, tracking programmer progress on real-time overtime submissions and notifications.',
      id: 'Mengatur pembagian tugas di Jira berbasis Kanban untuk memantau progres developer pada pengajuan lembur dan notifikasi real-time.',
    },
    deliverables: {
      en: ['Jira Kanban Board Tracking', 'Real-Time Notification Flow', 'Employee Roster & Rate Sync'],
      id: ['Papan Kanban Jira Terstruktur', 'Alur Notifikasi Real-Time', 'Integrasi Daftar Karyawan'],
    },
  },
  {
    id: 'feedback',
    column: { en: '04 · Stakeholder UAT', id: '04 · UAT & Rilis' },
    pct: 100,
    title: { en: 'Continuous Feedback & Adoption', id: 'Umpan Balik & Adopsi Sistem' },
    taskName: { en: 'Validate PUGO SPL Production Readiness', id: 'Validasi Kesiapan Produksi PUGO' },
    ownerRole: { en: 'Product Owner & QA Lead', id: 'Product Owner & QA Lead' },
    summary: {
      en: 'Ran continuous stakeholder feedback reviews ensuring transparent overtime hours, faster approvals, and easy future company scalability.',
      id: 'Menjalankan siklus umpan balik berkelanjutan agar jam lembur transparan, persetujuan lebih cepat, dan sistem mudah dikembangkan lebih lanjut.',
    },
    deliverables: {
      en: ['Transparent Wage & Hours Ledger', 'Zero-Error Entry Validation', 'Adaptable Enterprise Handover'],
      id: ['Transparansi Jam & Upah Lembur', 'Validasi Bebas Kesalahan Input', 'Serah Terima Sistem Adaptif'],
    },
  },
]

export const projectsData: ProjectCase[] = [
  {
    id: 'pugo',
    number: '01',
    category: 'pm-systems',
    preview: 'pugo',
    accentHex: '#2563EB',
    title: 'PUGO (Pura Teng N Go)',
    subtitle: {
      en: 'Enterprise Digital Overtime Approval System · PT. Pura Barutama Paper Mill 3',
      id: 'Sistem Persetujuan Lembur Digital Enterprise · PT. Pura Barutama Paper Mill 3',
    },
    role: {
      en: 'Initiator, Product Owner, System Analyst & UI/UX Designer',
      id: 'Inisiator, Product Owner, System Analyst & Desainer UI/UX',
    },
    contextTag: {
      en: 'Project Management · Kanban & Jira',
      id: 'Project Management · Kanban & Jira',
    },
    impactBadge: { en: 'Enterprise SPL System', id: 'Sistem SPL Perusahaan' },
    overview: {
      en: 'PUGO is a web-based digital solution replacing manual overtime paperwork ("Surat Perintah Lembur") at security paper manufacturer PT. Pura Barutama Paper Mill 3 — accelerating hierarchical approvals, improving wage/overtime transparency, and eliminating manual data-entry errors.',
      id: 'PUGO adalah solusi web digital yang menggantikan pengajuan lembur manual di PT. Pura Barutama Paper Mill 3 — mempercepat persetujuan berjenjang secara real-time, meningkatkan transparansi jam dan upah lembur, serta menekan risiko kesalahan input.',
    },
    highlightsTitle: { en: 'Key Contributions', id: 'Kontribusi Utama' },
    highlights: {
      en: [
        'Served as initiator & main director, running stakeholder needs analysis to pinpoint manual workflow bottlenecks.',
        'Designed the tiered overtime approval workflow, Bootstrap-based UI, and integrated ERDs linking employee data, attendance, and rates.',
        'Coordinated programmers via Kanban and Jira task tracking with continuous stakeholder feedback loops for enterprise adaptability.',
      ],
      id: [
        'Berperan sebagai inisiator dan pengarah utama dalam analisis kebutuhan stakeholder untuk memetakan kendala sistem manual.',
        'Merancang alur persetujuan lembur berjenjang, antarmuka Bootstrap, serta ERD & struktur database terintegrasi.',
        'Mengoordinasikan tim programmer dengan metode Kanban & Jira disertai evaluasi umpan balik stakeholder berkelanjutan.',
      ],
    },
    metrics: [
      { label: { en: 'Methodology', id: 'Metodologi' }, value: 'Kanban / Jira' },
      { label: { en: 'Architecture', id: 'Arsitektur' }, value: 'ERD + MySQL' },
      { label: { en: 'Impact', id: 'Dampak' }, value: 'Real-Time SPL' },
    ],
    stack: ['Jira', 'Kanban', 'System Analysis', 'ERD / Draw.io', 'Bootstrap UI', 'MySQL'],
  },
  {
    id: 'aquasense',
    number: '02',
    category: 'iot-mobile',
    preview: 'aquasense',
    accentHex: '#0891B2',
    title: 'AquaSense',
    subtitle: {
      en: 'IoT-Based Real-Time Water Quality Monitoring System',
      id: 'Sistem Pemantauan Kualitas Air Real-Time Berbasis IoT',
    },
    role: {
      en: 'Developer, System Analyst, Data Researcher & UI Designer',
      id: 'Developer, System Analyst, Peneliti Data & Desainer UI',
    },
    contextTag: {
      en: 'IoT Hardware · Android + Cloud',
      id: 'Perangkat IoT · Android + Cloud',
    },
    impactBadge: { en: 'Hardware + Cloud Telemetry', id: 'Telemetri IoT + Cloud' },
    overview: {
      en: 'An end-to-end IoT water quality monitoring prototype combining Arduino Uno sensors, LCD readouts, and an ESP8266 WiFi module connected to an Android mobile app and cloud storage for real-time alerts and contaminant detection.',
      id: 'Prototipe pemantauan kualitas air berbasis IoT yang menggabungkan sensor Arduino Uno, layar LCD, dan modul WiFi ESP8266 yang terhubung ke aplikasi Android serta penyimpanan cloud untuk notifikasi real-time.',
    },
    highlightsTitle: { en: 'System & Sensor Telemetry', id: 'Telemetri Sistem & Sensor' },
    highlights: {
      en: [
        'Monitored four key water metrics in real time: pH Level (7.2), Turbidity (5 NTU), Humidity (20%), and Water Level (75%).',
        'Designed the mobile UX flows ("Analyze and Act", "Real-Time Monitoring") with instant safe/poor status indicators.',
        'Integrated ESP8266 WiFi telemetry with cloud data logging for contaminant tracking and resource management.',
      ],
      id: [
        'Memantau empat parameter utama secara real-time: pH (7.2), Kekeruhan/Turbidity (5 NTU), Kelembapan (20%), dan Ketinggian Air (75%).',
        'Merancang alur antarmuka mobile dengan indikator status aman maupun peringatan kualitas air buruk.',
        'Menghubungkan modul WiFi ESP8266 dengan penyimpanan cloud untuk analisis kontaminasi air.',
      ],
    },
    metrics: [
      { label: { en: 'pH Readout', id: 'Kadar pH' }, value: '7.2 Normal' },
      { label: { en: 'Turbidity', id: 'Kekeruhan' }, value: '5 NTU' },
      { label: { en: 'Water Level', id: 'Tinggi Air' }, value: '75%' },
    ],
    stack: ['Arduino Uno', 'ESP8266 WiFi', 'Android App', 'Cloud Storage', 'UI Design'],
    externalUrl: 'https://tinyurl.com/AquaSenseIotT',
    externalLabel: 'tinyurl.com/AquaSenseIotT',
  },
  {
    id: 'beautybank',
    number: '03',
    category: 'iot-mobile',
    preview: 'beautybank',
    accentHex: '#E11D48',
    title: 'BeautyBank',
    subtitle: {
      en: 'Real-Time Mobile Beauty Catalog & Cart App (Kotlin)',
      id: 'Aplikasi Mobile Katalog Kecantikan Real-Time (Kotlin)',
    },
    role: {
      en: 'Mobile Developer & UI Designer',
      id: 'Mobile Developer & Desainer UI',
    },
    contextTag: {
      en: 'Android Studio · Kotlin + Firebase',
      id: 'Android Studio · Kotlin + Firebase',
    },
    impactBadge: { en: 'Realtime Mobile Sync', id: 'Sinkronisasi Real-Time' },
    overview: {
      en: 'Built for the Mobile Embedded Systems course using Kotlin in Android Studio, BeautyBank lets users browse detailed beauty products and adjust product quantities with immediate real-time database updates.',
      id: 'Dibangun untuk mata kuliah Mobile Embedded Systems menggunakan Kotlin di Android Studio, memungkinkan pengguna menelusuri detail produk kecantikan dan mengubah jumlah produk secara real-time ke database.',
    },
    highlightsTitle: { en: 'Product Features', id: 'Fitur Produk' },
    highlights: {
      en: [
        'Built responsive product catalog ("Our Product") and rich detail views featuring product photography, pricing, and descriptions.',
        'Implemented real-time add/subtract inventory updates synced directly with Firebase JSON structures.',
        'Designed sleek mobile-first shopping flows optimized for smooth Android usability.',
      ],
      id: [
        'Membangun halaman daftar produk dan detail produk lengkap dengan foto, harga, dan deskripsi.',
        'Mengimplementasikan penambahan dan pengurangan stok/keranjang yang tersinkronisasi langsung ke Firebase.',
        'Merancang pengalaman belanja mobile Android yang bersih dan responsif.',
      ],
    },
    metrics: [
      { label: { en: 'Language', id: 'Bahasa' }, value: 'Kotlin' },
      { label: { en: 'Backend Sync', id: 'Sinkronisasi' }, value: 'Firebase' },
      { label: { en: 'Platform', id: 'Platform' }, value: 'Android' },
    ],
    stack: ['Kotlin', 'Android Studio', 'Firebase', 'Mobile UI', 'JSON'],
    externalUrl: 'https://tinyurl.com/BeautyBankk',
    externalLabel: 'tinyurl.com/BeautyBankk',
  },
  {
    id: 'jakarta-aqi',
    number: '04',
    category: 'data-ml',
    preview: 'aqi',
    accentHex: '#059669',
    title: 'Jakarta Air Quality Index (ML)',
    subtitle: {
      en: 'Scientific Journal · Random Forest Classification Across 5 Jakarta Regions',
      id: 'Jurnal Ilmiah · Klasifikasi Random Forest di 5 Wilayah DKI Jakarta',
    },
    role: {
      en: 'Lead Researcher, Data Analyst & Main Author (BINUS Semarang)',
      id: 'Peneliti Utama, Analis Data & Penulis Utama (BINUS Semarang)',
    },
    contextTag: {
      en: 'Research Paper · Random Forest',
      id: 'Jurnal Ilmiah · Random Forest',
    },
    impactBadge: { en: '0.98 Weighted F1 Score', id: 'Akurasi & F1 Score 0.98' },
    overview: {
      en: 'Scientific journal evaluating Jakarta Air Quality Index (AQI) across Bunderan HI, Kelapa Gading, Jagakarsa, Lubang Buaya, and Kebon Jeruk — applying Random Forest classification to identify critical pollutants (O3, NO2, PM10) and enable early detection.',
      id: 'Jurnal ilmiah yang mengevaluasi Indeks Kualitas Udara (AQI) di Bunderan HI, Kelapa Gading, Jagakarsa, Lubang Buaya, dan Kebon Jeruk menggunakan algoritma Random Forest untuk mendeteksi polutan utama O3, NO2, dan PM10.',
    },
    highlightsTitle: { en: 'Research Findings', id: 'Temuan Penelitian' },
    highlights: {
      en: [
        'Evaluated confusion matrices & classification metrics across 5 DKI Jakarta regions, achieving 0.98 accuracy & 0.98 weighted F1 in Kelapa Gading (776 samples).',
        'Identified O3, NO2, and PM10 as primary industrial pollutant drivers impacting cardiovascular and respiratory risk.',
        'Ranked Bunderan HI as having the best air quality among the five observed regions using DKI Jakarta Environment Agency datasets.',
      ],
      id: [
        'Mengevaluasi confusion matrix & metrik klasifikasi pada 5 wilayah Jakarta, mencapai akurasi 0.98 dan F1 0.98 di Kelapa Gading (776 sampel).',
        'Mengidentifikasi O3, NO2, dan PM10 sebagai polutan utama pemicu risiko kesehatan.',
        'Menyimpulkan Bunderan HI memiliki kualitas udara terbaik di antara lima wilayah pengamatan.',
      ],
    },
    metrics: [
      { label: { en: 'Region Accuracy', id: 'Akurasi Model' }, value: '98%' },
      { label: { en: 'Regions Audited', id: 'Wilayah Uji' }, value: '5 Areas' },
      { label: { en: 'Key Drivers', id: 'Polutan Kunci' }, value: 'O3·NO2·PM10' },
    ],
    stack: ['Python', 'Random Forest', 'Data Preprocessing', 'Confusion Matrix', 'Streamlit'],
  },
  {
    id: 'predict-diabetes',
    number: '05',
    category: 'data-ml',
    preview: 'diabetes',
    accentHex: '#D97706',
    title: 'Predict Diabetes (SVM App)',
    subtitle: {
      en: 'Support Vector Machine Classification & Interactive Streamlit Calculator',
      id: 'Klasifikasi Support Vector Machine & Aplikasi Web Streamlit',
    },
    role: {
      en: 'ML & Software Engineering Contributor',
      id: 'Pengembang Machine Learning & Software Engineering',
    },
    contextTag: {
      en: 'Machine Learning · SVM + Streamlit',
      id: 'Machine Learning · SVM + Streamlit',
    },
    impactBadge: { en: 'Public Web ML App', id: 'Aplikasi Web ML Publik' },
    overview: {
      en: 'End-to-end Software Engineering ML project classifying Kaggle clinical diabetes records via Support Vector Machine (SVM) — covering preprocessing, standardization, correlation analysis, and deployment as an interactive Streamlit prediction calculator.',
      id: 'Proyek rekayasa perangkat lunak berbasis machine learning untuk mengklasifikasikan risiko diabetes dari dataset Kaggle menggunakan SVM — mulai dari pra-pemrosesan, standardisasi, hingga aplikasi prediksi interaktif Streamlit.',
    },
    highlightsTitle: { en: 'Pipeline & Clinical Features', id: 'Alur & Fitur Klinis' },
    highlights: {
      en: [
        'Processed 8 determinant features: Pregnancies, Glucose, Blood Pressure, Skin Thickness, Insulin, BMI, Diabetes Pedigree Function, and Age.',
        'Built correlation heatmaps, distribution histograms, and standardized training/testing evaluation loops for SVM.',
        'Deployed a public Streamlit calculator turning determinant inputs into instant prediction outcomes.',
      ],
      id: [
        'Mengolah 8 fitur penentu: Pregnancies, Glucose, Blood Pressure, Skin Thickness, Insulin, BMI, Diabetes Pedigree Function, dan Age.',
        'Menyusun correlation heatmap, histogram distribusi fitur, serta standardisasi data untuk pelatihan dan evaluasi SVM.',
        'Merilis aplikasi web Streamlit interaktif untuk menghitung prediksi risiko diabetes secara langsung.',
      ],
    },
    metrics: [
      { label: { en: 'Algorithm', id: 'Algoritma' }, value: 'SVM Model' },
      { label: { en: 'Features', id: 'Variabel' }, value: '8 Indices' },
      { label: { en: 'Interface', id: 'Antarmuka' }, value: 'Streamlit' },
    ],
    stack: ['Python', 'SVM', 'Streamlit', 'Kaggle Dataset', 'Data Visualization'],
    externalUrl: 'https://tinyurl.com/PredictDiabetesss',
    externalLabel: 'tinyurl.com/PredictDiabetesss',
  },
]

export const faqItems: FaqItem[] = [
  {
    id: 'pm-style',
    question: {
      en: 'How do you manage development teams as a Project Manager?',
      id: 'Bagaimana cara Anda mengelola tim developer sebagai Project Manager?',
    },
    answer: {
      en: 'As demonstrated in PUGO at PT. Pura Barutama, I start by gathering clear stakeholder requirements and modeling workflows/ERDs before coding begins. I break work into structured Kanban boards inside Jira, run regular syncs with programmers, and maintain continuous stakeholder feedback loops.',
      id: 'Seperti pada proyek PUGO di PT. Pura Barutama, saya memulai dengan menggali kebutuhan stakeholder serta menyusun flowchart/ERD sebelum tahap koding. Tugas dipecah ke papan Kanban di Jira, dipantau rutin bersama programmer, dan dijaga dengan umpan balik stakeholder berkelanjutan.',
    },
  },
  {
    id: 'tech-edge',
    question: {
      en: 'How does your Computer Science & Data Analysis background help in AM/PM roles?',
      id: 'Apa nilai tambah latar belakang Computer Science & Data Analysis untuk peran AM/PM?',
    },
    answer: {
      en: 'Because I have built ERDs, SQL databases, Kotlin/Firebase mobile apps, IoT prototypes, and Python ML models myself, I translate seamlessly between non-technical stakeholders and engineers — setting realistic timelines and spotting technical risks early.',
      id: 'Karena terbiasa menyusun ERD, database MySQL, aplikasi Kotlin/Firebase, prototipe IoT, hingga model Python ML, saya mampu menjembatani komunikasi antara klien non-teknis dan tim engineer dengan estimasi yang realistis.',
    },
  },
  {
    id: 'research-ux',
    question: {
      en: 'What role does UX Research play in your project lifecycle?',
      id: 'Bagaimana peran UX Research dalam alur kerja proyek Anda?',
    },
    answer: {
      en: 'Every system should eliminate friction, not add complexity. From Paper Mill overtime approvals (PUGO) to IoT water quality alerts (AquaSense), I map real user tasks in Figma and Draw.io first so solutions feel intuitive on day one.',
      id: 'Setiap sistem harus menyederhanakan pekerjaan pengguna. Mulai dari pengajuan lembur pabrik (PUGO) hingga pemantauan kualitas air IoT (AquaSense), saya memetakan alur pengguna di Figma dan Draw.io agar produk langsung mudah dipakai.',
    },
  },
  {
    id: 'availability',
    question: {
      en: 'What roles and locations are you currently open to?',
      id: 'Posisi dan lokasi kerja apa yang sedang Anda buka?',
    },
    answer: {
      en: 'Based at Bina Nusantara University (Semarang, Indonesia), I am open to Project Manager, System/Business Analyst, Account/Product Analyst, and Data-oriented roles — both onsite in Indonesia and hybrid/remote collaborations.',
      id: 'Berdomisili di Semarang (Universitas Bina Nusantara), saya terbuka untuk peluang Project Manager, System/Business Analyst, Account/Product Analyst, serta peran berbasis data baik secara onsite maupun remote.',
    },
  },
]

export const defaultPortfolioSettings: PortfolioSiteSettings = {
  defaultTheme: 'daylight',
  defaultLocale: 'en',
  defaultWorkView: 'spotlight',
  motionDefault: true,
}

export function deepClone<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T
}

export function createDefaultPortfolioBundle(): PortfolioBundle {
  return {
    settings: deepClone(defaultPortfolioSettings),
    profile: deepClone(nadiaProfile),
    uiCopy: deepClone(uiCopy),
    priorities: deepClone(initialPriorities),
    experienceLedger: deepClone(experienceLedger),
    toolCategories: deepClone(toolCategories),
    kanbanSteps: deepClone(kanbanSteps),
    projects: deepClone(projectsData),
    faqItems: deepClone(faqItems),
  }
}

export function normalizePortfolioBundle(input: unknown): PortfolioBundle {
  const base = createDefaultPortfolioBundle()
  if (!input || typeof input !== 'object') return base

  const raw = input as Partial<PortfolioBundle>
  const cleanBilingual = (v: unknown, fallback: BilingualText): BilingualText => {
    if (!v || typeof v !== 'object') return fallback
    const obj = v as Partial<BilingualText>
    return {
      en: typeof obj.en === 'string' ? obj.en : fallback.en,
      id: typeof obj.id === 'string' ? obj.id : fallback.id,
    }
  }

  if (raw.settings && typeof raw.settings === 'object') {
    if (raw.settings.defaultTheme === 'daylight' || raw.settings.defaultTheme === 'vibrant') {
      base.settings.defaultTheme = raw.settings.defaultTheme
    }
    if (raw.settings.defaultLocale === 'en' || raw.settings.defaultLocale === 'id') {
      base.settings.defaultLocale = raw.settings.defaultLocale
    }
    if (raw.settings.defaultWorkView === 'spotlight' || raw.settings.defaultWorkView === 'grid') {
      base.settings.defaultWorkView = raw.settings.defaultWorkView
    }
    if (typeof raw.settings.motionDefault === 'boolean') {
      base.settings.motionDefault = raw.settings.motionDefault
    }
  }

  if (raw.profile && typeof raw.profile === 'object') {
    const p = raw.profile
    base.profile.fullName = typeof p.fullName === 'string' && p.fullName.trim() ? p.fullName : base.profile.fullName
    base.profile.displayName = typeof p.displayName === 'string' && p.displayName.trim() ? p.displayName : base.profile.displayName
    base.profile.firstName = typeof p.firstName === 'string' ? p.firstName : base.profile.firstName
    base.profile.lastName = typeof p.lastName === 'string' ? p.lastName : base.profile.lastName
    base.profile.tagline = cleanBilingual(p.tagline, base.profile.tagline)
    base.profile.university = typeof p.university === 'string' ? p.university : base.profile.university
    base.profile.location = typeof p.location === 'string' ? p.location : base.profile.location
    base.profile.phoneDisplay = typeof p.phoneDisplay === 'string' ? p.phoneDisplay : base.profile.phoneDisplay
    base.profile.phoneHref = typeof p.phoneHref === 'string' ? p.phoneHref : base.profile.phoneHref
    base.profile.email = typeof p.email === 'string' ? p.email : base.profile.email
    base.profile.linkedinHandle = typeof p.linkedinHandle === 'string' ? p.linkedinHandle : base.profile.linkedinHandle
    base.profile.linkedinUrl = typeof p.linkedinUrl === 'string' ? p.linkedinUrl : base.profile.linkedinUrl
    base.profile.portraitUrl = typeof p.portraitUrl === 'string' && p.portraitUrl.trim() ? p.portraitUrl : base.profile.portraitUrl
    base.profile.cvUrl = typeof p.cvUrl === 'string' ? p.cvUrl.trim() : base.profile.cvUrl
    base.profile.cvFileName = typeof p.cvFileName === 'string' ? p.cvFileName.trim() : base.profile.cvFileName
    base.profile.introBio = cleanBilingual(p.introBio, base.profile.introBio)
    if (p.rotatingRoles && typeof p.rotatingRoles === 'object') {
      if (Array.isArray(p.rotatingRoles.en) && p.rotatingRoles.en.length > 0) {
        base.profile.rotatingRoles.en = p.rotatingRoles.en.filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
      }
      if (Array.isArray(p.rotatingRoles.id) && p.rotatingRoles.id.length > 0) {
        base.profile.rotatingRoles.id = p.rotatingRoles.id.filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
      }
    }
    if (Array.isArray(p.technicalSkills)) {
      base.profile.technicalSkills = p.technicalSkills.filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    }
  }

  if (raw.uiCopy && typeof raw.uiCopy === 'object') {
    for (const loc of ['en', 'id'] as const) {
      const incoming = raw.uiCopy[loc]
      if (incoming && typeof incoming === 'object') {
        base.uiCopy[loc] = {
          ...base.uiCopy[loc],
          ...incoming,
          filterLabels: {
            ...base.uiCopy[loc].filterLabels,
            ...(incoming.filterLabels ?? {}),
          },
          navItems: Array.isArray(incoming.navItems) && incoming.navItems.length > 0
            ? incoming.navItems
            : base.uiCopy[loc].navItems,
          manifestoStats: Array.isArray(incoming.manifestoStats) && incoming.manifestoStats.length > 0
            ? incoming.manifestoStats
            : base.uiCopy[loc].manifestoStats,
        }
      }
    }
  }

  if (Array.isArray(raw.priorities)) {
    base.priorities = raw.priorities
  }
  if (Array.isArray(raw.experienceLedger)) {
    base.experienceLedger = raw.experienceLedger
  }
  if (Array.isArray(raw.toolCategories)) {
    base.toolCategories = raw.toolCategories
  }
  if (Array.isArray(raw.kanbanSteps)) {
    base.kanbanSteps = raw.kanbanSteps
  }
  if (Array.isArray(raw.projects)) {
    base.projects = raw.projects
  }
  if (Array.isArray(raw.faqItems)) {
    base.faqItems = raw.faqItems
  }

  return base
}

export function getSafeCvHref(rawUrl: string | null | undefined): string {
  const trimmed = (rawUrl ?? '').trim()
  if (!trimmed) return ''
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/') ||
    /^data:application\/pdf(?:;[a-z0-9=_-]+)*;base64,/i.test(trimmed)
  ) {
    return trimmed
  }
  return ''
}

export function getCvDownloadName(profile: Pick<NadiaProfileData, 'fullName' | 'cvFileName'>): string {
  const custom = profile.cvFileName.trim()
  if (custom) return custom
  const slug = profile.fullName
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return `${slug || 'Portfolio'}-CV.pdf`
}

export function isDirectCvFile(href: string): boolean {
  return href.startsWith('data:') || href.startsWith('/')
}

export function getCvDisplayLabel(
  profile: Pick<NadiaProfileData, 'fullName' | 'cvUrl' | 'cvFileName'>,
  safeHref: string,
): string {
  const customName = profile.cvFileName.trim()
  if (customName) return customName
  if (safeHref.startsWith('data:')) return getCvDownloadName(profile)
  try {
    const parsed = new URL(safeHref, 'https://portfolio.local')
    if (safeHref.startsWith('/')) return parsed.pathname
    return `${parsed.hostname}${parsed.pathname === '/' ? '' : parsed.pathname}`
  } catch {
    return getCvDownloadName(profile)
  }
}
