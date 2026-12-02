/**
 * Integração com o app nativo (Android/iOS via Capacitor). No navegador não faz nada.
 * - Barras do sistema com ícones legíveis (claros no topo; na navegação, conforme o tema).
 * - Botão "voltar" do Android: fecha painéis abertos, volta a tela ou sai do app.
 * - Esconde a splash screen só depois de restaurar a sessão (sem "piscar" a tela de login).
 */
import { App } from '@capacitor/app'
import { SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core'
import { SplashScreen } from '@capacitor/splash-screen'

const ROOT_PATHS = ['/inicio', '/viagens', '/entrar', '/']

export default defineNuxtPlugin(() => {
  if (!isNativeApp()) return

  const router = useRouter()
  document.documentElement.classList.add('native-app')

  // Barra de status: ícones claros sobre a faixa marinho. Barra de navegação do Android: fica junto da barra
  // inferior do app (branca no tema claro), então os ícones acompanham o tema para não sumirem.
  function syncSystemBars() {
    const dark = document.documentElement.classList.contains('dark')
    void SystemBars.setStyle({ style: SystemBarsStyle.Dark, bar: SystemBarType.StatusBar }).catch(() => {})
    void SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light, bar: SystemBarType.NavigationBar }).catch(() => {})
  }
  syncSystemBars()
  new MutationObserver(syncSystemBars).observe(document.documentElement, { attributeFilter: ['class'] })

  // Em alguns aparelhos/WebViews (ex.: Android 13-14 com WebView antigo) o Android já posiciona o app
  // entre as barras do sistema. Aplicar também a margem de segurança do CSS duplicaria o espaço em cima e embaixo.
  // Se a janela da página é menor que a tela, as barras já foram descontadas: zeramos --sat/--sab.
  const root = document.documentElement
  function syncSafeArea() {
    if (document.activeElement instanceof HTMLInputElement || document.activeElement instanceof HTMLTextAreaElement) return
    const alreadyInset = window.innerHeight < window.screen.height - 2
    if (alreadyInset) {
      root.style.setProperty('--sat', '0px')
      root.style.setProperty('--sab', '0px')
    } else {
      root.style.removeProperty('--sat')
      root.style.removeProperty('--sab')
    }
  }
  syncSafeArea()
  window.addEventListener('load', syncSafeArea)
  window.addEventListener('orientationchange', () => setTimeout(syncSafeArea, 300))
  setTimeout(syncSafeArea, 600)

  void App.addListener('backButton', ({ canGoBack }) => {
    const openDialog = document.querySelector<HTMLDialogElement>('dialog[open]')
    if (openDialog) return openDialog.close()
    if (canGoBack && !ROOT_PATHS.includes(router.currentRoute.value.path)) return router.back()
    void App.exitApp()
  })

  void useAuthStore()
    .init()
    .finally(() => SplashScreen.hide({ fadeOutDuration: 250 }).catch(() => {}))
})
