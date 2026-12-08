import { computed } from 'vue'
import { useState, onMounted, refreshNuxtData } from '#imports'
import {
  createDefaultPortfolioBundle,
  normalizePortfolioBundle,
  getSafeCvHref,
  getCvDownloadName,
  isDirectCvFile,
  getCvDisplayLabel,
  type Locale,
  type Theme,
  type WorkViewMode,
  type PortfolioBundle,
} from '~/data/portfolio'

export type { Locale, Theme, WorkViewMode }
export type StorySectionId = 'overview' | 'intro' | 'work' | 'about' | 'playground' | 'contact'

export interface CmsMetaState {
  provider: string
  persistent: boolean
  vercel: boolean
  updatedAt: string | null
  hasCustomOverride: boolean
}

export function usePortfolioState() {
  const content = useState<PortfolioBundle>('nadia-cms-bundle', createDefaultPortfolioBundle)
  const cmsMeta = useState<CmsMetaState>('nadia-cms-meta', () => ({
    provider: 'local-file',
    persistent: true,
    vercel: false,
    updatedAt: null,
    hasCustomOverride: false,
  }))

  const locale = useState<Locale>('nadia-locale', () => content.value.settings.defaultLocale)
  const theme = useState<Theme>('nadia-gallery-theme', () => content.value.settings.defaultTheme)
  const motionEnabled = useState<boolean>('nadia-motion-enabled', () => content.value.settings.motionDefault)
  const activeSection = useState<StorySectionId>('nadia-active-section', () => 'overview')
  const isScrolledPastHero = useState<boolean>('nadia-scrolled-past-hero', () => false)
  const storyProgress = useState<number>('nadia-story-progress', () => 0)
  const workViewMode = useState<WorkViewMode>('nadia-work-view', () => content.value.settings.defaultWorkView)
  const expandedProjectId = useState<string | null>('nadia-expanded-project-id', () => null)

  const cvHref = computed(() => getSafeCvHref(content.value.profile.cvUrl))
  const cvDownloadName = computed(() => getCvDownloadName(content.value.profile))
  const cvIsDirect = computed(() => isDirectCvFile(cvHref.value))
  const cvDisplayLabel = computed(() => getCvDisplayLabel(content.value.profile, cvHref.value))

  const applyPortfolioResponse = (payload: { content?: unknown; meta?: Partial<CmsMetaState> } | null | undefined) => {
    if (!payload) return
    if (payload.content) {
      content.value = normalizePortfolioBundle(payload.content)
      if (!import.meta.client || !localStorage.getItem('nadia-gallery-theme')) {
        theme.value = content.value.settings.defaultTheme
      }
      if (!import.meta.client || !localStorage.getItem('nadia-portfolio-locale')) {
        locale.value = content.value.settings.defaultLocale
      }
      motionEnabled.value = content.value.settings.motionDefault
      workViewMode.value = content.value.settings.defaultWorkView
    }
    if (payload.meta) {
      cmsMeta.value = {
        ...cmsMeta.value,
        ...payload.meta,
      }
    }
  }

  const refreshPortfolio = async () => {
    await refreshNuxtData('portfolio-cms')
  }

  const toggleTheme = () => {
    theme.value = theme.value === 'daylight' ? 'vibrant' : 'daylight'
    if (import.meta.client) {
      localStorage.setItem('nadia-gallery-theme', theme.value)
    }
  }

  const toggleMotion = () => {
    motionEnabled.value = !motionEnabled.value
    if (import.meta.client) {
      localStorage.setItem('nadia-motion-enabled', motionEnabled.value ? 'on' : 'off')
    }
  }

  const setLocale = (next: Locale) => {
    locale.value = next
    if (import.meta.client) {
      localStorage.setItem('nadia-portfolio-locale', next)
      document.documentElement.lang = next
    }
  }

  const scrollToSection = (id: StorySectionId) => {
    if (!import.meta.client) return
    activeSection.value = id

    if (id === 'overview') {
      window.scrollTo({ top: 0, behavior: motionEnabled.value ? 'smooth' : 'auto' })
      return
    }

    const el = document.getElementById(id)
    if (el) {
      const y = el.getBoundingClientRect().top + window.scrollY - 24
      window.scrollTo({
        top: Math.max(0, y),
        behavior: motionEnabled.value ? 'smooth' : 'auto',
      })
    }
  }

  const initPreferences = () => {
    onMounted(() => {
      const savedMode = localStorage.getItem('nadia-gallery-theme') as Theme | null
      if (savedMode === 'daylight' || savedMode === 'vibrant') {
        theme.value = savedMode
      }

      // Motion switch is hidden from UI; ensure active default unless OS prefers reduced motion.
      localStorage.removeItem('nadia-motion-enabled')
      motionEnabled.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches && content.value.settings.motionDefault

      const savedLocale = localStorage.getItem('nadia-portfolio-locale') as Locale | null
      if (savedLocale === 'en' || savedLocale === 'id') {
        locale.value = savedLocale
        document.documentElement.lang = savedLocale
      }
    })
  }

  return {
    content,
    cmsMeta,
    applyPortfolioResponse,
    refreshPortfolio,
    locale,
    theme,
    motionEnabled,
    activeSection,
    isScrolledPastHero,
    storyProgress,
    workViewMode,
    expandedProjectId,
    cvHref,
    cvDownloadName,
    cvIsDirect,
    cvDisplayLabel,
    toggleTheme,
    toggleMotion,
    setLocale,
    scrollToSection,
    scrollToChapter: scrollToSection,
    initPreferences,
  }
}
