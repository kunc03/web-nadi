import { useState, onMounted } from '#imports'

export type Locale = 'en' | 'id'
export type Theme = 'dual' | 'espresso'

export function usePortfolioState() {
  const locale = useState<Locale>('nadia-locale', () => 'en')
  const theme = useState<Theme>('nadia-editorial-mode', () => 'dual')
  const headerTone = useState<'dark' | 'light'>('nadia-header-tone', () => 'dark')
  const activeSection = useState<string>('nadia-active-section', () => 'overview')

  const saveTheme = (next: Theme) => {
    if (import.meta.client) {
      localStorage.setItem('nadia-editorial-mode', next)
    }
  }

  const toggleTheme = () => {
    theme.value = theme.value === 'dual' ? 'espresso' : 'dual'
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
      const savedMode = localStorage.getItem('nadia-editorial-mode') as Theme | null
      if (savedMode === 'dual' || savedMode === 'espresso') {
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
    toggleTheme,
    setLocale,
    initPreferences,
  }
}
