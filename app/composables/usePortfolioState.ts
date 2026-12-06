import { useState, onMounted } from '#imports'

export type Locale = 'en' | 'id'
export type Theme = 'vibrant' | 'daylight'
export type ProjectViewMode = 'cards' | 'index'

export function usePortfolioState() {
  const locale = useState<Locale>('nadia-locale', () => 'en')
  const theme = useState<Theme>('nadia-atelier-mode', () => 'vibrant')
  const headerTone = useState<'curtain' | 'paper'>('nadia-header-tone', () => 'curtain')
  const activeSection = useState<string>('nadia-active-section', () => 'overview')
  const projectViewMode = useState<ProjectViewMode>('nadia-project-view', () => 'cards')
  const modalReturning = useState<boolean>('nadia-modal-returning', () => false)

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
    projectViewMode,
    modalReturning,
    toggleTheme,
    setLocale,
    initPreferences,
  }
}
