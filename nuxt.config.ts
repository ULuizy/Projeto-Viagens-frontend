import tailwindcss from '@tailwindcss/vite'

/**
 * Dois alvos de build a partir do mesmo código:
 * - web (padrão): SSR para páginas públicas (SEO); áreas privadas só no navegador.
 * - native (NUXT_APP_TARGET=native, usado por `npm run build:mobile`): SPA estática
 *   empacotada pelo Capacitor nos apps Android e iOS.
 */
const isNative = process.env.NUXT_APP_TARGET === 'native'

// Páginas privadas: renderizadas só no navegador (o token fica em memória) e fora dos buscadores.
const privatePage = { ssr: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } }

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },
  ssr: !isNative,
  modules: ['@pinia/nuxt'],
  // Design system (marca, categorias, cores dos dias) disponível sem imports manuais.
  imports: { dirs: ['design'] },
  css: ['~/assets/css/main.css'],
  // Porta 3010 para não conflitar com outros projetos (a 3000 já está em uso).
  devServer: { port: 3010 },
  vite: {
    plugins: [tailwindcss()],
  },
  runtimeConfig: {
    public: {
      // Sobrescrito por NUXT_PUBLIC_API_BASE e NUXT_PUBLIC_SITE_URL.
      // No app nativo o valor é fixado no build (.env.mobile) e deve ser uma URL HTTPS pública.
      apiBase: 'http://localhost:8010/api/v1',
      siteUrl: 'http://localhost:3010',
    },
  },
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      htmlAttrs: { lang: 'pt-BR' },
      titleTemplate: '%s · TripRoteiro',
      // viewport-fit=cover: o app ocupa a tela toda e respeita as áreas seguras (notch, barra de gestos).
      viewport: 'width=device-width, initial-scale=1, viewport-fit=cover',
      meta: [
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/manifest.webmanifest' },
      ],
    },
  },
  routeRules: isNative
    ? {}
    : {
        '/viagens/**': privatePage,
        '/roteiros/**': privatePage,
        '/conta': privatePage,
        '/inicio': privatePage,
        '/favoritos': privatePage,
        '/passagens/**': privatePage,
        // Login e cadastro: sem SSR (quem já está logado é redirecionado sem divergência de hidratação).
        '/entrar': privatePage,
        '/cadastro': { ssr: false },
      },
  typescript: {
    strict: true,
  },
})
