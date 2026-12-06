import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  modules: ['motion-v/nuxt'],

  css: ['~/assets/css/main.css'],

  vite: {
    // @tailwindcss/vite ships Vite 8 plugin types; cast for Nuxt 4.3's Vite 7 PluginOption type
    plugins: [
      tailwindcss() as unknown as NonNullable<import('nuxt/schema').NuxtConfig['vite']>['plugins'] extends
        | (infer P)[]
        | undefined
        ? P
        : never,
    ],
  },

  app: {
    head: {
      title: 'Nadia Putri Septiani — Project Manager, System & Data Analyst',
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Portfolio of Nadia Putri Septiani — Computer Science BINUS University, Project Manager, System Analyst, UX Researcher, and Data Analysis Enthusiast.',
        },
        { property: 'og:title', content: 'Nadia Putri Septiani — Project Manager & System Analyst' },
        {
          property: 'og:description',
          content:
            'Delivering digital solutions through system analysis, Jira & Kanban project management, UX research, IoT prototyping, and machine learning.',
        },
        { property: 'og:type', content: 'website' },
        { name: 'theme-color', content: '#0E2431' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..700&family=EB+Garamond:ital,wght@0,400..600;1,400..600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap',
        },
      ],
    },
  },
})
