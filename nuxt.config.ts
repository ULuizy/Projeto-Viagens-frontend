import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { parseEnv } from 'node:util'
import tailwindcss from '@tailwindcss/vite'

/**
 * Dois alvos de build a partir do mesmo código:
 * - web (padrão): SSR para páginas públicas (SEO); áreas privadas só no navegador.
 * - native (NUXT_APP_TARGET=native, usado por `npm run build:mobile`): SPA estática
 *   empacotada pelo Capacitor nos apps Android e iOS.
 */
/**
 * `nuxt generate` gera sempre o pacote do APP (alvo native + variáveis de .env.mobile), porque é o comando usado para publicar
 * atualizações remotas (Capgo): `npx nuxt generate` e `npx @capgo/cli bundle upload --channel=production`.
 * O site web usa `nuxt build` (Dockerfile) e não passa por aqui. Sem isso o pacote sairia com a API em localhost.
 */
const isGenerate = process.argv.includes('generate')
if (isGenerate) {
  const file = resolve(process.cwd(), '.env.mobile')
  if (!existsSync(file)) throw new Error('`nuxt generate` gera o pacote do app e precisa do arquivo .env.mobile (copie de .env.mobile.example; veja PUBLICACAO.md).')
  // Sobrescreve o .env de desenvolvimento: o app instalado não acessa o localhost do computador.
  for (const [key, value] of Object.entries(parseEnv(readFileSync(file, 'utf8')))) process.env[key] = value
  process.env.NUXT_APP_TARGET = 'native'
}

const isNative = process.env.NUXT_APP_TARGET === 'native'

// Versão do código que está sendo gerado (a mesma que o Capgo usa em cada pacote); exibida na tela Perfil.
const { version: appVersion } = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as { version: string }

// Páginas privadas: renderizadas só no navegador (o token fica em memória) e fora dos buscadores.
const privatePage = { ssr: false, headers: { 'X-Robots-Tag': 'noindex, nofollow' } }

export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  devtools: { enabled: false },
  ssr: !isNative,
  // App nativo: saída 100% estática (sem servidor), que o Capacitor empacota e o Capgo publica. O web (SSR) não usa isto.
  nitro: isNative ? { preset: 'static' } : {},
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
      appVersion,
      // Login com Google: client IDs OAuth (públicos; não há segredo). Vazio = botão escondido.
      // NUXT_PUBLIC_GOOGLE_CLIENT_ID (tipo "Aplicativo da Web") e NUXT_PUBLIC_GOOGLE_IOS_CLIENT_ID.
      googleClientId: '',
      googleIosClientId: '',
      // Maps JavaScript API: chave de NAVEGADOR (pública por natureza), restrita por referenciador HTTP no Google Cloud.
      // Sem chave, o mapa usa Leaflet + OpenStreetMap. NUXT_PUBLIC_GOOGLE_MAPS_KEY / NUXT_PUBLIC_GOOGLE_MAPS_MAP_ID.
      googleMapsKey: '',
      googleMapsMapId: 'DEMO_MAP_ID',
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
        { rel: 'icon', type: 'image/png', sizes: '64x64', href: '/favicon.png' },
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
        // Links recebidos por e-mail e roteiros compartilhados: só no navegador e fora dos buscadores.
        '/esqueci-senha': privatePage,
        '/redefinir-senha': privatePage,
        '/confirmar-email': privatePage,
        '/compartilhado/**': privatePage,
        '/pagamento/**': privatePage,
      },
  typescript: {
    strict: true,
  },
})
