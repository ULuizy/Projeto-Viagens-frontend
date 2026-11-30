/**
 * Integração com o app nativo (Android/iOS via Capacitor). No navegador não faz nada.
 * - Barras do sistema com ícones claros sobre a faixa colorida do topo.
 * - Botão "voltar" do Android: fecha painéis abertos, volta a tela ou sai do app.
 * - Esconde a splash screen só depois de restaurar a sessão (sem "piscar" a tela de login).
 */
import { App } from '@capacitor/app'
import { SystemBars, SystemBarsStyle } from '@capacitor/core'
import { SplashScreen } from '@capacitor/splash-screen'

const ROOT_PATHS = ['/inicio', '/viagens', '/entrar', '/']

export default defineNuxtPlugin(() => {
  if (!isNativeApp()) return

  const router = useRouter()
  document.documentElement.classList.add('native-app')

  void SystemBars.setStyle({ style: SystemBarsStyle.Dark }).catch(() => {})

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
