import { useState, onMounted } from '#imports'

export type Locale = 'en' | 'id'
export type Theme = 'daylight' | 'vibrant'
export type WorkViewMode = 'spotlight' | 'grid'
export type StorySectionId = 'overview' | 'intro' | 'work' | 'about' | 'playground' | 'contact'

export function usePortfolioState() {
  const locale = useState<Locale>('nadia-locale', () => 'en')
  const theme = useState<Theme>('nadia-gallery-theme', () => 'daylight')
  const motionEnabled = useState<boolean>('nadia-motion-enabled', () => true)
  const activeSection = useState<StorySectionId>('nadia-active-section', () => 'overview')
  const isScrolledPastHero = useState<boolean>('nadia-scrolled-past-hero', () => false)
  const storyProgress = useState<number>('nadia-story-progress', () => 0)
  const workViewMode = useState<WorkViewMode>('nadia-work-view', () => 'spotlight')
  const expandedProjectId = useState<string | null>('nadia-expanded-project-id', () => null)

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

      const savedMotion = localStorage.getItem('nadia-motion-enabled')
      if (savedMotion === 'off') {
        motionEnabled.value = false
      } else if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        motionEnabled.value = false
      }

      const savedLocale = localStorage.getItem('nadia-portfolio-locale') as Locale | null
      if (savedLocale === 'en' || savedLocale === 'id') {
        locale.value = savedLocale
        document.documentElement.lang = savedLocale
      }
    })
  }

  return {
    locale,
    theme,
    motionEnabled,
    activeSection,
    isScrolledPastHero,
    storyProgress,
    workViewMode,
    expandedProjectId,
    toggleTheme,
    toggleMotion,
    setLocale,
    scrollToSection,
    // Keep alias for any subcomponent compatibility
    scrollToChapter: scrollToSection,
    initPreferences,
  }
}
