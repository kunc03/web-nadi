import { useState, onMounted } from '#imports'

export type Locale = 'en' | 'id'
export type Theme = 'vibrant' | 'daylight'
export type ProjectViewMode = 'cards' | 'index'
export type StoryChapterId = 'overview' | 'about' | 'projects' | 'skills' | 'workflow' | 'contact'

// Target progress centers inside the 6 pinned desktop story chapters (0..1 of #story-track)
export const CHAPTER_PROGRESS_TARGETS: Record<StoryChapterId, number> = {
  overview: 0.0,
  about: 0.27,
  projects: 0.45,
  skills: 0.63,
  workflow: 0.79,
  contact: 0.92,
}

export function usePortfolioState() {
  const locale = useState<Locale>('nadia-locale', () => 'en')
  const theme = useState<Theme>('nadia-atelier-mode', () => 'vibrant')
  const headerTone = useState<'curtain' | 'paper'>('nadia-header-tone', () => 'curtain')
  const activeSection = useState<StoryChapterId>('nadia-active-section', () => 'overview')
  const storyProgress = useState<number>('nadia-story-progress', () => 0)
  const projectViewMode = useState<ProjectViewMode>('nadia-project-view', () => 'cards')
  const expandedProjectId = useState<string | null>('nadia-expanded-project-id', () => null)

  const saveTheme = (next: Theme) => {
    if (import.meta.client) {
      localStorage.setItem('nadia-atelier-mode', next)
    }
  }

  const toggleTheme = () => {
    theme.value = theme.value === 'vibrant' ? 'daylight' : 'vibrant'
    saveTheme(theme.value)
  }

  const setLocale = (next: Locale) => {
    locale.value = next
    if (import.meta.client) {
      localStorage.setItem('nadia-portfolio-locale', next)
      document.documentElement.lang = next
    }
  }

  const scrollToChapter = (id: StoryChapterId) => {
    if (!import.meta.client) return
    activeSection.value = id

    if (window.innerWidth < 1024) {
      if (id === 'overview') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
      const el = document.getElementById(id)
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 8
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' })
      }
      return
    }

    // Desktop Pinned Story Stage Navigation
    const trackEl = document.getElementById('story-track')
    if (!trackEl) return
    const maxScroll = Math.max(1, trackEl.offsetHeight - window.innerHeight)
    const targetProgress = CHAPTER_PROGRESS_TARGETS[id] ?? 0
    window.scrollTo({
      top: Math.round(maxScroll * targetProgress),
      behavior: 'smooth',
    })
  }

  const initPreferences = () => {
    onMounted(() => {
      const savedMode = localStorage.getItem('nadia-atelier-mode') as Theme | null
      if (savedMode === 'vibrant' || savedMode === 'daylight') {
        theme.value = savedMode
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
    headerTone,
    activeSection,
    storyProgress,
    projectViewMode,
    expandedProjectId,
    toggleTheme,
    setLocale,
    scrollToChapter,
    initPreferences,
  }
}
