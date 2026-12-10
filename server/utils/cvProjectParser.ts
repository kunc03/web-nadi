import type {
  BilingualText,
  ProjectCase,
  ProjectCategory,
} from '~~/app/data/portfolio'

export type CvParseScope = 'projects' | 'projects-and-experience'
export type CvParserMode = 'smart' | 'ai'

export interface CvProjectCandidate {
  candidateId: string
  sourceSection: 'projects' | 'experience' | 'unsectioned'
  confidence: 'high' | 'medium'
  period: string
  rawBlock: string
  project: ProjectCase
}

export interface CvParseResult {
  candidates: CvProjectCandidate[]
  cleanedText: string
  detectedSections: string[]
  usedFallbackSection: boolean
  parserModeUsed: CvParserMode
  aiAvailable: boolean
  warnings: string[]
}

type SectionKind = 'projects' | 'experience' | 'other'

interface RawBlock {
  section: 'projects' | 'experience' | 'unsectioned'
  lines: string[]
}

const CATEGORY_PALETTES: Record<Exclude<ProjectCategory, 'all'>, string[]> = {
  'pm-systems': ['#2563EB', '#7C3AED', '#0F766E'],
  'iot-mobile': ['#0891B2', '#E11D48', '#2563EB'],
  'data-ml': ['#059669', '#D97706', '#4F46E5'],
}

const CATEGORY_META: Record<
  Exclude<ProjectCategory, 'all'>,
  { label: BilingualText; defaultContext: BilingualText }
> = {
  'pm-systems': {
    label: { en: 'PM & Systems', id: 'PM & Sistem' },
    defaultContext: { en: 'Product · Systems Analysis', id: 'Produk · Analisis Sistem' },
  },
  'iot-mobile': {
    label: { en: 'IoT & Mobile', id: 'IoT & Mobile' },
    defaultContext: { en: 'Mobile · Embedded & IoT', id: 'Mobile · Embedded & IoT' },
  },
  'data-ml': {
    label: { en: 'Data & ML', id: 'Data & ML' },
    defaultContext: { en: 'Data Analytics · Machine Learning', id: 'Analisis Data · Machine Learning' },
  },
}

const PROJECT_SECTION_PATTERNS = [
  /^(selected|featured|key|notable|academic|personal|technical|major|capstone|relevant)?\s*projects?(\s*(experience|highlights|list|portfolio))?$/i,
  /^project\s+(experience|history|work|portfolio)$/i,
  /^(selected\s+work|case\s+studies|portfolio)$/i,
  /^(pengalaman\s+)?proyek(\s+(pilihan|akademik|unggulan|utama))?$/i,
  /^(daftar\s+proyek|portofolio(\s+proyek)?)$/i,
]

const EXPERIENCE_SECTION_PATTERNS = [
  /^(work|professional|relevant|industry|internship|practical|research|organizational|leadership|career)?\s*experiences?$/i,
  /^(internships?|work\s+history|employment(\s+history)?)$/i,
  /^pengalaman(\s+(kerja|magang|organisasi|riset|profesional))?$/i,
  /^riwayat\s+(pekerjaan|kerja)$/i,
]

const OTHER_SECTION_PATTERNS = [
  /^(education|academic(\s+background)?|pendidikan|riwayat\s+pendidikan)$/i,
  /^(skills?|technical\s+skills?|core\s+competenc(y|ies)|tech\s+stack|tools?(\s*&\s*technologies)?|keahlian|keterampilan|kemampuan)$/i,
  /^(certifications?|certificates?|licenses?(\s*&\s*certifications?)?|sertifikasi|lisensi)$/i,
  /^(awards?|honors?(\s*&\s*awards?)?|achievements?|penghargaan|prestasi)$/i,
  /^(languages?|bahasa|interests?|hobbies?|hobi|references?|referensi)$/i,
  /^(summary|professional\s+summary|profile|about(\s+me)?|objective|career\s+objective|ringkasan|profil|tentang\s+saya)$/i,
  /^(contact(\s+info(rmation)?)?|kontak|informasi\s+kontak)$/i,
  /^(publications?|publikasi|volunteering|volunteer\s+experience)$/i,
]

const BULLET_PREFIX_RE = /^(?:[•●▪▫◦‣➢➤✓✔▸▹◆◇■□*-]|–\s+|—\s+)\s*/
const NUMBERED_PREFIX_RE = /^(?:\[\d+\]|#?\d{1,2}[.)])\s+/
const META_LABEL_RE =
  /^(?:tech\s*stack|technologies|technology|tools?|stack|skills?\s*used|built\s+with|environment|platform|teknologi|alat|perangkat)\s*[:\-–]\s*(.+)$/i
const ROLE_LABEL_RE = /^(?:role|position|title|peran|posisi|jabatan)\s*[:\-–]\s*(.+)$/i
const LINK_LABEL_RE = /^(?:link|url|demo|live|repo|repository|github|website|tautan)\s*[:\-–]\s*(.+)$/i
const OVERVIEW_LABEL_RE = /^(?:overview|summary|description|deskripsi|ringkasan)\s*[:\-–]\s*(.+)$/i

const MONTH_PATTERN =
  '(?:Jan(?:uary|uari)?|Feb(?:ruary|ruari)?|Mar(?:ch|et)?|Apr(?:il)?|May|Mei|Jun(?:e|i)?|Jul(?:y|i)?|Aug(?:ust)?|Agu(?:stus)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Okt(?:ober)?|Nov(?:ember)?|Dec(?:ember)?|Des(?:ember)?)'
const DATE_RANGE_RE = new RegExp(
  `(?:\\(?\\b${MONTH_PATTERN}\\.?\\s+\\d{4}\\s*(?:[-–—]|to|s\\.?d\\.?|until)\\s*(?:${MONTH_PATTERN}\\.?\\s+\\d{4}|Present|Current|Now|Sekarang|Saat\\s+ini)\\b\\)?|\\(?\\b(?:19|20)\\d{2}\\s*[-–—]\\s*(?:(?:19|20)\\d{2}|Present|Current|Now|Sekarang)\\b\\)?|\\(?\\b${MONTH_PATTERN}\\.?\\s+(?:19|20)\\d{2}\\b\\)?|\\((?:19|20)\\d{2}\\))`,
  'i',
)

const ROLE_KEYWORDS_RE =
  /\b(Project Manager|Product Owner|Product Manager|System Analyst|Business Analyst|UX Researcher|UI\/UX Designer|UI Designer|UX Designer|Data Analyst|Data Scientist|Machine Learning Engineer|ML Engineer|Software Engineer|Full[- ]?Stack Developer|Frontend Developer|Backend Developer|Mobile Developer|Android Developer|iOS Developer|Web Developer|Quality Assurance|QA Engineer|Scrum Master|Tech Lead|Team Lead|Lead Researcher|Initiator|Developer|Researcher|Analyst|Designer|Architect|Coordinator|Intern|Magang|Peneliti|Pengembang)\b/i

interface TechDictionaryItem {
  label: string
  pattern: RegExp
  categoryHint?: Exclude<ProjectCategory, 'all'>
}

const TECH_DICTIONARY: TechDictionaryItem[] = [
  { label: 'Jira', pattern: /\bjira\b/i, categoryHint: 'pm-systems' },
  { label: 'Kanban', pattern: /\bkanban\b/i, categoryHint: 'pm-systems' },
  { label: 'Scrum', pattern: /\bscrum\b/i, categoryHint: 'pm-systems' },
  { label: 'Agile', pattern: /\bagile\b/i, categoryHint: 'pm-systems' },
  { label: 'Trello', pattern: /\btrello\b/i, categoryHint: 'pm-systems' },
  { label: 'Notion', pattern: /\bnotion\b/i, categoryHint: 'pm-systems' },
  { label: 'Asana', pattern: /\basana\b/i, categoryHint: 'pm-systems' },
  { label: 'Linear', pattern: /\blinear\b/i, categoryHint: 'pm-systems' },
  { label: 'Confluence', pattern: /\bconfluence\b/i, categoryHint: 'pm-systems' },
  { label: 'Figma', pattern: /\bfigma\b/i, categoryHint: 'pm-systems' },
  { label: 'Draw.io', pattern: /\bdraw\.?io\b/i, categoryHint: 'pm-systems' },
  { label: 'ERD', pattern: /\berd\b|entity\s+relationship/i, categoryHint: 'pm-systems' },
  { label: 'UML', pattern: /\buml\b/i, categoryHint: 'pm-systems' },
  { label: 'BPMN', pattern: /\bbpmn\b/i, categoryHint: 'pm-systems' },
  { label: 'UAT', pattern: /\buat\b/i, categoryHint: 'pm-systems' },
  { label: 'System Analysis', pattern: /\bsystem\s+analys(?:is|t)\b/i, categoryHint: 'pm-systems' },
  { label: 'MySQL', pattern: /\bmysql\b/i, categoryHint: 'pm-systems' },
  { label: 'PostgreSQL', pattern: /\bpostgres(?:ql)?\b/i, categoryHint: 'pm-systems' },
  { label: 'SQL', pattern: /\bsql\b/i },
  { label: 'Supabase', pattern: /\bsupabase\b/i, categoryHint: 'pm-systems' },
  { label: 'Firebase', pattern: /\bfirebase\b/i, categoryHint: 'iot-mobile' },
  { label: 'MongoDB', pattern: /\bmongodb\b/i },
  { label: 'Redis', pattern: /\bredis\b/i },
  { label: 'Nuxt', pattern: /\bnuxt(?:\.?js)?\b/i, categoryHint: 'pm-systems' },
  { label: 'Vue.js', pattern: /\bvue(?:\.?js)?\b/i, categoryHint: 'pm-systems' },
  { label: 'React', pattern: /\breact(?:\.?js)?\b/i, categoryHint: 'pm-systems' },
  { label: 'Next.js', pattern: /\bnext\.?js\b/i, categoryHint: 'pm-systems' },
  { label: 'TypeScript', pattern: /\btypescript\b/i },
  { label: 'JavaScript', pattern: /\bjavascript\b/i },
  { label: 'Node.js', pattern: /\bnode\.?js\b/i },
  { label: 'Tailwind CSS', pattern: /\btailwind(?:\s*css)?\b/i },
  { label: 'Bootstrap', pattern: /\bbootstrap\b/i },
  { label: 'Laravel', pattern: /\blaravel\b/i, categoryHint: 'pm-systems' },
  { label: 'PHP', pattern: /\bphp\b/i, categoryHint: 'pm-systems' },
  { label: 'Go', pattern: /\bgolang\b/i },
  { label: 'Docker', pattern: /\bdocker\b/i },
  { label: 'REST API', pattern: /\brest(?:ful)?\s*api\b/i },
  { label: 'GraphQL', pattern: /\bgraphql\b/i },
  { label: 'Arduino', pattern: /\barduino(?:\s+uno)?\b/i, categoryHint: 'iot-mobile' },
  { label: 'ESP8266', pattern: /\besp8266\b/i, categoryHint: 'iot-mobile' },
  { label: 'ESP32', pattern: /\besp32\b/i, categoryHint: 'iot-mobile' },
  { label: 'MQTT', pattern: /\bmqtt\b/i, categoryHint: 'iot-mobile' },
  { label: 'IoT', pattern: /\biot\b|internet\s+of\s+things/i, categoryHint: 'iot-mobile' },
  { label: 'Kotlin', pattern: /\bkotlin\b/i, categoryHint: 'iot-mobile' },
  { label: 'Android Studio', pattern: /\bandroid\s+studio\b/i, categoryHint: 'iot-mobile' },
  { label: 'Android', pattern: /\bandroid\b/i, categoryHint: 'iot-mobile' },
  { label: 'Flutter', pattern: /\bflutter\b/i, categoryHint: 'iot-mobile' },
  { label: 'Dart', pattern: /\bdart\b/i, categoryHint: 'iot-mobile' },
  { label: 'React Native', pattern: /\breact\s+native\b/i, categoryHint: 'iot-mobile' },
  { label: 'Swift', pattern: /\bswift\b/i, categoryHint: 'iot-mobile' },
  { label: 'Python', pattern: /\bpython\b/i, categoryHint: 'data-ml' },
  { label: 'Random Forest', pattern: /\brandom\s+forest\b/i, categoryHint: 'data-ml' },
  { label: 'SVM', pattern: /\bsvm\b|support\s+vector\s+machine/i, categoryHint: 'data-ml' },
  { label: 'Scikit-Learn', pattern: /\bscikit-?learn\b|\bsklearn\b/i, categoryHint: 'data-ml' },
  { label: 'TensorFlow', pattern: /\btensorflow\b/i, categoryHint: 'data-ml' },
  { label: 'PyTorch', pattern: /\bpytorch\b/i, categoryHint: 'data-ml' },
  { label: 'Pandas', pattern: /\bpandas\b/i, categoryHint: 'data-ml' },
  { label: 'NumPy', pattern: /\bnumpy\b/i, categoryHint: 'data-ml' },
  { label: 'Streamlit', pattern: /\bstreamlit\b/i, categoryHint: 'data-ml' },
  { label: 'Tableau', pattern: /\btableau\b/i, categoryHint: 'data-ml' },
  { label: 'Power BI', pattern: /\bpower\s*bi\b/i, categoryHint: 'data-ml' },
  { label: 'Looker Studio', pattern: /\blooker(?:\s+studio)?\b/i, categoryHint: 'data-ml' },
  { label: 'Excel', pattern: /\b(?:microsoft\s+)?excel\b/i, categoryHint: 'data-ml' },
  { label: 'XGBoost', pattern: /\bxgboost\b/i, categoryHint: 'data-ml' },
  { label: 'OpenCV', pattern: /\bopencv\b/i, categoryHint: 'data-ml' },
]

function normalizeCvText(raw: string): string {
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/\u00a0/g, ' ')
    .replace(/\t+/g, ' ')
    .split('\n')
    .map((line) => line.replace(/[ ]{2,}/g, ' ').trimEnd())
    .filter((line) => !/^(?:page\s+\d+(?:\s+of\s+\d+)?|\d+\s*\/\s*\d+)$/i.test(line.trim()))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function classifySectionHeader(line: string): SectionKind | null {
  const trimmed = line.trim()
  if (!trimmed || trimmed.length > 60) return null
  if (BULLET_PREFIX_RE.test(trimmed)) return null

  const normalized = trimmed
    .replace(/^#+\s*/, '')
    .replace(/[:\-–—_]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (!normalized || normalized.split(/\s+/).length > 6) return null
  // Do not confuse a dated project line like "Selected Project (2024)" with a section header
  if (/\b(?:19|20)\d{2}\b/.test(normalized) || normalized.includes('|')) return null

  if (PROJECT_SECTION_PATTERNS.some((re) => re.test(normalized))) return 'projects'
  if (EXPERIENCE_SECTION_PATTERNS.some((re) => re.test(normalized))) return 'experience'
  if (OTHER_SECTION_PATTERNS.some((re) => re.test(normalized))) return 'other'
  return null
}

function isMetadataLine(line: string): boolean {
  const t = line.trim()
  return (
    META_LABEL_RE.test(t) ||
    ROLE_LABEL_RE.test(t) ||
    LINK_LABEL_RE.test(t) ||
    OVERVIEW_LABEL_RE.test(t)
  )
}

function isUrlOnlyLine(line: string): boolean {
  return /^(?:https?:\/\/|www\.|github\.com\/|tinyurl\.com\/|figma\.com\/)\S+$/i.test(line.trim())
}

function looksLikeHeaderLine(line: string): boolean {
  const t = line.trim()
  if (!t || BULLET_PREFIX_RE.test(t)) return false
  if (isMetadataLine(t) || isUrlOnlyLine(t)) return false
  if (NUMBERED_PREFIX_RE.test(t)) return true
  if (DATE_RANGE_RE.test(t)) return true
  if (t.includes(' | ') || t.includes(' — ')) return true
  // Short title-like line (starts uppercase, no trailing period/comma, <= 12 words)
  const words = t.split(/\s+/)
  if (
    words.length <= 12 &&
    t.length <= 95 &&
    /^[A-Z0-9"'(]/.test(t) &&
    !/[.,;:]$/.test(t)
  ) {
    return true
  }
  return false
}

function looksLikeWrappedContinuation(prevLine: string, currLine: string): boolean {
  const curr = currLine.trim()
  const prev = prevLine.trim()
  if (!curr || !prev) return false
  if (BULLET_PREFIX_RE.test(curr) || NUMBERED_PREFIX_RE.test(curr)) return false
  if (isMetadataLine(curr) || isUrlOnlyLine(curr)) return false
  if (DATE_RANGE_RE.test(curr) || curr.includes(' | ')) return false
  if (/^[a-z(\d,%]/.test(curr)) return true
  // If previous bullet ended without terminal punctuation, likely line-wrapped PDF text
  if (BULLET_PREFIX_RE.test(prev) && !/[.!?)]$/.test(prev)) return true
  return false
}

function splitSectionIntoBlocks(
  lines: string[],
  section: 'projects' | 'experience' | 'unsectioned',
): RawBlock[] {
  const blocks: RawBlock[] = []
  let current: string[] = []
  let seenBodyInBlock = false
  let sawBlank = false

  const flush = () => {
    if (current.length > 0) {
      blocks.push({ section, lines: current })
      current = []
      seenBodyInBlock = false
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      sawBlank = true
      continue
    }

    const isBullet = BULLET_PREFIX_RE.test(line)
    const isMeta = isMetadataLine(line) || isUrlOnlyLine(line)

    if (current.length === 0) {
      current.push(line)
      if (isBullet) seenBodyInBlock = true
      sawBlank = false
      continue
    }

    const prevLine = current[current.length - 1]!

    // Merge wrapped bullet continuations cleanly onto previous line
    if (!sawBlank && seenBodyInBlock && looksLikeWrappedContinuation(prevLine, line)) {
      current[current.length - 1] = `${prevLine} ${line}`
      sawBlank = false
      continue
    }

    if (isBullet) {
      current.push(line)
      seenBodyInBlock = true
      sawBlank = false
      continue
    }

    if (isMeta) {
      current.push(line)
      sawBlank = false
      continue
    }

    // Two-line project header: Line 1 = Title, Line 2 = Role | Org | Date (no bullets yet)
    if (!seenBodyInBlock && current.length === 1 && !NUMBERED_PREFIX_RE.test(line)) {
      const looksLikeSubheader =
        DATE_RANGE_RE.test(line) ||
        line.includes('|') ||
        ROLE_KEYWORDS_RE.test(line) ||
        (!sawBlank && line.length <= 120)
      if (looksLikeSubheader) {
        current.push(line)
        sawBlank = false
        continue
      }
    }

    // Start a new project block if we already saw body content OR blank line separated distinct headers
    if (seenBodyInBlock && looksLikeHeaderLine(line)) {
      flush()
      current.push(line)
      sawBlank = false
      continue
    }

    if (sawBlank && looksLikeHeaderLine(line) && current.length >= 2) {
      flush()
      current.push(line)
      sawBlank = false
      continue
    }

    // Otherwise append as overview/paragraph line inside current block
    current.push(line)
    if (line.length > 75 && !DATE_RANGE_RE.test(line) && !line.includes('|')) {
      seenBodyInBlock = true
    }
    sawBlank = false
  }

  flush()
  return blocks
}

function extractUrls(text: string): { url: string; label: string } | null {
  const fullRe = /https?:\/\/[^\s)>,;\]"']+/gi
  const fullMatches = text.match(fullRe) ?? []
  for (const raw of fullMatches) {
    const cleaned = raw.replace(/[.,;:!?]+$/, '')
    if (/linkedin\.com\/in\//i.test(cleaned)) continue
    return {
      url: cleaned,
      label: cleaned.replace(/^https?:\/\//i, '').replace(/\/+$/, ''),
    }
  }

  const domainRe =
    /\b((?:github\.com|gitlab\.com|tinyurl\.com|bit\.ly|figma\.com|streamlit\.app|vercel\.app)\/[^\s)>,;\]"']+)/i
  const domainMatch = text.match(domainRe)
  if (domainMatch?.[1]) {
    const cleaned = domainMatch[1].replace(/[.,;:!?]+$/, '')
    return {
      url: `https://${cleaned}`,
      label: cleaned.replace(/\/+$/, ''),
    }
  }

  return null
}

function detectTechStack(allText: string, explicitLines: string[]): string[] {
  const found: string[] = []
  const seenLower = new Set<string>()

  const pushUnique = (item: string) => {
    const clean = item.trim().replace(/^[•*-]\s*/, '').replace(/[.;]+$/, '').trim()
    if (!clean || clean.length > 34) return
    const key = clean.toLowerCase()
    if (seenLower.has(key)) return
    seenLower.add(key)
    found.push(clean)
  }

  for (const raw of explicitLines) {
    const parts = raw.split(/[,|•;/]+/)
    for (const part of parts) {
      pushUnique(part)
    }
  }

  for (const entry of TECH_DICTIONARY) {
    if (entry.pattern.test(allText)) {
      pushUnique(entry.label)
    }
  }

  return found.slice(0, 8)
}

function classifyCategory(text: string, stack: string[]): Exclude<ProjectCategory, 'all'> {
  const combined = `${text} ${stack.join(' ')}`.toLowerCase()
  let pmScore = 0
  let iotScore = 0
  let dataScore = 0

  const scoreKeywords = (terms: string[], weight: number): number =>
    terms.reduce((acc, term) => (combined.includes(term) ? acc + weight : acc), 0)

  iotScore += scoreKeywords(
    [
      'iot',
      'arduino',
      'esp8266',
      'esp32',
      'sensor',
      'hardware',
      'embedded',
      'mqtt',
      'telemetry',
      'kotlin',
      'android',
      'flutter',
      'dart',
      'ios',
      'swift',
      'react native',
      'mobile app',
      'mobile',
    ],
    2,
  )

  dataScore += scoreKeywords(
    [
      'machine learning',
      'deep learning',
      'random forest',
      'svm',
      'support vector',
      'classification',
      'regression',
      'clustering',
      'prediction',
      'predict',
      'scikit',
      'tensorflow',
      'pytorch',
      'xgboost',
      'streamlit',
      'kaggle',
      'tableau',
      'power bi',
      'data analysis',
      'data science',
      'analytics',
      'confusion matrix',
      'f1 score',
      'accuracy',
      'dataset',
      'pandas',
      'numpy',
      'python',
    ],
    2,
  )

  pmScore += scoreKeywords(
    [
      'project manager',
      'product owner',
      'product manager',
      'system analyst',
      'business analyst',
      'jira',
      'kanban',
      'scrum',
      'agile',
      'erd',
      'uml',
      'bpmn',
      'uat',
      'workflow',
      'approval',
      'erp',
      'crm',
      'stakeholder',
      'requirements',
      'figma',
      'ux research',
      'ui/ux',
      'dashboard',
      'portal',
      'web',
    ],
    2,
  )

  if (iotScore > pmScore && iotScore >= dataScore && iotScore >= 2) return 'iot-mobile'
  if (dataScore > pmScore && dataScore > iotScore && dataScore >= 2) return 'data-ml'
  return 'pm-systems'
}

function extractQuantitativeMetrics(
  bullets: string[],
  overviewText: string,
  stack: string[],
  roleEn: string,
  period: string,
  category: Exclude<ProjectCategory, 'all'>,
): { label: BilingualText; value: string }[] {
  const metrics: { label: BilingualText; value: string }[] = []
  const usedValues = new Set<string>()
  const corpus = [...bullets, overviewText].join(' ')

  const addMetric = (enLabel: string, idLabel: string, value: string) => {
    const cleanVal = value.trim()
    if (!cleanVal || usedValues.has(cleanVal.toLowerCase()) || metrics.length >= 3) return
    usedValues.add(cleanVal.toLowerCase())
    metrics.push({
      label: { en: enLabel, id: idLabel },
      value: cleanVal,
    })
  }

  // 1. Accuracy / F1 / Performance percentages
  const accMatch = corpus.match(/(\d{2,3}(?:\.\d+)?%)\s*(?:accuracy|precision|recall|f1|akurasi)/i)
    ?? corpus.match(/(?:accuracy|akurasi|precision|f1(?:\s+score)?)\s*(?:of|:|sebesar)?\s*(\d{2,3}(?:\.\d+)?%|0\.\d{2})/i)
  if (accMatch?.[1]) {
    addMetric('Accuracy', 'Akurasi', accMatch[1])
  }

  // 2. Improvement / Reduction percentage
  const pctImproveMatch = corpus.match(
    /(?:reduc(?:ed|ing)|improv(?:ed|ing)|increas(?:ed|ing)|accelerat(?:ed|ing)|cut|boost(?:ed)?|mengurangi|meningkatkan|mempercepat)[^.]{0,45}?(\d{1,3}(?:\.\d+)?%)/i,
  ) ?? corpus.match(/(\d{1,3}(?:\.\d+)?%)\s*(?:faster|reduction|improvement|increase|efficiency|lebih cepat|efisiensi)/i)
  if (pctImproveMatch?.[1]) {
    addMetric('Impact', 'Dampak', pctImproveMatch[1])
  }

  // 3. Scale / Volume counts (users, samples, regions, modules, features, sensors)
  const scaleMatch = corpus.match(
    /\b(\d{1,3}(?:[.,]\d{3})+|\d{1,4}\+?)\s+(users?|pengguna|samples?|records?|rows?|regions?|areas?|wilayah|modules?|modul|features?|fitur|sensors?|departments?|teams?|clients?)\b/i,
  )
  if (scaleMatch?.[1] && scaleMatch[2]) {
    const unitRaw = scaleMatch[2]
    const unitCap = unitRaw.charAt(0).toUpperCase() + unitRaw.slice(1)
    addMetric('Scale', 'Skala', `${scaleMatch[1]} ${unitCap}`)
  }

  // Fill remaining slots up to 3 so cards always render a complete 3-column strip
  if (metrics.length < 3) {
    const methodMatch = stack.find((s) =>
      /^(Kanban|Scrum|Agile|Jira|ERD|SVM|Random Forest|UAT)$/i.test(s),
    )
    if (methodMatch) {
      addMetric('Methodology', 'Metodologi', methodMatch)
    } else {
      addMetric('Category', 'Kategori', CATEGORY_META[category].label.en)
    }
  }

  if (metrics.length < 3 && stack.length > 0) {
    const topStack = stack.slice(0, 2).join(' · ')
    addMetric('Core Stack', 'Teknologi', topStack)
  }

  if (metrics.length < 3 && period) {
    addMetric('Period', 'Periode', period.length > 18 ? period.match(/(?:19|20)\d{2}/)?.[0] || period.slice(0, 16) : period)
  }

  if (metrics.length < 3) {
    const shortRole = roleEn.split(/[,&·]/)[0]?.trim() || 'Delivered'
    addMetric('Role', 'Peran', shortRole.length > 18 ? 'Project Lead' : shortRole)
  }

  while (metrics.length < 3) {
    addMetric('Status', 'Status', 'Completed')
  }

  return metrics.slice(0, 3)
}

function sanitizePeriod(raw: string): string {
  return raw.replace(/^\(|\)$/g, '').replace(/\s+/g, ' ').trim()
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36)
}

function parseBlockToCandidate(
  block: RawBlock,
  index: number,
  categoryCounters: Record<Exclude<ProjectCategory, 'all'>, number>,
): CvProjectCandidate | null {
  if (block.lines.length === 0) return null

  const fullBlockText = block.lines.join('\n')
  const firstLine = block.lines[0]!.replace(NUMBERED_PREFIX_RE, '').trim()

  // Extract period from first 2 lines
  const headerSample = block.lines.slice(0, 2).join(' ')
  const periodMatch = headerSample.match(DATE_RANGE_RE)
  const period = periodMatch ? sanitizePeriod(periodMatch[0]) : ''

  // Extract external URL across whole block
  const linkObj = extractUrls(fullBlockText)

  // Clean URLs & period out of header line before splitting segments
  let cleanHeader = firstLine
  if (linkObj) {
    cleanHeader = cleanHeader
      .replace(linkObj.url, '')
      .replace(linkObj.label, '')
      .trim()
  }
  if (periodMatch) {
    cleanHeader = cleanHeader.replace(periodMatch[0], '').trim()
  }
  cleanHeader = cleanHeader.replace(/[|—–\-:,]+$/g, '').trim()

  const headerSegments = cleanHeader
    .split(/\s*(?:\||—|–)\s*|\s+-\s+/)
    .map((s) => s.trim())
    .filter(Boolean)

  let title = headerSegments[0] || firstLine
  // Check if title ends with parenthetical tech list like "App Name (Kotlin, Firebase)"
  const parenMatch = title.match(/^(.+?)\s*\(([^)]{2,60})\)$/)
  const extraParenTech: string[] = []
  if (parenMatch?.[1] && parenMatch[2]) {
    const inside = parenMatch[2]
    if (
      inside.includes(',') &&
      TECH_DICTIONARY.some((d) => d.pattern.test(inside))
    ) {
      title = parenMatch[1].trim()
      extraParenTech.push(inside)
    }
  }

  let extractedRole = ''
  const subtitleParts: string[] = headerSegments.slice(1)
  const explicitTechLines: string[] = [...extraParenTech]
  const explicitOverviewLines: string[] = []
  const bullets: string[] = []
  const proseLines: string[] = []

  for (let i = 1; i < block.lines.length; i++) {
    let line = block.lines[i]!.trim()
    if (linkObj) {
      line = line.replace(linkObj.url, '').replace(linkObj.label, '').trim()
    }
    if (!line || isUrlOnlyLine(line)) continue

    const metaMatch = line.match(META_LABEL_RE)
    if (metaMatch?.[1]) {
      explicitTechLines.push(metaMatch[1])
      continue
    }

    const roleMatch = line.match(ROLE_LABEL_RE)
    if (roleMatch?.[1]) {
      extractedRole = roleMatch[1].trim()
      continue
    }

    const linkLabelMatch = line.match(LINK_LABEL_RE)
    if (linkLabelMatch) continue

    const ovMatch = line.match(OVERVIEW_LABEL_RE)
    if (ovMatch?.[1]) {
      explicitOverviewLines.push(ovMatch[1].trim())
      continue
    }

    if (BULLET_PREFIX_RE.test(line)) {
      const cleanedBullet = line.replace(BULLET_PREFIX_RE, '').trim()
      if (cleanedBullet.length >= 8) {
        bullets.push(cleanedBullet)
      }
      continue
    }

    // Line 2 metadata/role/org line before bullets start
    if (i === 1 && bullets.length === 0) {
      let cleanLine2 = periodMatch ? line.replace(periodMatch[0], '').trim() : line
      cleanLine2 = cleanLine2.replace(/^[|—–\-,]+|[|—–\-,]+$/g, '').trim()
      if (cleanLine2) {
        const segs = cleanLine2
          .split(/\s*(?:\||—|–)\s*/)
          .map((s) => s.trim())
          .filter(Boolean)
        for (const seg of segs) {
          if (!extractedRole && ROLE_KEYWORDS_RE.test(seg) && seg.length <= 65) {
            extractedRole = seg
          } else if (seg.length <= 90) {
            subtitleParts.push(seg)
          } else {
            proseLines.push(seg)
          }
        }
        continue
      }
    }

    proseLines.push(line)
  }

  // Check if any header segment was actually a role
  const filteredSubtitles: string[] = []
  for (const part of subtitleParts) {
    if (!extractedRole && ROLE_KEYWORDS_RE.test(part) && part.length <= 60) {
      extractedRole = part
    } else if (part && part.toLowerCase() !== title.toLowerCase()) {
      filteredSubtitles.push(part)
    }
  }

  if (!extractedRole) {
    const roleHit = fullBlockText.match(ROLE_KEYWORDS_RE)
    extractedRole = roleHit?.[1] ?? 'Project Contributor'
  }

  // Guard against noise blocks (e.g., stray contact line or single short word without context)
  const totalMeaningfulItems = bullets.length + proseLines.length + explicitOverviewLines.length
  if (title.length < 2 || (totalMeaningfulItems === 0 && explicitTechLines.length === 0)) {
    return null
  }
  if (/^(?:email|phone|whatsapp|linkedin|github|address|location|domisili)\b/i.test(title)) {
    return null
  }

  const stack = detectTechStack(fullBlockText, explicitTechLines)
  const category = classifyCategory(fullBlockText, stack)
  const catIdx = categoryCounters[category]
  categoryCounters[category] += 1
  const palette = CATEGORY_PALETTES[category]
  const accentHex = palette[catIdx % palette.length]!

  const highlights = (bullets.length > 0 ? bullets : proseLines).slice(0, 5)
  if (highlights.length === 0 && explicitOverviewLines.length > 0) {
    highlights.push(explicitOverviewLines[0]!)
  }
  if (highlights.length === 0) {
    highlights.push(`Built ${title} using ${stack.slice(0, 3).join(', ') || 'modern tools'}.`)
  }

  const overviewRaw =
    explicitOverviewLines.join(' ').trim() ||
    proseLines.join(' ').trim() ||
    highlights.slice(0, 2).join(' ')

  const subtitleText =
    filteredSubtitles.join(' · ') ||
    (period ? `${CATEGORY_META[category].label.en} · ${period}` : CATEGORY_META[category].label.en)

  const metrics = extractQuantitativeMetrics(
    highlights,
    overviewRaw,
    stack,
    extractedRole,
    period,
    category,
  )

  const impactMetric = metrics.find(
    (m) => m.label.en === 'Accuracy' || m.label.en === 'Impact' || m.label.en === 'Scale',
  )
  const impactBadgeText = impactMetric
    ? `${impactMetric.value} ${impactMetric.label.en}`
    : period || CATEGORY_META[category].label.en

  const contextTokens = [
    CATEGORY_META[category].label.en,
    ...stack.slice(0, 2),
  ].filter(Boolean)
  const contextText = contextTokens.join(' · ')

  const numberStr = String(index + 1).padStart(2, '0')
  const project: ProjectCase = {
    id: `cv-${slugify(title) || 'project'}-${index + 1}`,
    number: numberStr,
    category,
    preview: 'generic',
    accentHex,
    title,
    subtitle: { en: subtitleText, id: subtitleText },
    role: { en: extractedRole, id: extractedRole },
    contextTag: { en: contextText, id: contextText },
    impactBadge: { en: impactBadgeText, id: impactBadgeText },
    overview: { en: overviewRaw, id: overviewRaw },
    highlightsTitle: { en: 'Key Contributions', id: 'Kontribusi Utama' },
    highlights: {
      en: [...highlights],
      id: [...highlights],
    },
    metrics,
    stack: stack.length > 0 ? stack : [CATEGORY_META[category].label.en],
    externalUrl: linkObj?.url ?? '',
    externalLabel: linkObj?.label ?? '',
  }

  const confidence: 'high' | 'medium' =
    block.section === 'projects' || (highlights.length >= 2 && stack.length >= 2)
      ? 'high'
      : 'medium'

  return {
    candidateId: `cand-${index}-${slugify(title) || 'item'}`,
    sourceSection: block.section,
    confidence,
    period,
    rawBlock: block.lines.join('\n'),
    project,
  }
}

export function isAiCvExtractionConfigured(): boolean {
  return Boolean(
    process.env.GEMINI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim(),
  )
}

async function tryExtractWithAi(
  cleanedText: string,
  scope: CvParseScope,
): Promise<CvProjectCandidate[] | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim()
  const openaiKey = process.env.OPENAI_API_KEY?.trim()
  if (!geminiKey && !openaiKey) return null

  const scopeInstruction =
    scope === 'projects-and-experience'
      ? 'Extract projects AND significant work/internship/research experiences as portfolio projects.'
      : 'Prioritize the Projects / Portfolio section; if none exists, fall back to Work/Research Experience projects.'

  const prompt = `You are a structured CV-to-Portfolio extractor.
${scopeInstruction}
Return STRICT JSON array (no markdown fences) of project objects matching:
[
  {
    "sourceSection": "projects" | "experience",
    "period": "string",
    "title": "string",
    "category": "pm-systems" | "iot-mobile" | "data-ml",
    "subtitleEn": "string",
    "subtitleId": "string",
    "roleEn": "string",
    "roleId": "string",
    "impactBadgeEn": "string",
    "impactBadgeId": "string",
    "overviewEn": "string",
    "overviewId": "string",
    "highlightsEn": ["string"],
    "highlightsId": ["string"],
    "metrics": [{"labelEn":"string","labelId":"string","value":"string"}],
    "stack": ["string"],
    "externalUrl": "string"
  }
]
Rules:
- Only extract items genuinely present in the CV text. Do not invent facts or metrics.
- Ensure exactly 3 metrics per project (extract real quantitative numbers if available, otherwise methodology/stack/period).
- Provide natural English AND Indonesian translations for bilingual fields.
- Keep stack items concise (max 8 items).

CV TEXT:
${cleanedText.slice(0, 22000)}`

  let rawJsonText = ''

  try {
    if (geminiKey) {
      const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash'
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.15,
              responseMimeType: 'application/json',
            },
          }),
        },
      )
      if (!res.ok) return null
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[]
      }
      rawJsonText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    } else if (openaiKey) {
      const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini'
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.15,
          messages: [{ role: 'user', content: prompt }],
        }),
      })
      if (!res.ok) return null
      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[]
      }
      rawJsonText = data.choices?.[0]?.message?.content ?? ''
    }

    const stripped = rawJsonText
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```$/i, '')
      .trim()
    if (!stripped) return null

    const parsed = JSON.parse(stripped) as unknown
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { projects?: unknown }).projects)
        ? (parsed as { projects: unknown[] }).projects
        : null

    if (!list || list.length === 0) return null

    const categoryCounters: Record<Exclude<ProjectCategory, 'all'>, number> = {
      'pm-systems': 0,
      'iot-mobile': 0,
      'data-ml': 0,
    }

    const results: CvProjectCandidate[] = []
    for (let i = 0; i < list.length; i++) {
      const item = list[i] as Record<string, unknown>
      const title = typeof item.title === 'string' ? item.title.trim() : ''
      if (!title) continue

      const catRaw = item.category
      const category: Exclude<ProjectCategory, 'all'> =
        catRaw === 'iot-mobile' || catRaw === 'data-ml' || catRaw === 'pm-systems'
          ? catRaw
          : 'pm-systems'

      const palette = CATEGORY_PALETTES[category]
      const accentHex = palette[categoryCounters[category] % palette.length]!
      categoryCounters[category] += 1

      const stack = Array.isArray(item.stack)
        ? item.stack.filter((s): s is string => typeof s === 'string' && s.trim().length > 0).slice(0, 8)
        : [CATEGORY_META[category].label.en]

      const rawMetrics = Array.isArray(item.metrics) ? item.metrics : []
      const metrics: { label: BilingualText; value: string }[] = rawMetrics
        .slice(0, 3)
        .map((m) => {
          const obj = (m && typeof m === 'object' ? m : {}) as Record<string, unknown>
          const labelEn = typeof obj.labelEn === 'string' && obj.labelEn.trim() ? obj.labelEn.trim() : 'Metric'
          const labelId = typeof obj.labelId === 'string' && obj.labelId.trim() ? obj.labelId.trim() : labelEn
          const value = typeof obj.value === 'string' && obj.value.trim() ? obj.value.trim() : '-'
          return { label: { en: labelEn, id: labelId }, value }
        })
      while (metrics.length < 3) {
        metrics.push({
          label: { en: 'Stack', id: 'Teknologi' },
          value: stack[metrics.length] || CATEGORY_META[category].label.en,
        })
      }

      const highlightsEn = Array.isArray(item.highlightsEn)
        ? item.highlightsEn.filter((h): h is string => typeof h === 'string' && h.trim().length > 0).slice(0, 5)
        : []
      const highlightsId = Array.isArray(item.highlightsId)
        ? item.highlightsId.filter((h): h is string => typeof h === 'string' && h.trim().length > 0).slice(0, 5)
        : [...highlightsEn]

      const externalUrl = typeof item.externalUrl === 'string' ? item.externalUrl.trim() : ''
      const externalLabel = externalUrl
        ? externalUrl.replace(/^https?:\/\//i, '').replace(/\/+$/, '')
        : ''
      const period = typeof item.period === 'string' ? item.period.trim() : ''
      const contextEn = [CATEGORY_META[category].label.en, ...stack.slice(0, 2)].join(' · ')
      const contextId = [CATEGORY_META[category].label.id, ...stack.slice(0, 2)].join(' · ')

      const project: ProjectCase = {
        id: `cv-${slugify(title) || 'project'}-${i + 1}`,
        number: String(i + 1).padStart(2, '0'),
        category,
        preview: 'generic',
        accentHex,
        title,
        subtitle: {
          en: typeof item.subtitleEn === 'string' && item.subtitleEn.trim() ? item.subtitleEn.trim() : CATEGORY_META[category].label.en,
          id: typeof item.subtitleId === 'string' && item.subtitleId.trim() ? item.subtitleId.trim() : CATEGORY_META[category].label.id,
        },
        role: {
          en: typeof item.roleEn === 'string' && item.roleEn.trim() ? item.roleEn.trim() : 'Project Contributor',
          id: typeof item.roleId === 'string' && item.roleId.trim() ? item.roleId.trim() : 'Kontributor Proyek',
        },
        contextTag: { en: contextEn, id: contextId },
        impactBadge: {
          en: typeof item.impactBadgeEn === 'string' && item.impactBadgeEn.trim() ? item.impactBadgeEn.trim() : CATEGORY_META[category].label.en,
          id: typeof item.impactBadgeId === 'string' && item.impactBadgeId.trim() ? item.impactBadgeId.trim() : CATEGORY_META[category].label.id,
        },
        overview: {
          en: typeof item.overviewEn === 'string' && item.overviewEn.trim() ? item.overviewEn.trim() : (highlightsEn[0] ?? title),
          id: typeof item.overviewId === 'string' && item.overviewId.trim() ? item.overviewId.trim() : (highlightsId[0] ?? title),
        },
        highlightsTitle: { en: 'Key Contributions', id: 'Kontribusi Utama' },
        highlights: {
          en: highlightsEn.length > 0 ? highlightsEn : [title],
          id: highlightsId.length > 0 ? highlightsId : highlightsEn.length > 0 ? highlightsEn : [title],
        },
        metrics,
        stack,
        externalUrl,
        externalLabel,
      }

      results.push({
        candidateId: `cand-ai-${i}-${slugify(title) || 'item'}`,
        sourceSection: item.sourceSection === 'experience' ? 'experience' : 'projects',
        confidence: 'high',
        period,
        rawBlock: [title, ...highlightsEn].join('\n'),
        project,
      })
    }

    return results.length > 0 ? results : null
  } catch {
    return null
  }
}

export async function parseProjectsFromCvText(
  rawText: string,
  options?: { scope?: CvParseScope; mode?: CvParserMode },
): Promise<CvParseResult> {
  const scope: CvParseScope = options?.scope ?? 'projects'
  const requestedMode: CvParserMode = options?.mode ?? 'smart'
  const aiAvailable = isAiCvExtractionConfigured()
  const cleanedText = normalizeCvText(rawText)
  const warnings: string[] = []

  if (!cleanedText) {
    return {
      candidates: [],
      cleanedText: '',
      detectedSections: [],
      usedFallbackSection: false,
      parserModeUsed: 'smart',
      aiAvailable,
      warnings: ['Teks CV kosong. Silakan upload PDF yang berisi teks atau paste isi CV secara manual.'],
    }
  }

  if (requestedMode === 'ai' && aiAvailable) {
    const aiCandidates = await tryExtractWithAi(cleanedText, scope)
    if (aiCandidates && aiCandidates.length > 0) {
      return {
        candidates: aiCandidates,
        cleanedText,
        detectedSections: [],
        usedFallbackSection: false,
        parserModeUsed: 'ai',
        aiAvailable,
        warnings,
      }
    }
    warnings.push('Ekstraksi AI gagal merespons; dialihkan otomatis ke Smart Parser lokal.')
  }

  const lines = cleanedText.split('\n')
  const projectLines: string[] = []
  const experienceLines: string[] = []
  const detectedSections: string[] = []
  let activeSection: SectionKind | null = null

  for (const line of lines) {
    const headerKind = classifySectionHeader(line)
    if (headerKind) {
      activeSection = headerKind
      detectedSections.push(line.trim())
      continue
    }
    if (activeSection === 'projects') {
      projectLines.push(line)
    } else if (activeSection === 'experience') {
      experienceLines.push(line)
    }
  }

  let usedFallbackSection = false
  let blocks: RawBlock[] = []

  if (detectedSections.length === 0) {
    // User pasted project snippet(s) without section headings
    blocks = splitSectionIntoBlocks(lines, 'unsectioned')
  } else if (scope === 'projects-and-experience') {
    blocks = [
      ...splitSectionIntoBlocks(projectLines, 'projects'),
      ...splitSectionIntoBlocks(experienceLines, 'experience'),
    ]
  } else {
    const projBlocks = splitSectionIntoBlocks(projectLines, 'projects')
    if (projBlocks.length > 0) {
      blocks = projBlocks
    } else if (experienceLines.length > 0) {
      usedFallbackSection = true
      blocks = splitSectionIntoBlocks(experienceLines, 'experience')
      warnings.push(
        'Bagian "Projects" tidak ditemukan secara eksplisit — kandidat diekstrak dari bagian Pengalaman Kerja/Organisasi.',
      )
    }
  }

  const categoryCounters: Record<Exclude<ProjectCategory, 'all'>, number> = {
    'pm-systems': 0,
    'iot-mobile': 0,
    'data-ml': 0,
  }

  const candidates: CvProjectCandidate[] = []
  for (const block of blocks) {
    const parsed = parseBlockToCandidate(block, candidates.length, categoryCounters)
    if (parsed) {
      candidates.push(parsed)
    }
  }

  if (candidates.length === 0) {
    warnings.push(
      'Belum ada blok proyek yang terdeteksi. Coba aktifkan opsi "Proyek + Pengalaman Kerja" atau rapikan teks di kotak Teks Terbaca lalu klik Ekstrak Ulang.',
    )
  }

  return {
    candidates,
    cleanedText,
    detectedSections,
    usedFallbackSection,
    parserModeUsed: 'smart',
    aiAvailable,
    warnings,
  }
}
