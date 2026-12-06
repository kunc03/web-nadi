import { useState, watch, onMounted } from '#imports'

export type Locale = 'en' | 'id'
export type Theme = 'dark' | 'light'

export function usePortfolioState() {
  const locale = useState<Locale>('nadia-locale', () => 'en')
  const theme = useState<Theme>('nadia-theme', () => 'dark')
  const activeSection = useState<string>('nadia-active-section', () => 'overview')

  const applyThemeToDom = (next: Theme) => {
    if (import.meta.client) {
      const root = document.documentElement
      if (next === 'dark') {
        root.classList.add('dark')
      } else {
        root.classList.remove('dark')
      }
      localStorage.setItem('nadia-portfolio-theme', next)
    }
  }

  const toggleTheme = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    applyThemeToDom(theme.value)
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
      const savedTheme = localStorage.getItem('nadia-portfolio-theme') as Theme | null
      if (savedTheme === 'light' || savedTheme === 'dark') {
        theme.value = savedTheme
      }
      applyThemeToDom(theme.value)

      const savedLocale = localStorage.getItem('nadia-portfolio-locale') as Locale | null
      if (savedLocale === 'en' || savedLocale === 'id') {
        locale.value = savedLocale
        document.documentElement.lang = savedLocale
      }
    })
  }

  watch(theme, (val) => {
    applyThemeToDom(val)
  })

  return {
    locale,
    theme,
    activeSection,
    toggleTheme,
    setLocale,
    initPreferences,
  }
}
